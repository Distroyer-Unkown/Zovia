"use client";

import { motion } from "framer-motion";
import { GUARANTEES, MAKER } from "@/lib/data";
import { fadeUp } from "@/lib/motion";
import { GuaranteeRow } from "@/components/GuaranteeRow";
import { VerifiedMakerCard } from "@/components/VerifiedMakerCard";

/** III — verified maker + Zovia guarantees, shown beside the hero on desktop. */
export function TrustRail() {
  const variants = fadeUp({ delay: 0.08 });

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
      variants={variants}
      className="space-y-4"
    >
      <VerifiedMakerCard maker={MAKER} />
      <div className="rounded-card border border-outline-variant/60 bg-surface p-5 shadow-base">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-variant">
          Zovia Guarantees
        </p>
        <div className="mt-4 space-y-4">
          {GUARANTEES.map((g) => (
            <GuaranteeRow key={g.id} guarantee={g} />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
