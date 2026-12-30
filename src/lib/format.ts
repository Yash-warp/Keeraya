import type { ItemCardDTO, ItemRecord } from "./types";

export function formatDistance(meters: number): string {
  if (!Number.isFinite(meters) || meters < 0) return "Nearby";
  if (meters < 1000) return `${Math.round(meters)} m`;
  const km = meters / 1000;
  return `${km >= 10 ? km.toFixed(0) : km.toFixed(1)} km`;
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export function formatShortDate(dateStr: string): string {
  const date = new Date(dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function calculateRentalDays(startDate: string, endDate: string): number {
  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  const diffMs = end.getTime() - start.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
}

export function slugifyItemName(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base || "item"}-${suffix}`;
}

export function generateBookingCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `KR-${num}`;
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value
  );
}

export function getSafeRedirectPath(raw: string | null | undefined): string {
  if (!raw) return "/dashboard";
  if (raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/\\")) {
    return raw;
  }
  return "/dashboard";
}

export function mapItemRecordToDTO(record: ItemRecord): ItemCardDTO {
  return {
    id: record.id,
    slug: record.slug,
    name: record.name,
    ownerId: record.owner_id,
    ownerFirstName: record.owner_display_name || "Neighbour",
    category: record.category,
    condition: record.condition || "Good",
    image: record.image_url,
    alt: record.alt_text || `${record.name} available to borrow`,
    pricePerDay: Number(record.price_per_day),
    deposit: Number(record.deposit),
    distanceMeters: Number(record.distance_meters ?? 350),
    distance: formatDistance(Number(record.distance_meters ?? 350)),
    locationLabel: record.location_label || "Pune",
    rating: Number(record.rating ?? 5),
    ratingCount: Number(record.rating_count ?? 0),
    isAvailable: Boolean(record.is_available),
    description: record.description || "",
    rules: record.rules || "",
  };
}
