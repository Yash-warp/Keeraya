export type BrowseCategorySlug =
  | "cameras"
  | "tools"
  | "cycles"
  | "gaming"
  | "books"
  | "lab-gear"
  | "speakers"
  | "camping";

export type ItemCondition = "Like new" | "Good" | "Fair";

export type BrowseSortOption =
  | "nearest"
  | "price-asc"
  | "price-desc"
  | "rating"
  | "newest";

export interface DateWindow {
  from: string; // YYYY-MM-DD
  to: string; // YYYY-MM-DD
}

export interface BrowseItem {
  id: string;
  title: string;
  category: BrowseCategorySlug;
  price: number;
  deposit: number;
  rating: number;
  owner: string;
  condition: ItemCondition;
  distance: number; // km
  photo: string;
  alt: string;
  availableDates: DateWindow[];
  createdAt: string; // ISO string
}

export interface BrowseCategoryMeta {
  slug: BrowseCategorySlug;
  label: string;
}

export const BROWSE_CATEGORIES: BrowseCategoryMeta[] = [
  { slug: "cameras", label: "Cameras" },
  { slug: "tools", label: "Tools" },
  { slug: "cycles", label: "Cycles" },
  { slug: "gaming", label: "Gaming" },
  { slug: "books", label: "Books" },
  { slug: "lab-gear", label: "Lab Gear" },
  { slug: "speakers", label: "Speakers" },
  { slug: "camping", label: "Camping" },
];

export const DISTANCE_OPTIONS = [1, 3, 5, 10] as const;

export const CONDITION_OPTIONS: ItemCondition[] = ["Like new", "Good", "Fair"];

export const SORT_OPTIONS: { value: BrowseSortOption; label: string }[] = [
  { value: "nearest", label: "Nearest" },
  { value: "price-asc", label: "Price low to high" },
  { value: "price-desc", label: "Price high to low" },
  { value: "rating", label: "Top rated" },
  { value: "newest", label: "Newest" },
];

export const CATEGORY_LABEL_BY_SLUG: Record<BrowseCategorySlug, string> = {
  cameras: "Cameras",
  tools: "Tools",
  cycles: "Cycles",
  gaming: "Gaming",
  books: "Books",
  "lab-gear": "Lab Gear",
  speakers: "Speakers",
  camping: "Camping",
};

const ALIAS_TO_SLUG: Record<string, BrowseCategorySlug> = {
  cameras: "cameras",
  camera: "cameras",
  tools: "tools",
  "drills & tools": "tools",
  "drills-and-tools": "tools",
  cycles: "cycles",
  cycle: "cycles",
  gaming: "gaming",
  books: "books",
  "lab-gear": "lab-gear",
  "lab gear": "lab-gear",
  speakers: "speakers",
  speaker: "speakers",
  camping: "camping",
  "camping gear": "camping",
  "camping-gear": "camping",
};

export function normalizeCategorySlug(value: string): BrowseCategorySlug | null {
  return ALIAS_TO_SLUG[value.trim().toLowerCase()] ?? null;
}

