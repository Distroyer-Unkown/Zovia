import type {
  Category,
  Coupon,
  Guarantee,
  HeroSlide,
  Maker,
  Product,
  Spotlight,
} from "@/types";

export const NAV_TABS = [
  "Discover",
  "All Products",
  "Audio & Tech",
  "Home & Living",
  "Travel & Carry",
  "Footwear",
] as const;

export const EDITION_NOTE = "Edition No. 14 · Bengaluru · London · Austin";

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "plate-01",
    code: "SAVE20",
    codeTone: "primary",
    codeIcon: "offer",
    headlineLead: "Global tech & ",
    headlineEm: "studio",
    headlineTail: " essentials, 20% off.",
    copy: "Curated acoustic hardware, horology, and desk objects from verified independent makers in Bengaluru, London, and Austin.",
    cta: "Shop trending deals",
    image: "/images/product-headphones.svg",
    imageAlt: "Studio headphones, smartwatch, and ceramic mug on a minimalist desk",
  },
  {
    id: "plate-02",
    code: "FREESHIP",
    codeTone: "success",
    codeIcon: "shipping",
    headlineLead: "Complimentary ",
    headlineEm: "express",
    headlineTail: " delivery on homeware.",
    copy: "Zero international shipping fees on orders over ₹2,999, $45, or £35 with insured doorstep pickup for 14-day returns.",
    cta: "Explore Home & Living",
    image: "/images/spotlight-vessel.svg",
    imageAlt: "Handcrafted ceramic vase, linen throw, and brass desk lamp",
  },
];

export const MAKER: Maker = {
  name: "SoundCraft Global",
  studio: "Bengaluru acoustic atelier",
  positive: "99.4% positive",
  orders: "4,800+ global orders",
};

export const COUPONS: Coupon[] = [
  { code: "SAVE20", label: "20% off tech & studio", tone: "seafoam" },
  { code: "FREESHIP", label: "Free express shipping", tone: "success" },
];

export const GUARANTEES: Guarantee[] = [
  {
    id: "protection",
    title: "Buyer Protection",
    detail: "Razorpay UPI, cards & escrow",
    icon: "shield",
  },
  {
    id: "currency",
    title: "Multi-Currency",
    detail: "Live INR, USD & GBP pricing",
    icon: "globe",
  },
  {
    id: "returns",
    title: "14-Day Returns",
    detail: "Doorstep pickup & fast refunds",
    icon: "returns",
  },
];

export const PRODUCTS: Product[] = [
  {
    id: "p1",
    title: "SoundCraft ANC Studio Headphones",
    maker: "SoundCraft Global",
    location: "Bengaluru",
    priceInr: 12499,
    rating: 4.9,
    reviews: 412,
    tag: { kind: "free-ship" },
    image: "/images/product-headphones.svg",
    imageAlt: "SoundCraft ANC studio over-ear headphones",
  },
  {
    id: "p2",
    title: "Chrono Steel Hybrid Watch",
    maker: "Thames Horology",
    location: "London",
    priceInr: 18900,
    rating: 4.8,
    reviews: 289,
    tag: { kind: "code", code: "SAVE20" },
    image: "/images/product-watch.svg",
    imageAlt: "Chrono Steel hybrid smartwatch with leather strap",
  },
  {
    id: "p3",
    title: "BrewCraft Gooseneck Kettle",
    maker: "BrewCraft Co.",
    location: "Austin",
    priceInr: 6499,
    rating: 4.9,
    reviews: 630,
    tag: { kind: "delivery", days: 2 },
    image: "/images/product-coffee.svg",
    imageAlt: "BrewCraft matte gooseneck pour-over kettle",
  },
  {
    id: "p4",
    title: "Keyflow 75% Mechanical",
    maker: "Keyflow Studio",
    location: "Mumbai",
    priceInr: 8299,
    rating: 4.7,
    reviews: 194,
    tag: { kind: "coupon", code: "FREESHIP" },
    image: "/images/product-bag.svg",
    imageAlt: "Keyflow 75% compact mechanical keyboard",
  },
];

