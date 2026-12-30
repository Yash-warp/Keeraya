import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { createReviewSchema } from "@/lib/validation";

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
      { error: "Please log in to leave a review." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = createReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please provide a valid rating (1–5).",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { data: rental } = await supabase
    .from("rental_requests")
    .select("id, item_id, borrower_id, owner_id, status")
    .eq("id", parsed.data.rental_id)
    .maybeSingle();

  if (!rental) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  const isBorrower = rental.borrower_id === user.id;
  const isOwner = rental.owner_id === user.id;

  if (!isBorrower && !isOwner) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (rental.status !== "returned" && rental.status !== "completed") {
    return NextResponse.json(
      { error: "Reviews can be left after the item is returned." },
      { status: 400 }
    );
  }

  const revieweeId = isBorrower ? rental.owner_id : rental.borrower_id;

  const { data: review, error } = await supabase
    .from("reviews")
    .insert({
      rental_id: rental.id,
      item_id: rental.item_id,
      reviewer_id: user.id,
      reviewee_id: revieweeId,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    })
    .select("id, rental_id, item_id, reviewer_id, reviewee_id, rating, comment, created_at")
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "You have already reviewed this booking." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ review }, { status: 201 });
}