export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${km % 1 === 0 ? km.toFixed(0) : km.toFixed(1)} km`;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isAvailableForRange(
  item: BrowseItem,
  fromDate?: string,
  toDate?: string
): boolean {
  if (!fromDate && !toDate) return true;
  const start = fromDate || toDate!;
  const end = toDate || fromDate!;
  if (start > end) return false;
  return item.availableDates.some(
    (window) => window.from <= start && window.to >= end
  );
}

const OPEN_WINDOW: DateWindow[] = [{ from: "2026-11-01", to: "2027-06-30" }];
const SPLIT_WINDOW_BOOKED_MID_DEC: DateWindow[] = [
  { from: "2026-11-01", to: "2026-12-13" },
  { from: "2026-12-22", to: "2027-06-30" },
];
const LATE_DEC_WINDOW: DateWindow[] = [{ from: "2026-12-20", to: "2027-06-30" }];

export const BROWSE_ITEMS: BrowseItem[] = [
  // Featured 8 (1 per category)
  {
    id: "fujifilm-camera",
    title: "Fujifilm Camera",
    category: "cameras",
    price: 299,
    deposit: 2000,
    rating: 4.9,
    owner: "Aarav",
    condition: "Like new",
    distance: 0.32,
    photo: "/items/camera.jpg",
    alt: "Fujifilm camera available to borrow",
    availableDates: OPEN_WINDOW,
    createdAt: "2026-12-12T10:00:00Z",
  },
  {
    id: "bosch-drill",
    title: "Bosch Drill",
    category: "tools",
    price: 99,
    deposit: 500,
    rating: 4.8,
    owner: "Rohan",
    condition: "Good",
    distance: 0.45,
    photo: "/items/drill.jpg",
    alt: "Bosch cordless drill available to borrow",
    availableDates: OPEN_WINDOW,
    createdAt: "2026-12-11T14:30:00Z",
  },
  {
    id: "road-bike",
    title: "Road Bike",
    category: "cycles",
    price: 119,
    deposit: 800,
    rating: 4.9,
    owner: "Kabir",
    condition: "Like new",
    distance: 0.58,
    photo: "/items/cycle.jpg",
    alt: "Road bike available to borrow",
    availableDates: OPEN_WINDOW,
    createdAt: "2026-12-10T09:15:00Z",
  },
  {
    id: "game-controller",
    title: "Game Controller",
    category: "gaming",
    price: 149,
    deposit: 700,
    rating: 5.0,
    owner: "Meera",
    condition: "Like new",
    distance: 0.26,
    photo: "/items/controller.jpg",
    alt: "Wireless game controller available to borrow",
    availableDates: OPEN_WINDOW,
    createdAt: "2026-12-14T16:20:00Z",
  },
  {
    id: "engineering-books",
    title: "Engineering Books",
    category: "books",
    price: 29,
    deposit: 200,
    rating: 4.8,
    owner: "Ananya",
    condition: "Good",
    distance: 0.4,
    photo: "/items/books.jpg",
    alt: "Engineering textbooks available to borrow",
    availableDates: OPEN_WINDOW,
    createdAt: "2026-12-09T11:00:00Z",
  },
  {
    id: "white-lab-coat",
    title: "White Lab Coat",
    category: "lab-gear",
    price: 49,
    deposit: 250,
    rating: 4.9,
    owner: "Diya",
    condition: "Like new",
    distance: 0.19,
    photo: "/items/labcoat.jpg",
    alt: "White cotton lab coat available to borrow",
    availableDates: OPEN_WINDOW,
    createdAt: "2026-12-13T08:45:00Z",
  },
  {
    id: "jbl-speaker",
    title: "JBL Speaker",
    category: "speakers",
    price: 149,
    deposit: 750,
    rating: 4.8,
    owner: "Vikram",
    condition: "Good",
    distance: 0.51,
    photo: "/items/speaker.jpg",
    alt: "JBL portable speaker available to borrow",
    availableDates: OPEN_WINDOW,
    createdAt: "2026-12-11T19:00:00Z",
  },
  {
    id: "2-person-tent",
    title: "2-Person Tent",
    category: "camping",
    price: 199,
    deposit: 1200,
    rating: 4.7,
    owner: "Ishaan",
    condition: "Good",
    distance: 0.74,
    photo: "/items/tent.jpg",
    alt: "2-person camping tent available to borrow",
    availableDates: OPEN_WINDOW,
    createdAt: "2026-12-08T12:10:00Z",
  },

  // Additional 16 items across all 8 categories (24 unique items total)
  {
    id: "canon-eos-r50",
    title: "Canon EOS R50 Kit",
    category: "cameras",
    price: 549,
    deposit: 3500,
    rating: 4.9,
    owner: "Neha",
    condition: "Like new",
    distance: 1.4,
    photo: "/items/canon-eos.jpg",
    alt: "Canon EOS R50 mirrorless camera with 50mm lens",
    availableDates: OPEN_WINDOW,
    createdAt: "2026-12-14T20:15:00Z",
  },
  {
    id: "gopro-hero-12",
    title: "GoPro Action Camera",
    category: "cameras",
    price: 399,
    deposit: 2200,
    rating: 4.6,
    owner: "Siddharth",
    condition: "Good",
    distance: 2.3,
    photo: "/items/gopro-hero.jpg",
    alt: "GoPro action camera on compact hand tripod",
    availableDates: SPLIT_WINDOW_BOOKED_MID_DEC,
    createdAt: "2026-12-06T15:40:00Z",
  },
  {
    id: "precision-screwdriver-set",
    title: "Electronics Repair Kit",
    category: "tools",
    price: 79,
    deposit: 350,
    rating: 4.7,
    owner: "Aditya",
    condition: "Like new",
    distance: 0.92,
    photo: "/items/precision-toolkit.jpg",
    alt: "Precision screwdriver and electronics repair toolkit",
    availableDates: OPEN_WINDOW,
    createdAt: "2026-12-13T17:20:00Z",
  },
  {
    id: "orbital-wood-sander",
    title: "Corded Orbital Sander",
    category: "tools",
    price: 129,
    deposit: 600,
    rating: 3.9,
    owner: "Pranav",
    condition: "Fair",
    distance: 4.2,
    photo: "/items/rotary-sander.jpg",
    alt: "Corded electric orbital wood sander on workbench",
    availableDates: OPEN_WINDOW,
    createdAt: "2026-11-29T10:30:00Z",
  },
  {
    id: "hybrid-city-bicycle",
    title: "Hybrid City Cycle",
    category: "cycles",
    price: 149,
    deposit: 1000,
    rating: 4.5,
    owner: "Tanvi",
    condition: "Good",
    distance: 1.8,
    photo: "/items/hybrid-cycle.jpg",
    alt: "Matte grey hybrid commuter bicycle by brick wall",
    availableDates: SPLIT_WINDOW_BOOKED_MID_DEC,
    createdAt: "2026-12-05T07:50:00Z",
  },
  {
    id: "folding-commuter-bike",
    title: "Folding Commuter Bike",
    category: "cycles",
    price: 179,
    deposit: 1200,
    rating: 4.8,
    owner: "Kunal",
    condition: "Like new",
    distance: 3.4,
    photo: "/items/folding-cycle.jpg",
    alt: "Compact folding commuter bicycle on pavement",
    availableDates: OPEN_WINDOW,
    createdAt: "2026-12-10T18:05:00Z",
  },
  {
    id: "handheld-switch-console",
    title: "Handheld Switch Console",
    category: "gaming",
    price: 299,
    deposit: 2000,
    rating: 4.9,
    owner: "Rhea",
    condition: "Like new",
    distance: 1.1,
    photo: "/items/handheld-console.jpg",
    alt: "Handheld gaming console on light oak table",
    availableDates: OPEN_WINDOW,
    createdAt: "2026-12-14T11:30:00Z",
  },
  {
    id: "ps-vr2-headset",
    title: "VR Gaming Headset",
    category: "gaming",
    price: 649,
    deposit: 4000,
    rating: 4.7,
    owner: "Arjun",
    condition: "Like new",
    distance: 5.6,
    photo: "/items/vr-headset.jpg",
    alt: "White VR gaming headset with motion controllers",
    availableDates: LATE_DEC_WINDOW,
    createdAt: "2026-12-07T21:00:00Z",
  },
  {
    id: "architecture-design-books",
    title: "Design Monograph Set",
    category: "books",
    price: 59,
    deposit: 400,
    rating: 4.6,
    owner: "Sanya",
    condition: "Good",
    distance: 2.1,
    photo: "/items/design-books.jpg",
    alt: "Stacked hardcover architecture and design books",
    availableDates: OPEN_WINDOW,
    createdAt: "2026-12-04T13:15:00Z",
  },
  {
    id: "weekend-fiction-bundle",
    title: "Weekend Fiction Stack",
    category: "books",
    price: 39,
    deposit: 150,
    rating: 3.8,
    owner: "Dev",
    condition: "Fair",
    distance: 6.4,
    photo: "/items/fiction-novels.jpg",
    alt: "Stack of paperback and clothbound fiction novels",
    availableDates: OPEN_WINDOW,
    createdAt: "2026-11-25T16:45:00Z",
  },
  {
    id: "borosilicate-lab-kit",
    title: "Chemistry Glassware Set",
    category: "lab-gear",
    price: 89,
    deposit: 450,
    rating: 4.4,
    owner: "Shruti",
    condition: "Good",
    distance: 0.85,
    photo: "/items/lab-glassware.jpg",
    alt: "Borosilicate beakers, flask, and safety goggles on bench",
    availableDates: SPLIT_WINDOW_BOOKED_MID_DEC,
    createdAt: "2026-12-03T09:20:00Z",
  },
  {
    id: "digital-multimeter-kit",
    title: "Digital Multimeter Kit",
    category: "lab-gear",
    price: 69,
    deposit: 300,
    rating: 4.8,
    owner: "Nikhil",
    condition: "Like new",
    distance: 1.6,
    photo: "/items/multimeter-kit.jpg",
    alt: "Digital electronics multimeter with probes and soldering stand",
    availableDates: OPEN_WINDOW,
    createdAt: "2026-12-12T15:10:00Z",
  },
  {
    id: "outdoor-party-speaker",
    title: "Bluetooth Party Boombox",
    category: "speakers",
    price: 349,
    deposit: 1800,
    rating: 4.7,
    owner: "Zoya",
    condition: "Good",
    distance: 2.7,
    photo: "/items/party-speaker.jpg",
    alt: "Matte black outdoor Bluetooth party boombox speaker",
    availableDates: OPEN_WINDOW,
    createdAt: "2026-12-11T22:00:00Z",
  },
  {
    id: "studio-monitor-pair",
    title: "Studio Monitor Pair",
    category: "speakers",
    price: 799,
    deposit: 4500,
    rating: 4.9,
    owner: "Sahil",
    condition: "Like new",
    distance: 8.4,
    photo: "/items/speaker.jpg",
    alt: "Compact studio speaker set available to borrow",
    availableDates: LATE_DEC_WINDOW,
    createdAt: "2026-12-02T18:30:00Z",
  },
  {
    id: "thermal-sleeping-bag",
    title: "All-Season Sleeping Bag",
    category: "camping",
    price: 129,
    deposit: 600,
    rating: 4.2,
    owner: "Tara",
    condition: "Good",
    distance: 4.7,
    photo: "/items/tent.jpg",
    alt: "Camping sleeping gear and tent setup available to borrow",
    availableDates: OPEN_WINDOW,
    createdAt: "2026-12-01T11:10:00Z",
  },
  {
    id: "rechargeable-camp-lantern",
    title: "Warm Camp Lantern",
    category: "camping",
    price: 79,
    deposit: 350,
    rating: 3.9,
    owner: "Manav",
    condition: "Fair",
    distance: 7.5,
    photo: "/items/tent.jpg",
    alt: "Camping gear and lantern kit available to borrow",
    availableDates: OPEN_WINDOW,
    createdAt: "2026-11-27T14:00:00Z",
  },
];

export interface BrowseFilters {
  q?: string;
  categories?: BrowseCategorySlug[];
  minPrice?: number;
  maxPrice?: number;
  maxDistance?: number;
  minRating?: number;
  conditions?: ItemCondition[];
  availableToday?: boolean;
  dateFrom?: string;
  dateTo?: string;
  near?: boolean;
  sort?: BrowseSortOption;
}

/**
 * Single filtering & sorting pipeline for /browse, designed so it can be
 * replaced cleanly by a Supabase Postgres query later without changing callers.
 */
export function filterAndSortItems(
  items: BrowseItem[],
  filters: BrowseFilters
): BrowseItem[] {
  const query = filters.q?.trim().toLowerCase() ?? "";
  const selectedCategories = filters.categories ?? [];
  const selectedConditions = filters.conditions ?? [];
  const effectiveMaxDistance =
    filters.maxDistance ?? (filters.near ? 3 : undefined);
  const todayIso = getTodayIsoDate();

  const filtered = items.filter((item) => {
    if (query) {
      const categoryLabel = CATEGORY_LABEL_BY_SLUG[item.category].toLowerCase();
      const haystack =
        `${item.title} ${categoryLabel} ${item.owner} ${item.condition}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    if (
      selectedCategories.length > 0 &&
      !selectedCategories.includes(item.category)
    ) {
      return false;
    }

    if (filters.minPrice !== undefined && item.price < filters.minPrice) {
      return false;
    }

    if (filters.maxPrice !== undefined && item.price > filters.maxPrice) {
      return false;
    }

    if (
      effectiveMaxDistance !== undefined &&
      item.distance > effectiveMaxDistance
    ) {
      return false;
    }

    if (filters.minRating !== undefined && item.rating < filters.minRating) {
      return false;
    }

    if (
      selectedConditions.length > 0 &&
      !selectedConditions.includes(item.condition)
    ) {
      return false;
    }

    if (
      filters.availableToday &&
      !isAvailableForRange(item, todayIso, todayIso)
    ) {
      return false;
    }

    if (filters.dateFrom || filters.dateTo) {
      if (!isAvailableForRange(item, filters.dateFrom, filters.dateTo)) {
        return false;
      }
    }

    return true;
  });

  const sortBy = filters.sort ?? "nearest";
  const sorted = [...filtered];

  switch (sortBy) {
    case "price-asc":
      sorted.sort((a, b) => a.price - b.price || a.distance - b.distance);
      break;
    case "price-desc":
      sorted.sort((a, b) => b.price - a.price || a.distance - b.distance);
      break;
    case "rating":
      sorted.sort((a, b) => b.rating - a.rating || a.distance - b.distance);
      break;
    case "newest":
      sorted.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      break;
    case "nearest":
    default:
      sorted.sort((a, b) => a.distance - b.distance);
      break;
  }

  return sorted;
}

