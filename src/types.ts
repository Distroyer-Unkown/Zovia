export type CurrencyCode = "INR" | "USD" | "GBP";

export interface Country {
  code: CurrencyCode;
  label: string;
  region: "India" | "US" | "UK";
}

export type DealTag =
  | { kind: "free-ship" }
  | { kind: "code"; code: string }
  | { kind: "delivery"; days: number }
  | { kind: "coupon"; code: string };

export type CatalogCategory =
  | "Audio & Electronics"
  | "Home & Kitchen"
  | "Travel & Footwear";

export type SellerRegion = "India" | "UK & US";

export interface ProductReview {
  id: string;
  author: string;
  location: string;
  rating: number;
  comment: string;
}

export interface ProductEdition {
  id: string;
  label: string;
  extraInr: number;
}

export interface Product {
  id: string;
  title: string;
  maker: string;
  location: string;
  priceInr: number;
  originalPriceInr?: number;
  discountLabel?: string;
  description?: string;
  rating: number;
  reviews: number;
  tag?: DealTag;
  image: string;
  imageAlt: string;
  gallery?: string[];
  colors?: string[];
  editions?: ProductEdition[];
  sellerPositive?: string;
  customerReviews?: ProductReview[];
  category?: CatalogCategory;
  region?: SellerRegion;
}

export interface Spotlight {
  id: string;
  maker: string;
  location: string;
  category: string;
  title: string;
  description: string;
  priceInr: number;
  image: string;
  imageAlt: string;
}

export interface Category {
  id: string;
  name: string;
  items: number;
  icon: "audio" | "wearable" | "kitchen" | "decor" | "travel" | "workspace";
}

export interface Coupon {
  code: string;
  label: string;
  tone: "success" | "seafoam";
}

export interface Guarantee {
  id: string;
  title: string;
  detail: string;
  icon: "shield" | "globe" | "returns";
}

export interface HeroSlide {
  id: string;
  /** Coupon code shown in the mono chip, e.g. "SAVE20". */
  code: string;
  /** Chip + accent tone per slide. */
  codeTone: "primary" | "success";
  /** Icon in the chip. */
  codeIcon: "offer" | "shipping";
  headlineLead: string;
  headlineEm: string;
  headlineTail: string;
  copy: string;
  /** Primary CTA label. */
  cta: string;
  image: string;
  imageAlt: string;
}

export interface Maker {
  name: string;
  studio: string;
  positive: string;
  orders: string;
}
