import type { ItemCategory } from "@/data/items";

export type ListingCategory = Exclude<ItemCategory, "All">;
export type ItemCondition = "Like new" | "Good" | "Fair";

export type RentalStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "cancelled"
  | "picked_up"
  | "returned"
  | "completed";

export interface Profile {
  id: string;
  full_name: string;
  first_name: string;
  email: string | null;
  phone: string | null;
  neighborhood: string;
  avatar_url: string | null;
  verified: boolean;
  rating_avg: number;
  rating_count: number;
  created_at?: string;
  updated_at?: string;
}

export interface ItemRecord {
  id: string;
  slug: string;
  owner_id: string | null;
  owner_display_name: string;
  name: string;
  description: string;
  category: ListingCategory;
  condition: ItemCondition;
  image_url: string;
  alt_text: string;
  price_per_day: number;
  deposit: number;
  distance_meters: number;
  location_label: string;
  rules: string;
  rating: number;
  rating_count: number;
  is_available: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ReviewRecord {
  id: string;
  rental_id: string;
  item_id: string;
  reviewer_id: string;
  reviewee_id: string | null;
  rating: number;
  comment: string;
  created_at: string;
  reviewer?: {
    first_name: string;
    full_name: string;
    verified: boolean;
  } | null;
}

export interface RentalRequestRecord {
  id: string;
  booking_code: string;
  item_id: string;
  borrower_id: string;
  owner_id: string | null;
  start_date: string;
  end_date: string;
  days: number;
  daily_rate: number;
  deposit_amount: number;
  total_rental_amount: number;
  message: string;
  status: RentalStatus;
  before_photo_url: string | null;
  before_photo_at: string | null;
  after_photo_url: string | null;
  after_photo_at: string | null;
  created_at: string;
  updated_at: string;
  item?: Pick<
    ItemRecord,
    "id" | "slug" | "name" | "image_url" | "category" | "location_label" | "owner_display_name"
  > | null;
  borrower?: Pick<Profile, "id" | "first_name" | "full_name" | "verified" | "rating_avg" | "neighborhood"> | null;
  owner?: Pick<Profile, "id" | "first_name" | "full_name" | "verified" | "rating_avg" | "neighborhood"> | null;
  has_reviewed?: boolean;
}

export interface ItemCardDTO {
  id: string;
  slug: string;
  name: string;
  ownerId: string | null;
  ownerFirstName: string;
  category: ListingCategory;
  condition: ItemCondition;
  image: string;
  alt: string;
  pricePerDay: number;
  deposit: number;
  distanceMeters: number;
  distance: string;
  locationLabel: string;
  rating: number;
  ratingCount: number;
  isAvailable: boolean;
  description: string;
  rules: string;
}

export interface SafeUser {
  id: string;
  email: string | null;
  fullName: string;
  firstName: string;
  neighborhood: string;
  phone: string | null;
  avatarUrl: string | null;
  verified: boolean;
  ratingAvg: number;
  ratingCount: number;
}
