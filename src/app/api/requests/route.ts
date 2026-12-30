import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublicEnv } from "@/lib/env";
import { calculateRentalDays, generateBookingCode } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { createRentalRequestSchema } from "@/lib/validation";

const REQUEST_SELECT = `
  id,
  booking_code,
  item_id,
  borrower_id,
  owner_id,
  start_date,
  end_date,
  days,
  daily_rate,
  deposit_amount,
  total_rental_amount,
  message,
  status,
  before_photo_url,
  before_photo_at,
  after_photo_url,
  after_photo_at,
  created_at,
  updated_at,
  item:items(id, slug, name, image_url, category, location_label, owner_display_name),
  borrower:profiles!rental_requests_borrower_id_fkey(id, first_name, full_name, verified, rating_avg, neighborhood),
  owner:profiles!rental_requests_owner_id_fkey(id, first_name, full_name, verified, rating_avg, neighborhood)
`;

export async function GET() {
  const { isConfigured } = getSupabasePublicEnv();
  if (!isConfigured) {
    return NextResponse.json({ incoming: [], outgoing: [] });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [outgoingRes, incomingRes, reviewsRes] = await Promise.all([
    supabase
      .from("rental_requests")
      .select(REQUEST_SELECT)
      .eq("borrower_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("rental_requests")
      .select(REQUEST_SELECT)
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("reviews")
      .select("rental_id")
      .eq("reviewer_id", user.id),
  ]);

  if (outgoingRes.error) {
    return NextResponse.json(
      { error: outgoingRes.error.message },
      { status: 500 }
    );
  }

  if (incomingRes.error) {
    return NextResponse.json(
      { error: incomingRes.error.message },
      { status: 500 }
    );
  }

  const reviewedIds = new Set(
    (reviewsRes.data ?? []).map((row) => row.rental_id as string)
  );

  const decorate = <T extends { id: string }>(rows: T[]) =>
    rows.map((row) => ({ ...row, has_reviewed: reviewedIds.has(row.id) }));

  return NextResponse.json({
    outgoing: decorate(outgoingRes.data ?? []),
    incoming: decorate(incomingRes.data ?? []),
  });
}

export async function POST(request: NextRequest) {
  const { isConfigured } = getSupabasePublicEnv();
  if (!isConfigured) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Please log in to request an item." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = createRentalRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check your booking dates.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { item_id, start_date, end_date, message } = parsed.data;
  const days = calculateRentalDays(start_date, end_date);
  if (days < 1 || days > 90) {
    return NextResponse.json(
      { error: "Bookings must be between 1 and 90 days." },
      { status: 400 }
    );
  }

  const { data: item, error: itemError } = await supabase
    .from("items")
    .select("id, owner_id, price_per_day, deposit, is_available, name")
    .eq("id", item_id)
    .maybeSingle();

  if (itemError || !item) {
    return NextResponse.json(
      { error: "Item not found in database." },
      { status: 404 }
    );
  }

  if (!item.is_available) {
    return NextResponse.json(
      { error: "This item is currently unavailable." },
      { status: 409 }
    );
  }

  if (item.owner_id && item.owner_id === user.id) {
    return NextResponse.json(
      { error: "You cannot request your own listing." },
      { status: 400 }
    );
  }

  const dailyRate = Number(item.price_per_day);
  const depositAmount = Number(item.deposit);
  const totalRentalAmount = dailyRate * days;
  const bookingCode = generateBookingCode();

  const { data: created, error } = await supabase
    .from("rental_requests")
    .insert({
      booking_code: bookingCode,
      item_id: item.id,
      borrower_id: user.id,
      owner_id: item.owner_id,
      start_date,
      end_date,
      days,
      daily_rate: dailyRate,
      deposit_amount: depositAmount,
      total_rental_amount: totalRentalAmount,
      message,
      status: "pending",
    })
    .select(REQUEST_SELECT)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ request: created }, { status: 201 });
}
