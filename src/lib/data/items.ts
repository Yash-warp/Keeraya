import { NEARBY_ITEMS } from "@/data/items";
import { getSupabasePublicEnv } from "@/lib/env";
import { formatDistance, isUuid, mapItemRecordToDTO } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { ItemCardDTO, ItemRecord, ReviewRecord } from "@/lib/types";

export interface ItemsQueryOptions {
  category?: string;
  q?: string;
  sort?: string;
  limit?: number;
}

export interface ItemsQueryResult {
  items: ItemCardDTO[];
  source: "supabase" | "fallback";
  schemaReady: boolean;
}

function getFallbackItems(): ItemCardDTO[] {
  return NEARBY_ITEMS.map((item, idx) => {
    const numericDistance = parseInt(item.distance.replace(/\D/g, ""), 10) || (idx + 1) * 200;
    return {
      id: item.id,
      slug: item.id,
      name: item.name,
      ownerId: null,
      ownerFirstName: item.ownerFirstName,
      category: item.category,
      condition: "Good",
      image: item.image,
      alt: item.alt,
      pricePerDay: item.pricePerDay,
      deposit: item.deposit,
      distanceMeters: numericDistance,
      distance: formatDistance(numericDistance),
      locationLabel: "Pune",
      rating: item.rating,
      ratingCount: 12,
      isAvailable: true,
      description: `${item.name} available to borrow from ${item.ownerFirstName} nearby in Pune. Verified handover and deposit agreed upfront.`,
      rules: "Handover and return condition photos recommended.",
    };
  });
}

function filterAndSortLocal(
  items: ItemCardDTO[],
  options: ItemsQueryOptions
): ItemCardDTO[] {
  let result = [...items];

  if (options.category && options.category !== "All") {
    const cat = options.category.toLowerCase();
    result = result.filter((item) => item.category.toLowerCase() === cat);
  }

  if (options.q && options.q.trim()) {
    const needle = options.q.trim().toLowerCase();
    result = result.filter(
      (item) =>
        item.name.toLowerCase().includes(needle) ||
        item.category.toLowerCase().includes(needle) ||
        item.ownerFirstName.toLowerCase().includes(needle) ||
        item.description.toLowerCase().includes(needle) ||
        item.locationLabel.toLowerCase().includes(needle)
    );
  }

  switch (options.sort) {
    case "price_asc":
      result.sort((a, b) => a.pricePerDay - b.pricePerDay);
      break;
    case "price_desc":
      result.sort((a, b) => b.pricePerDay - a.pricePerDay);
      break;
    case "distance":
      result.sort((a, b) => a.distanceMeters - b.distanceMeters);
      break;
    case "rating":
      result.sort((a, b) => b.rating - a.rating);
      break;
    default:
      break;
  }

  if (options.limit && options.limit > 0) {
    result = result.slice(0, options.limit);
  }

  return result;
}

export async function fetchItems(
  options: ItemsQueryOptions = {}
): Promise<ItemsQueryResult> {
  const { isConfigured } = getSupabasePublicEnv();
  if (!isConfigured) {
    return {
      items: filterAndSortLocal(getFallbackItems(), options),
      source: "fallback",
      schemaReady: false,
    };
  }

  try {
    const supabase = await createClient();
    let query = supabase
      .from("items")
      .select(
        "id, slug, owner_id, owner_display_name, name, description, category, condition, image_url, alt_text, price_per_day, deposit, distance_meters, location_label, rules, rating, rating_count, is_available, created_at, updated_at"
      )
      .eq("is_available", true);

    if (options.category && options.category !== "All") {
      query = query.eq("category", options.category);
    }

    if (options.q && options.q.trim()) {
      const sanitized = options.q.trim().replace(/[%,()]/g, " ");
      query = query.or(
        `name.ilike.%${sanitized}%,category.ilike.%${sanitized}%,description.ilike.%${sanitized}%,location_label.ilike.%${sanitized}%,owner_display_name.ilike.%${sanitized}%`
      );
    }

    switch (options.sort) {
      case "price_asc":
        query = query.order("price_per_day", { ascending: true });
        break;
      case "price_desc":
        query = query.order("price_per_day", { ascending: false });
        break;
      case "distance":
        query = query.order("distance_meters", { ascending: true });
        break;
      case "rating":
        query = query.order("rating", { ascending: false });
        break;
      default:
        query = query.order("created_at", { ascending: false });
        break;
    }

    if (options.limit && options.limit > 0) {
      query = query.limit(options.limit);
    }

    const { data, error } = await query;

    if (error) {
      return {
        items: filterAndSortLocal(getFallbackItems(), options),
        source: "fallback",
        schemaReady: false,
      };
    }

    if (!data || data.length === 0) {
      // Schema is ready; return real empty results when filtered, or empty if no rows yet.
      return {
        items: [],
        source: "supabase",
        schemaReady: true,
      };
    }

    return {
      items: (data as ItemRecord[]).map(mapItemRecordToDTO),
      source: "supabase",
      schemaReady: true,
    };
  } catch {
    return {
      items: filterAndSortLocal(getFallbackItems(), options),
      source: "fallback",
      schemaReady: false,
    };
  }
}

export async function fetchItemDetail(idOrSlug: string): Promise<{
  item: ItemCardDTO | null;
  reviews: ReviewRecord[];
  source: "supabase" | "fallback";
}> {
  const { isConfigured } = getSupabasePublicEnv();

  if (isConfigured) {
    try {
      const supabase = await createClient();
      const lookupCol = isUuid(idOrSlug) ? "id" : "slug";
      const { data, error } = await supabase
        .from("items")
        .select(
          "id, slug, owner_id, owner_display_name, name, description, category, condition, image_url, alt_text, price_per_day, deposit, distance_meters, location_label, rules, rating, rating_count, is_available, created_at, updated_at"
        )
        .eq(lookupCol, idOrSlug)
        .maybeSingle();

      if (!error && data) {
        const dto = mapItemRecordToDTO(data as ItemRecord);
        const { data: reviewRows } = await supabase
          .from("reviews")
          .select(
            "id, rental_id, item_id, reviewer_id, reviewee_id, rating, comment, created_at, reviewer:profiles!reviews_reviewer_id_fkey(first_name, full_name, verified)"
          )
          .eq("item_id", dto.id)
          .order("created_at", { ascending: false });

        return {
          item: dto,
          reviews: (reviewRows as unknown as ReviewRecord[]) || [],
          source: "supabase",
        };
      }
    } catch {
      // Fall through to local showcase fallback below.
    }
  }

  const fallback = getFallbackItems().find(
    (entry) => entry.id === idOrSlug || entry.slug === idOrSlug
  );
  return {
    item: fallback ?? null,
    reviews: [],
    source: "fallback",
  };
}

export async function fetchCategoryStartingPrices(): Promise<Record<string, number>> {
  const defaults: Record<string, number> = {
    Cameras: 299,
    Tools: 99,
    Cycles: 79,
    Gaming: 199,
    Books: 29,
    "Lab Gear": 49,
    Speakers: 149,
    "Camping Gear": 199,
  };

  const { items, source } = await fetchItems();
  if (source !== "supabase" || items.length === 0) return defaults;

  const mins: Record<string, number> = {};
  for (const item of items) {
    const prev = mins[item.category];
    if (prev === undefined || item.pricePerDay < prev) {
      mins[item.category] = item.pricePerDay;
    }
  }

  return { ...defaults, ...mins };
}
