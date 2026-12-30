import { z } from "zod";

export const ITEM_CATEGORIES = [
  "Cameras",
  "Tools",
  "Cycles",
  "Gaming",
  "Books",
  "Lab Gear",
  "Speakers",
  "Camping Gear",
] as const;

export const ITEM_CONDITIONS = ["Like new", "Good", "Fair"] as const;

export const RENTAL_STATUSES = [
  "pending",
  "accepted",
  "rejected",
  "cancelled",
  "picked_up",
  "returned",
  "completed",
] as const;

const safeImageUrlSchema = z
  .string()
  .trim()
  .min(1, "Please provide an item photo.")
  .refine(
    (val) =>
      val.startsWith("/") ||
      val.startsWith("https://") ||
      val.startsWith("http://"),
    "Image URL must be a valid path or http(s) URL."
  );

export const createItemSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Item name must be at least 2 characters.")
    .max(80, "Item name must be under 80 characters."),
  description: z
    .string()
    .trim()
    .max(1000, "Description must be under 1000 characters.")
    .optional()
    .default(""),
  category: z.enum(ITEM_CATEGORIES),
  condition: z.enum(ITEM_CONDITIONS).default("Good"),
  price_per_day: z.coerce
    .number()
    .int("Price must be a whole rupee amount.")
    .min(10, "Minimum daily price is ₹10.")
    .max(50000, "Maximum daily price is ₹50,000."),
  deposit: z.coerce
    .number()
    .int("Deposit must be a whole rupee amount.")
    .min(0, "Deposit cannot be negative.")
    .max(200000, "Maximum deposit is ₹2,00,000."),
  distance_meters: z.coerce
    .number()
    .int()
    .min(50)
    .max(25000)
    .optional()
    .default(350),
  location_label: z
    .string()
    .trim()
    .min(2, "Please enter a neighborhood or area.")
    .max(80)
    .default("Pune"),
  rules: z.string().trim().max(500).optional().default(""),
  image_url: safeImageUrlSchema,
  alt_text: z.string().trim().max(160).optional(),
  is_available: z.boolean().optional().default(true),
});

export const updateItemSchema = createItemSchema.partial();

export const createRentalRequestSchema = z
  .object({
    item_id: z.string().uuid("Invalid item ID."),
    start_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Start date must be YYYY-MM-DD."),
    end_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "End date must be YYYY-MM-DD."),
    message: z.string().trim().max(500).optional().default(""),
  })
  .refine((data) => data.end_date >= data.start_date, {
    message: "Return date must be on or after the pickup date.",
    path: ["end_date"],
  });

export const updateRentalRequestSchema = z.object({
  status: z.enum(RENTAL_STATUSES).optional(),
  before_photo_url: safeImageUrlSchema.optional(),
  after_photo_url: safeImageUrlSchema.optional(),
});

export const createReviewSchema = z.object({
  rental_id: z.string().uuid("Invalid booking ID."),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(600).optional().default(""),
});

export const updateProfileSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(80),
  phone: z.string().trim().max(20).optional().nullable(),
  neighborhood: z
    .string()
    .trim()
    .min(2, "Neighborhood must be at least 2 characters.")
    .max(80),
});

export const createReportSchema = z.object({
  item_id: z.string().uuid().optional().nullable(),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .optional()
    .or(z.literal("")),
  subject: z
    .string()
    .trim()
    .min(3, "Please enter a brief subject.")
    .max(120),
  details: z
    .string()
    .trim()
    .min(10, "Please share a few more details (at least 10 characters).")
    .max(2000),
});

export const PRESET_ITEM_IMAGES = [
  { label: "Camera", url: "/items/camera.jpg" },
  { label: "Drill", url: "/items/drill.jpg" },
  { label: "Road Bike", url: "/items/cycle.jpg" },
  { label: "Controller", url: "/items/controller.jpg" },
  { label: "Books", url: "/items/books.jpg" },
  { label: "Lab Coat", url: "/items/labcoat.jpg" },
  { label: "Speaker", url: "/items/speaker.jpg" },
  { label: "Tent", url: "/items/tent.jpg" },
] as const;

export function mapCategoryChipToFilter(label: string): string {
  if (label === "Drills & Tools") return "Tools";
  if (label === "Gaming Console") return "Gaming";
  if (label === "Camera") return "Cameras";
  if (label === "Drill") return "Tools";
  if (label === "Cycle") return "Cycles";
  return label;
}
