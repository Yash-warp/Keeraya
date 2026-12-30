import { NextResponse, type NextRequest } from "next/server";
import { fetchItems } from "@/lib/data/items";
import { getSupabasePublicEnv } from "@/lib/env";
import { mapItemRecordToDTO, slugifyItemName } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { ItemRecord } from "@/lib/types";
import { createItemSchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") ?? undefined;
  const q = searchParams.get("q") ?? undefined;
  const sort = searchParams.get("sort") ?? undefined;
  const rawLimit = searchParams.get("limit");
  const limit = rawLimit ? Number.parseInt(rawLimit, 10) : undefined;
  const mine = searchParams.get("mine") === "true";

  if (mine) {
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

    const { data, error } = await supabase
      .from("items")
      .select(
        "id, slug, owner_id, owner_display_name, name, description, category, condition, image_url, alt_text, price_per_day, deposit, distance_meters, location_label, rules, rating, rating_count, is_available, created_at, updated_at"
      )
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      items: ((data as ItemRecord[]) || []).map(mapItemRecordToDTO),
      source: "supabase",
      schemaReady: true,
    });
  }

  const result = await fetchItems({
    category,
    q,
    sort,
    limit: limit && Number.isFinite(limit) ? Math.min(Math.max(limit, 1), 100) : undefined,
  });

  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const { isConfigured } = getSupabasePublicEnv();
  if (!isConfigured) {
    return NextResponse.json(
      { error: "Supabase is not configured yet." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Please log in to list an item." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = createItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check your item details.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("first_name, full_name, neighborhood")
    .eq("id", user.id)
    .maybeSingle();

  const ownerDisplayName =
    profile?.first_name ||
    (typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim().split(/\s+/)[0]
      : "") ||
    user.email?.split("@")[0] ||
    "Neighbour";

  const payload = parsed.data;
  const slug = slugifyItemName(payload.name);

  const { data, error } = await supabase
    .from("items")
    .insert({
      slug,
      owner_id: user.id,
      owner_display_name: ownerDisplayName,
      name: payload.name,
      description: payload.description,
      category: payload.category,
      condition: payload.condition,
      image_url: payload.image_url,
      alt_text: payload.alt_text || `${payload.name} available to borrow`,
      price_per_day: payload.price_per_day,
      deposit: payload.deposit,
      distance_meters: payload.distance_meters,
      location_label: payload.location_label || profile?.neighborhood || "Pune",
      rules: payload.rules,
      is_available: payload.is_available,
    })
    .select(
      "id, slug, owner_id, owner_display_name, name, description, category, condition, image_url, alt_text, price_per_day, deposit, distance_meters, location_label, rules, rating, rating_count, is_available, created_at, updated_at"
    )
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { item: mapItemRecordToDTO(data as ItemRecord) },
    { status: 201 }
  );
}
