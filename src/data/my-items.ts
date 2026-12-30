export type ListingStatus = "live" | "paused" | "draft";
export type MyItemsTab = "active" | "paused" | "drafts";

export interface MyListingItem {
  id: string;
  ownerId: string;
  title: string;
  category:
    | "cameras"
    | "tools"
    | "cycles"
    | "gaming"
    | "books"
    | "lab-gear"
    | "speakers"
    | "camping";
  photo: string;
  alt: string;
  price: number;
  deposit: number;
  status: ListingStatus;
  nextBookingDate: string | null;
  hasActiveBooking: boolean;
  pendingRequests: number;
  rentalDaysThisMonth: number;
  createdAt: string;
}

export interface MyItemsSummary {
  totalCount: number;
  activeCount: number;
  pausedCount: number;
  draftsCount: number;
  pendingRequests: number;
  rentalDaysThisMonth: number;
}

export const INITIAL_MY_ITEMS: MyListingItem[] = [
  {
    id: "fujifilm-camera",
    ownerId: "user-yash",
    title: "Fujifilm Camera",
    category: "cameras",
    photo: "/items/camera.jpg",
    alt: "Fujifilm mirrorless camera listing photo",
    price: 299,
    deposit: 2000,
    status: "live",
    nextBookingDate: "26 Dec – 28 Dec",
    hasActiveBooking: true,
    pendingRequests: 1,
    rentalDaysThisMonth: 6,
    createdAt: "2026-12-01T10:00:00Z",
  },
  {
    id: "bosch-drill",
    ownerId: "user-yash",
    title: "Bosch Drill",
    category: "tools",
    photo: "/items/drill.jpg",
    alt: "Bosch cordless drill listing photo",
    price: 99,
    deposit: 500,
    status: "live",
    nextBookingDate: null,
    hasActiveBooking: false,
    pendingRequests: 0,
    rentalDaysThisMonth: 4,
    createdAt: "2026-12-04T12:30:00Z",
  },
  {
    id: "road-bike",
    ownerId: "user-yash",
    title: "Road Bike",
    category: "cycles",
    photo: "/items/cycle.jpg",
    alt: "Road bike listing photo",
    price: 119,
    deposit: 800,
    status: "live",
    nextBookingDate: "30 Dec",
    hasActiveBooking: false,
    pendingRequests: 1,
    rentalDaysThisMonth: 3,
    createdAt: "2026-12-08T09:15:00Z",
  },
  {
    id: "jbl-speaker",
    ownerId: "user-yash",
    title: "JBL Speaker",
    category: "speakers",
    photo: "/items/speaker.jpg",
    alt: "JBL portable speaker listing photo",
    price: 149,
    deposit: 750,
    status: "paused",
    nextBookingDate: null,
    hasActiveBooking: false,
    pendingRequests: 0,
    rentalDaysThisMonth: 2,
    createdAt: "2026-12-10T17:00:00Z",
  },
  {
    id: "2-person-tent",
    ownerId: "user-yash",
    title: "2-Person Tent",
    category: "camping",
    photo: "/items/tent.jpg",
    alt: "2-person camping tent listing photo",
    price: 199,
    deposit: 1200,
    status: "draft",
    nextBookingDate: null,
    hasActiveBooking: false,
    pendingRequests: 0,
    rentalDaysThisMonth: 0,
    createdAt: "2026-12-14T14:20:00Z",
  },
];

// Single data layer — swap each function for a Supabase query scoped by owner_id + RLS later.

export function fetchMyItems(ownerId = "user-yash"): MyListingItem[] {
  return INITIAL_MY_ITEMS.filter((item) => item.ownerId === ownerId);
}

export function getMyItemsSummary(items: MyListingItem[]): MyItemsSummary {
  let activeCount = 0;
  let pausedCount = 0;
  let draftsCount = 0;
  let pendingRequests = 0;
  let rentalDaysThisMonth = 0;

  for (const item of items) {
    if (item.status === "live") activeCount += 1;
    else if (item.status === "paused") pausedCount += 1;
    else draftsCount += 1;

    pendingRequests += item.pendingRequests;
    rentalDaysThisMonth += item.rentalDaysThisMonth;
  }

  return {
    totalCount: items.length,
    activeCount,
    pausedCount,
    draftsCount,
    pendingRequests,
    rentalDaysThisMonth,
  };
}

export function filterMyItemsByTab(
  items: MyListingItem[],
  tab: MyItemsTab
): MyListingItem[] {
  if (tab === "paused") return items.filter((item) => item.status === "paused");
  if (tab === "drafts") return items.filter((item) => item.status === "draft");
  return items.filter((item) => item.status === "live");
}

export function toggleMyItemStatus(
  items: MyListingItem[],
  id: string,
  ownerId = "user-yash"
): MyListingItem[] {
  return items.map((item) => {
    if (item.id !== id || item.ownerId !== ownerId) return item;
    if (item.status === "draft") return item;
    return {
      ...item,
      status: item.status === "live" ? "paused" : "live",
    };
  });
}

export function deleteMyItem(
  items: MyListingItem[],
  id: string,
  ownerId = "user-yash"
): { items: MyListingItem[]; blockedReason?: string } {
  const target = items.find(
    (item) => item.id === id && item.ownerId === ownerId
  );
  if (!target) return { items };
  if (target.hasActiveBooking) {
    return {
      items,
      blockedReason:
        "This item has an active booking and cannot be deleted until the rental ends.",
    };
  }
  return {
    items: items.filter(
      (item) => !(item.id === id && item.ownerId === ownerId)
    ),
  };
}
