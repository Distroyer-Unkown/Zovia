"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useQuickView } from "@/lib/quickview";
import { cn } from "@/lib/cn";
import { usePrefersReducedMotion } from "@/lib/motion";
import { Offer, Storefront } from "./icons";

const NOTCH_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 30,
  mass: 0.75,
};

const BAR_HEIGHT = 64;
const ORB_SIZE = 44;

export function MobileBottomNav() {
  const pathname = usePathname();
  const { openCouponModal } = useQuickView();
  const reduced = usePrefersReducedMotion();
  const [barWidth, setBarWidth] = useState<number>(360);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setBarWidth(w);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isDiscover = pathname === "/";
  const isShop = pathname.startsWith("/products");
  const isSell = pathname.startsWith("/sell");
  const isAccount =
    pathname.startsWith("/account") || pathname.startsWith("/auth");

  const activeIndex = isShop
    ? 1
    : isSell
      ? 2
      : isAccount
        ? 4
        : 0;

  const colWidth = barWidth / 5;
  const activeCenterX = (activeIndex + 0.5) * colWidth;

  // 2x-wide SVG with the concave Liquid Notch centered at `x = barWidth`.
  // Sliding it via GPU `translateX(activeCenterX - barWidth)` keeps the notch
  // circular and 120fps with zero path recalculation.
  const svgWidth = barWidth * 2;
  const cx = barWidth;
  const notchPath = [
    `M 0 0.75`,
    `L ${cx - 44} 0.75`,
    `C ${cx - 26} 0.75, ${cx - 24} 27, ${cx} 27`,
    `C ${cx + 24} 27, ${cx + 26} 0.75, ${cx + 44} 0.75`,
    `L ${svgWidth} 0.75`,
    `L ${svgWidth} ${BAR_HEIGHT}`,
    `L 0 ${BAR_HEIGHT}`,
    `Z`,
  ].join(" ");

  const notchStrokePath = [
    `M 0 0.75`,
    `L ${cx - 44} 0.75`,
    `C ${cx - 26} 0.75, ${cx - 24} 27, ${cx} 27`,
    `C ${cx + 24} 27, ${cx + 26} 0.75, ${cx + 44} 0.75`,
    `L ${svgWidth} 0.75`,
  ].join(" ");

  const tabs: Array<{
    id: string;
    label: string;
    href?: string;
    onClick?: () => void;
    active: boolean;
    icon: React.ReactNode;
  }> = [
    {
      id: "discover",
      label: "Discover",
      href: "/",
      active: isDiscover || (!isShop && !isSell && !isAccount),
      icon: (
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
        </svg>
      ),
    },
    {
      id: "shop",
      label: "Shop",
      href: "/products",
      active: isShop,
      icon: (
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      ),
    },
    {
      id: "sell",
      label: "Sell",
      href: "/sell",
      active: isSell,
      icon: <Storefront className="h-5 w-5" />,
    },
    {
      id: "offers",
      label: "Offers",
      onClick: openCouponModal,
      active: false,
      icon: <Offer className="h-5 w-5" />,
    },
    {
      id: "account",
      label: "Account",
      href: "/account",
      active: isAccount,
      icon: (
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" />
        </svg>
      ),
    },
  ];

  const activeTab = tabs[activeIndex];

  return (
    <nav
      aria-label="Mobile navigation"
      className="pointer-events-none fixed inset-x-3 bottom-3 z-40 mx-auto max-w-md md:hidden"
    >
      <div
        ref={barRef}
        className="pointer-events-auto relative h-16 w-full select-none"
      >
        {/* Floating matte-satin active orb nestled inside the liquid notch */}
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{ x: activeCenterX - ORB_SIZE / 2 }}
          transition={reduced ? { duration: 0 } : NOTCH_SPRING}
          style={{ width: ORB_SIZE, height: ORB_SIZE, top: -20 }}
          className="pointer-events-none absolute left-0 z-20 flex items-center justify-center rounded-full bg-primary text-surface shadow-lift ring-2 ring-surface will-change-transform"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={activeTab.id}
              initial={reduced ? undefined : { opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduced ? undefined : { opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.14 }}
              className="relative flex items-center justify-center"
            >
              {activeTab.icon}
            </motion.span>
          </AnimatePresence>
        </motion.div>

        {/* Matte-satin capsule body with sliding concave Liquid Notch */}
        <div className="relative h-full w-full overflow-hidden rounded-[32px] shadow-lift">
          <motion.svg
            aria-hidden="true"
            width={svgWidth}
            height={BAR_HEIGHT}
            viewBox={`0 0 ${svgWidth} ${BAR_HEIGHT}`}
            initial={false}
            animate={{ x: activeCenterX - barWidth }}
            transition={reduced ? { duration: 0 } : NOTCH_SPRING}
            className="pointer-events-none absolute left-0 top-0 block will-change-transform"
          >
            <path d={notchPath} className="fill-surface" />
            <path
              d={notchStrokePath}
              fill="none"
              className="stroke-outline-variant"
              strokeWidth="1.25"
            />
          </motion.svg>

          {/* Subtle bottom & side capsule border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[32px] border-x border-b border-outline-variant"
          />

          {/* 5 Interactive Tab Slots */}
          <div className="relative z-10 grid h-full grid-cols-5 items-center">
            {tabs.map((tab, idx) => {
              const isActive = idx === activeIndex;
              const content = (
                <>
                  <span
                    className={cn(
                      "relative transition-all duration-150",
                      isActive
                        ? "pointer-events-none -translate-y-2 scale-75 opacity-0"
                        : "opacity-100",
                    )}
                  >
                    {tab.icon}
                  </span>
                  <span
                    className={cn(
                      "text-[10px] tracking-wide transition-all duration-150",
                      isActive
                        ? "translate-y-1.5 font-semibold text-primary"
                        : "font-medium text-variant",
                    )}
                  >
                    {tab.label}
                  </span>
                </>
              );

              const slotClass =
                "flex h-full flex-col items-center justify-center gap-0.5 active:scale-95 transition-transform";

              if (tab.href) {
                return (
                  <Link
                    key={tab.id}
                    href={tab.href}
                    aria-current={isActive ? "page" : undefined}
                    className={slotClass}
                  >
                    {content}
                  </Link>
                );
              }

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={tab.onClick}
                  aria-current={isActive ? "page" : undefined}
                  className={slotClass}
                >
                  {content}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