export const SPOTLIGHTS: Spotlight[] = [
  {
    id: "s1",
    maker: "Kora Kiln",
    location: "Jaipur",
    category: "Home",
    title: "Kora Stoneware Set",
    description:
      "Hand-thrown matte stoneware glazed in warm travertine and river clay, fired in small batches for global tabletops.",
    priceInr: 3450,
    image: "/images/spotlight-vessel.svg",
    imageAlt: "Kora speckled stoneware dinner set",
  },
  {
    id: "s2",
    maker: "Nomad Works",
    location: "Portland",
    category: "Carry",
    title: "Nomad Weatherproof Pack",
    description:
      "Waxed ripstop canvas with padded 16-inch sleeve and solid brass buckles.",
    priceInr: 7899,
    image: "/images/spotlight-duffel.svg",
    imageAlt: "Nomad weatherproof backpack in slate ripstop",
  },
  {
    id: "s3",
    maker: "Pulse Audio",
    location: "Bengaluru",
    category: "Audio",
    title: "Pulse Mini Speaker",
    description:
      "360-degree anodized aluminum acoustic chamber with 18-hour battery.",
    priceInr: 5499,
    image: "/images/spotlight-watch.svg",
    imageAlt: "Pulse compact bluetooth speaker",
  },
];

export const CATEGORIES: Category[] = [
  { id: "c1", name: "Audio", items: 840, icon: "audio" },
  { id: "c2", name: "Wearables", items: 520, icon: "wearable" },
  { id: "c3", name: "Kitchen", items: 1120, icon: "kitchen" },
  { id: "c4", name: "Home Decor", items: 960, icon: "decor" },
  { id: "c5", name: "Travel Gear", items: 430, icon: "travel" },
  { id: "c6", name: "Workspaces", items: 675, icon: "workspace" },
];

