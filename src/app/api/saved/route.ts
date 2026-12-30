import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getSupabasePublicEnv } from "@/lib/env";
import { isUuid, mapItemRecordToDTO } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { ItemRecord } from "@/lib/types";

const toggleSavedSchema = z.object({
  itemId: z.string().min(1),
});

export async function GET() {
  const { isConfigured } = getSupabasePublicEnv();
  if (!isConfigured) {
    return NextResponse.json({ itemIds: [], items: [] });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("saved_items")
    .select(
      "item_id, item:items(id, slug, owner_id, owner_display_name, name, description, category, condition, image_url, alt_text, price_per_day, deposit, distance_meters, location_label, rules, rating, rating_count, is_available, created_at, updated_at)"
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const items = (data ?? [])
    .map((row) => row.item as unknown as ItemRecord | null)
    .filter((item): item is ItemRecord => Boolean(item))
    .map(mapItemRecordToDTO);

  const itemIds = (data ?? []).map((row) => row.item_id as string);

  return NextResponse.json({ itemIds, items });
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
      { error: "Please log in to save items." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = toggleSavedSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid itemId." }, { status: 400 });
  }

  let targetItemId = parsed.data.itemId;
  if (!isUuid(targetItemId)) {
    const { data: bySlug } = await supabase
      .from("items")
      .select("id")
      .eq("slug", targetItemId)
      .maybeSingle();

    if (!bySlug) {
      return NextResponse.json(
        {
          error:
            "This demo listing isn't in your Supabase database yet. Run supabase/seed.sql first.",
        },
        { status: 404 }
      );
    }
    targetItemId = bySlug.id as string;
  }

  const { data: existing } = await supabase
    .from("saved_items")
    .select("id")
    .eq("user_id", user.id)
    .eq("item_id", targetItemId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("saved_items")
      .delete()
      .eq("id", existing.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ saved: false, itemId: targetItemId });
  }

  const { error } = await supabase.from("saved_items").insert({
    user_id: user.id,
    item_id: targetItemId,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ saved: true, itemId: targetItemId });
}
