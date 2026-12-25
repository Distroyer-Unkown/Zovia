import type { Product } from "@/types";
import { CATALOG_PRODUCTS, PRODUCTS } from "@/lib/data";
import { hashPassword } from "./crypto";
import type {
  CartState,
  OrderRecord,
  OtpChallenge,
  PublicUser,
  ReturnRecord,
  SellerProfile,
  SupportTicket,
  UserRecord,
} from "./types";

export interface ZoviaStoreData {
  users: UserRecord[];
  otpChallenges: OtpChallenge[];
  products: Product[];
  cartsByUserId: Record<string, CartState>;
  wishlistsByUserId: Record<string, string[]>;
  orders: OrderRecord[];
  returns: ReturnRecord[];
  seller: SellerProfile;
  supportTickets: SupportTicket[];
}

const DEMO_USER_ID = "usr_aarav_01";

function createSeedStore(): ZoviaStoreData {
  const seenIds = new Set<string>();
  const products: Product[] = [];
  for (const p of [...CATALOG_PRODUCTS, ...PRODUCTS]) {
    if (!seenIds.has(p.id)) {
      seenIds.add(p.id);
      products.push({ ...p });
    }
  }

  const demoUser: UserRecord = {
    id: DEMO_USER_ID,
    name: "Aarav Mehta",
    email: "aarav.mehta@zovia-user.in",
    phone: "+91 98450 11223",
    passwordHash: hashPassword("ZoviaUser#2026"),
    twoFactorEnabled: true,
    twoFactorSecret: "ZOVIA-9K4M-2PL8-XQ71",
    recoveryCodes: [
      "ZOV-8841-KA",
      "ZOV-1930-MP",
      "ZOV-4429-TR",
      "ZOV-7712-QX",
    ],
    addresses: [
      {
        id: "home",
        label: "Aarav Mehta (Home)",
        street: "402 Indiranagar 100ft Rd",
        city: "Bengaluru",
        postalCode: "560038",
        country: "India",
        phone: "+91 98450 11223",
        isDefault: true,
      },
      {
        id: "studio",
        label: "Aarav Mehta (London Studio)",
        street: "24 Clerkenwell Green",
        city: "London",
        postalCode: "EC1R 0NA",
        country: "UK",
        phone: "+44 20 7946 0921",
        isDefault: false,
      },
    ],
    createdAt: "2026-12-01T10:00:00.000Z",
  };

  const seedOrder: OrderRecord = {
    id: "ZOV-2026-84912",
    userId: DEMO_USER_ID,
    items: [
      {
        productId: "cat-1",
        title: "SoundCraft ANC Studio Headphones",
        maker: "SoundCraft Global",
        variant: "Color: Deep Navy · Standard Wireless",
        unitPriceInr: 12499,
        qty: 1,
        image: "/images/product-headphones.svg",
      },
      {
        productId: "cat-3",
        title: "Kora Stoneware Vase & Bowl Set",
        maker: "Kora Home Studio",
        variant: "Finish: Speckled Sand · Set of 3",
        unitPriceInr: 3450,
        qty: 2,
        image: "/images/spotlight-vessel.svg",
      },
    ],
    address: demoUser.addresses[0],
    shippingMethod: "express",
    currency: "INR",
    couponCode: "SAVE20",
    subtotalInr: 19399,
    discountInr: 3880,
    gstInr: 2793,
    shippingInr: 0,
    totalInr: 18312,
    status: "in_transit",
    paymentMethod: "upi",
    razorpayOrderId: "order_RzP84912",
    razorpayPaymentId: "pay_RzP84912",
    awb: "BLR-99201482",
    createdAt: "2026-12-24T03:44:00.000Z",
    updatedAt: "2026-12-24T09:00:00.000Z",
  };

  return {
    users: [demoUser],
    otpChallenges: [],
    products,
    cartsByUserId: {
      [DEMO_USER_ID]: {
        items: [
          {
            id: "ci-1",
            productId: "cat-1",
            variant: "Color: Deep Navy · Standard Wireless",
            qty: 1,
          },
          {
            id: "ci-2",
            productId: "cat-3",
            variant: "Finish: Speckled Sand · Set of 3",
            qty: 2,
          },
        ],
        couponCode: "SAVE20",
      },
    },
    wishlistsByUserId: {
      [DEMO_USER_ID]: ["cat-7", "cat-2"],
    },
    orders: [seedOrder],
    returns: [],
    seller: {
      id: "sel_soundcraft",
      name: "SoundCraft Global",
      hub: "Bengaluru Fulfillment Hub",
      planId: "pro",
      commissionRate: 0.035,
      monthlyFeeInr: 1499,
      nextBillingDate: "Jan 24, 2027",
      revenue30dInr: 1482400,
      ordersFulfilled: 1284,
      repeatCustomers: 642,
      rating: 4.9,
    },
    supportTickets: [],
  };
}

const globalForStore = globalThis as unknown as {
  __zoviaStore?: ZoviaStoreData;
};

export function getStore(): ZoviaStoreData {
  if (!globalForStore.__zoviaStore) {
    globalForStore.__zoviaStore = createSeedStore();
  }
  return globalForStore.__zoviaStore;
}

export function toPublicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    twoFactorEnabled: user.twoFactorEnabled,
    addresses: user.addresses,
  };
}

export function getDefaultCartKey(userId: string | null): string {
  return userId ?? DEMO_USER_ID;
}