export const CATALOG_PRODUCTS: Product[] = [
  {
    id: "cat-1",
    title: "SoundCraft ANC Studio Headphones",
    maker: "SoundCraft Global",
    location: "Bengaluru",
    priceInr: 12499,
    originalPriceInr: 15999,
    discountLabel: "22% OFF",
    description:
      "45-hour hybrid active noise cancellation, spatial audio drivers, and memory-foam ear cushions.",
    rating: 4.9,
    reviews: 412,
    tag: { kind: "free-ship" },
    image: "/images/product-headphones.svg",
    imageAlt: "SoundCraft ANC Studio Headphones",
    gallery: [
      "/images/product-headphones.svg",
      "/images/hero-lifestyle.svg",
      "/images/spotlight-watch.svg",
      "/images/product-bag.svg",
    ],
    colors: ["Deep Navy & Brushed Silver", "Obsidian Matte", "Warm Sand"],
    editions: [
      { id: "std", label: "Standard Wireless", extraInr: 0 },
      { id: "pro", label: "Pro + USB-C DAC", extraInr: 1500 },
    ],
    sellerPositive: "99.4% positive ratings",
    customerReviews: [
      {
        id: "r1",
        author: "Rohan Deshmukh",
        location: "Bengaluru",
        rating: 5,
        comment:
          "Noise cancellation blocks out metro and flight cabin hum effortlessly. Multi-currency invoice for my company expense was instant.",
      },
      {
        id: "r2",
        author: "Claire Bennett",
        location: "London",
        rating: 5,
        comment:
          "Arrived in London in 4 days with zero surprise customs fees. Soundstage is warm and detailed.",
      },
    ],
    category: "Audio & Electronics",
    region: "India",
  },
  {
    id: "cat-2",
    title: "Auralis Smart Desk Speaker",
    maker: "Auralis Audio",
    location: "London",
    priceInr: 7899,
    rating: 4.7,
    reviews: 165,
    tag: { kind: "code", code: "SAVE20" },
    image: "/images/spotlight-watch.svg",
    imageAlt: "Auralis Smart Desk Speaker",
    category: "Audio & Electronics",
    region: "UK & US",
  },
  {
    id: "cat-3",
    title: "Kora Stoneware Vase & Bowl Set",
    maker: "Jaipur Kiln",
    location: "Jaipur",
    priceInr: 3450,
    rating: 4.9,
    reviews: 98,
    tag: { kind: "delivery", days: 2 },
    image: "/images/spotlight-vessel.svg",
    imageAlt: "Kora Stoneware Vase & Bowl Set",
    category: "Home & Kitchen",
    region: "India",
  },
  {
    id: "cat-4",
    title: "Nomad Weatherproof Laptop Pack",
    maker: "Nomad Carry Co.",
    location: "Austin",
    priceInr: 5999,
    rating: 4.8,
    reviews: 310,
    tag: { kind: "coupon", code: "FREESHIP" },
    image: "/images/spotlight-duffel.svg",
    imageAlt: "Nomad Weatherproof Laptop Pack",
    category: "Travel & Footwear",
    region: "UK & US",
  },
  {
    id: "cat-5",
    title: "Stride Minimalist Suede Sneakers",
    maker: "Stride Footwear",
    location: "London",
    priceInr: 9200,
    rating: 4.6,
    reviews: 142,
    tag: { kind: "free-ship" },
    image: "/images/product-watch.svg",
    imageAlt: "Stride Minimalist Suede Sneakers",
    category: "Travel & Footwear",
    region: "UK & US",
  },
  {
    id: "cat-6",
    title: "Keyflow 75% Wireless Mechanical",
    maker: "Keyflow Studio",
    location: "Mumbai",
    priceInr: 8299,
    rating: 4.7,
    reviews: 194,
    tag: { kind: "coupon", code: "FREESHIP" },
    image: "/images/product-bag.svg",
    imageAlt: "Keyflow 75% Wireless Mechanical Keyboard",
    category: "Audio & Electronics",
    region: "India",
  },
  {
    id: "cat-7",
    title: "Chrono Steel Hybrid Watch",
    maker: "Thames Horology",
    location: "London",
    priceInr: 18900,
    rating: 4.8,
    reviews: 289,
    tag: { kind: "code", code: "SAVE20" },
    image: "/images/product-watch.svg",
    imageAlt: "Chrono Steel hybrid smartwatch with leather strap",
    category: "Travel & Footwear",
    region: "UK & US",
  },
  {
    id: "cat-8",
    title: "BrewCraft Gooseneck Kettle",
    maker: "BrewCraft Co.",
    location: "Austin",
    priceInr: 6499,
    rating: 4.9,
    reviews: 630,
    tag: { kind: "delivery", days: 2 },
    image: "/images/product-coffee.svg",
    imageAlt: "BrewCraft matte gooseneck pour-over kettle",
    category: "Home & Kitchen",
    region: "UK & US",
  },
  {
    id: "cat-9",
    title: "Pulse Mini Speaker",
    maker: "Pulse Audio",
    location: "Bengaluru",
    priceInr: 5499,
    rating: 4.4,
    reviews: 118,
    tag: { kind: "free-ship" },
    image: "/images/spotlight-watch.svg",
    imageAlt: "Pulse compact bluetooth speaker",
    category: "Audio & Electronics",
    region: "India",
  },
];

export const FOOTER_COLUMNS = [
  {
    title: "Marketplace & Sellers",
    links: [
      "Seller Subscription Plans",
      "Seller Dashboard",
      "Track an Order",
    ],
  },
  {
    title: "Support & Policies",
    links: [
      "Help Center",
      "Easy Returns & Refunds",
      "Contact Us",
      "Privacy Policy & Terms",
    ],
  },
] as const;

export function getProductById(id: string): Product | undefined {
  return (
    CATALOG_PRODUCTS.find((p) => p.id === id) ??
    PRODUCTS.find((p) => p.id === id)
  );
}
