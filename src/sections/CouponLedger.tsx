"use client";

import { motion } from "framer-motion";
import { COUPONS } from "@/lib/data";
import { fadeUp } from "@/lib/motion";
import { CouponRow } from "@/components/CouponRow";

/** II — coupon ledger: sticky right rail on desktop, stacked card elsewhere. */
export function CouponLedger() {
  const variants = fadeUp();

  return (
    <motion.aside
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
      variants={variants}
      aria-label="Active coupons"
      className="lg:sticky lg:top-24"
    >
      <div className="rounded-card border border-outline-variant/60 bg-surface p-5 shadow-base">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-variant">
            Coupon ledger
          </p>
          <span className="rounded-pill bg-seafoam px-2.5 py-0.5 font-mono text-[11px] text-primary-container">
            {COUPONS.length} active
          </span>
        </div>
        <div className="mt-4 space-y-3">
          {COUPONS.map((coupon) => (
            <CouponRow key={coupon.code} coupon={coupon} />
          ))}
        </div>
        <p className="mt-4 text-xs leading-relaxed text-variant">
          Codes settle in your display currency at live rates; no markup, no
          surprise fees at checkout.
        </p>
      </div>
    </motion.aside>
  );
}
