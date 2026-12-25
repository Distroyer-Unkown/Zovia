import type { CurrencyCode, Product } from "@/types";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  twoFactorEnabled: boolean;
  twoFactorSecret: string;
  recoveryCodes: string[];
  addresses: AddressRecord[];
  createdAt: string;
}

export interface AddressRecord {
  id: string;
  label: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
  isDefault: boolean;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  twoFactorEnabled: boolean;
  addresses: AddressRecord[];
}

export interface OtpChallenge {
  id: string;
  identifier: string;
  code: string;
  purpose: "register" | "login-2fa" | "reset-password";
  expiresAt: number;
  verified: boolean;
}

export interface CartItemRecord {
  id: string;
  productId: string;
  variant: string;
  qty: number;
}

export interface CartState {
  items: CartItemRecord[];
  couponCode: string | null;
}

export type ShippingMethodId = "express" | "priority";
export type PaymentMethodId = "upi" | "card" | "wallet" | "netbanking";
export type OrderStatus =
  | "pending_payment"
  | "confirmed"
  | "packed"
  | "in_transit"
  | "delivered"
  | "payment_failed";

export interface OrderItemRecord {
  productId: string;
  title: string;
  maker: string;
  variant: string;
  unitPriceInr: number;
  qty: number;
  image: string;
}

export interface OrderRecord {
  id: string;
  userId: string;
  items: OrderItemRecord[];
  address: AddressRecord;
  shippingMethod: ShippingMethodId;
  currency: CurrencyCode;
  couponCode: string | null;
  subtotalInr: number;
  discountInr: number;
  gstInr: number;
  shippingInr: number;
  totalInr: number;
  status: OrderStatus;
  paymentMethod?: PaymentMethodId;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  awb?: string;
  createdAt: string;
  updatedAt: string;
}

export type RefundMethodId = "upi" | "credit";

export interface ReturnRecord {
  id: string;
  orderId: string;
  userId: string;
  productId: string;
  productTitle: string;
  reason: string;
  description: string;
  refundMethod: RefundMethodId;
  refundAmountInr: number;
  status: "approved" | "pickup_scheduled" | "refunded";
  pickupWindow: string;
  createdAt: string;
}

export type SellerPlanId = "starter" | "pro" | "enterprise";

export interface SellerProfile {
  id: string;
  name: string;
  hub: string;
  planId: SellerPlanId;
  commissionRate: number;
  monthlyFeeInr: number;
  nextBillingDate: string;
  revenue30dInr: number;
  ordersFulfilled: number;
  repeatCustomers: number;
  rating: number;
}

export interface SupportTicket {
  id: string;
  name: string;
  email: string;
  message: string;
  status: "open" | "resolved";
  createdAt: string;
}

export interface CatalogStore {
  products: Product[];
}
