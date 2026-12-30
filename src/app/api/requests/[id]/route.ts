import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import type { RentalStatus } from "@/lib/types";
import { updateRentalRequestSchema } from "@/lib/validation";

const OWNER_TRANSITIONS: Partial<Record<RentalStatus, RentalStatus[]>> = {
  pending: ["accepted", "rejected"],
  accepted: ["picked_up", "cancelled"],
  picked_up: ["returned", "completed"],
  returned: ["completed"],
};

const BORROWER_TRANSITIONS: Partial<Record<RentalStatus, RentalStatus[]>> = {
  pending: ["cancelled"],
  accepted: ["cancelled"],
  picked_up: ["returned"],
};

export async function PATCH(
  request: NextRequest,
  ctx: RouteContext<"/api/requests/[id]">
) {
  const { id } = await ctx.params;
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
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = updateRentalRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request update.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { data: existing, error: fetchErr } = await supabase
    .from("rental_requests")
    .select("id, status, borrower_id, owner_id")
    .eq("id", id)
    .maybeSingle();

  if (fetchErr || !existing) {
    return NextResponse.json({ error: "Request not found." }, { status: 404 });
  }

  const isOwner = existing.owner_id === user.id;
  const isBorrower = existing.borrower_id === user.id;

  if (!isOwner && !isBorrower) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const updates: Record<string, string | null> = {};

  if (parsed.data.status && parsed.data.status !== existing.status) {
    const current = existing.status as RentalStatus;
    const allowedByOwner = isOwner ? OWNER_TRANSITIONS[current] ?? [] : [];
    const allowedByBorrower = isBorrower
      ? BORROWER_TRANSITIONS[current] ?? []
      : [];

    if (
      !allowedByOwner.includes(parsed.data.status) &&
      !allowedByBorrower.includes(parsed.data.status)
    ) {
      return NextResponse.json(
        {
          error: `Cannot change status from ${current} to ${parsed.data.status}.`,
        },
        { status: 400 }
      );
    }

    updates.status = parsed.data.status;
  }

  if (parsed.data.before_photo_url) {
    updates.before_photo_url = parsed.data.before_photo_url;
    updates.before_photo_at = new Date().toISOString();
  }

  if (parsed.data.after_photo_url) {
    updates.after_photo_url = parsed.data.after_photo_url;
    updates.after_photo_at = new Date().toISOString();
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No changes provided." }, { status: 400 });
  }

  const { data: updated, error } = await supabase
    .from("rental_requests")
    .update(updates)
    .eq("id", id)
    .select(
      "id, booking_code, item_id, borrower_id, owner_id, start_date, end_date, days, daily_rate, deposit_amount, total_rental_amount, message, status, before_photo_url, before_photo_at, after_photo_url, after_photo_at, created_at, updated_at"
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ request: updated });
}