// Backward-compatible homepage exports used by AvailableNearYou & ItemCard
export type ItemCategory =
  | "All"
  | "Cameras"
  | "Tools"
  | "Cycles"
  | "Gaming"
  | "Books"
  | "Lab Gear"
  | "Speakers"
  | "Camping Gear";

export const CATEGORY_FILTERS: ItemCategory[] = [
  "All",
  "Cameras",
  "Tools",
  "Cycles",
  "Gaming",
  "Books",
  "Lab Gear",
  "Speakers",
  "Camping Gear",
];

export interface NearbyItem {
  id: string;
  name: string;
  ownerFirstName: string;
  category: Exclude<ItemCategory, "All">;
  image: string;
  alt: string;
  pricePerDay: number;
  deposit: number;
  distance: string;
  rating: number;
}

const SLUG_TO_HOME_CATEGORY: Record<
  BrowseCategorySlug,
  Exclude<ItemCategory, "All">
> = {
  cameras: "Cameras",
  tools: "Tools",
  cycles: "Cycles",
  gaming: "Gaming",
  books: "Books",
  "lab-gear": "Lab Gear",
  speakers: "Speakers",
  camping: "Camping Gear",
};

export const NEARBY_ITEMS: NearbyItem[] = BROWSE_ITEMS.slice(0, 8).map(
  (item) => ({
    id: item.id,
    name: item.title,
    ownerFirstName: item.owner,
    category: SLUG_TO_HOME_CATEGORY[item.category],
    image: item.photo,
    alt: item.alt,
    pricePerDay: item.price,
    deposit: item.deposit,
    distance: formatDistance(item.distance),
    rating: item.rating,
  })
);
