import { NextResponse, type NextRequest } from "next/server";
import { fetchItemDetail } from "@/lib/data/items";
import { getSupabasePublicEnv } from "@/lib/env";
import { isUuid, mapItemRecordToDTO } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { ItemRecord } from "@/lib/types";
import { updateItemSchema } from "@/lib/validation";

export async function GET(
  _request: NextRequest,
  ctx: RouteContext<"/api/items/[id]">
) {
  const { id } = await ctx.params;
  const detail = await fetchItemDetail(id);

  if (!detail.item) {
    return NextResponse.json({ error: "Item not found." }, { status: 404 });
  }

  return NextResponse.json(detail);
}

export async function PATCH(
  request: NextRequest,
  ctx: RouteContext<"/api/items/[id]">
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

  const parsed = updateItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid item update fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const lookupCol = isUuid(id) ? "id" : "slug";
  const { data: existing, error: fetchErr } = await supabase
    .from("items")
    .select("id, owner_id")
    .eq(lookupCol, id)
    .maybeSingle();

  if (fetchErr || !existing) {
    return NextResponse.json({ error: "Item not found." }, { status: 404 });
  }

  if (existing.owner_id !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { data, error } = await supabase
    .from("items")
    .update(parsed.data)
    .eq("id", existing.id)
    .select(
      "id, slug, owner_id, owner_display_name, name, description, category, condition, image_url, alt_text, price_per_day, deposit, distance_meters, location_label, rules, rating, rating_count, is_available, created_at, updated_at"
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ item: mapItemRecordToDTO(data as ItemRecord) });
}

export async function DELETE(
  _request: NextRequest,
  ctx: RouteContext<"/api/items/[id]">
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

  const lookupCol = isUuid(id) ? "id" : "slug";
  const { data: existing } = await supabase
    .from("items")
    .select("id, owner_id")
    .eq(lookupCol, id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: "Item not found." }, { status: 404 });
  }

  if (existing.owner_id !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { error } = await supabase.from("items").delete().eq("id", existing.id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
