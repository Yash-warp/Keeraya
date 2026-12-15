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

export const NEARBY_ITEMS: NearbyItem[] = [
  {
    id: "fujifilm-camera",
    name: "Fujifilm Camera",
    ownerFirstName: "Aarav",
    category: "Cameras",
    image: "/items/camera.jpg",
    alt: "Fujifilm camera available to borrow",
    pricePerDay: 299,
    deposit: 2000,
    distance: "320 m",
    rating: 4.9,
  },
  {
    id: "bosch-drill",
    name: "Bosch Drill",
    ownerFirstName: "Rohan",
    category: "Tools",
    image: "/items/drill.jpg",
    alt: "Bosch cordless drill available to borrow",
    pricePerDay: 99,
    deposit: 500,
    distance: "450 m",
    rating: 4.8,
  },
  {
    id: "road-bike",
    name: "Road Bike",
    ownerFirstName: "Kabir",
    category: "Cycles",
    image: "/items/cycle.jpg",
    alt: "Road bike available to borrow",
    pricePerDay: 119,
    deposit: 800,
    distance: "580 m",
    rating: 4.9,
  },
  {
    id: "game-controller",
    name: "Game Controller",
    ownerFirstName: "Meera",
    category: "Gaming",
    image: "/items/controller.jpg",
    alt: "Wireless game controller available to borrow",
    pricePerDay: 149,
    deposit: 700,
    distance: "260 m",
    rating: 5.0,
  },
  {
    id: "engineering-books",
    name: "Engineering Books",
    ownerFirstName: "Ananya",
    category: "Books",
    image: "/items/books.jpg",
    alt: "Engineering textbooks available to borrow",
    pricePerDay: 29,
    deposit: 200,
    distance: "400 m",
    rating: 4.8,
  },
  {
    id: "white-lab-coat",
    name: "White Lab Coat",
    ownerFirstName: "Diya",
    category: "Lab Gear",
    image: "/items/labcoat.jpg",
    alt: "White cotton lab coat available to borrow",
    pricePerDay: 49,
    deposit: 250,
    distance: "190 m",
    rating: 4.9,
  },
  {
    id: "jbl-speaker",
    name: "JBL Speaker",
    ownerFirstName: "Vikram",
    category: "Speakers",
    image: "/items/speaker.jpg",
    alt: "JBL portable speaker available to borrow",
    pricePerDay: 149,
    deposit: 750,
    distance: "510 m",
    rating: 4.8,
  },
  {
    id: "2-person-tent",
    name: "2-Person Tent",
    ownerFirstName: "Ishaan",
    category: "Camping Gear",
    image: "/items/tent.jpg",
    alt: "2-person camping tent available to borrow",
    pricePerDay: 199,
    deposit: 1200,
    distance: "740 m",
    rating: 4.7,
  },
];
