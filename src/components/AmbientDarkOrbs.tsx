"use client";

/**
 * Ambient 3D refraction orbs for both Light Mode (royal plum / rose quartz / amber)
 * and Dark Mode (lavender / rose / champagne), matching Stitch project 8140013989017715539.
 */
export function AmbientDarkOrbs() {
  return (
    <>
      {/* Light Mode Orbs — Nordic Slate Blue, Ice Mist & Dot-Matrix */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden dark:hidden"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(rgba(68, 96, 138, 0.08) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />
        <div className="orb-drift absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#3b557d]/10 blur-3xl" />
        <div
          className="orb-drift absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-[#c5e8f4]/30 blur-3xl"
          style={{ animationDelay: "-7s" }}
        />
        <div
          className="orb-drift absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-[#d1d4fd]/20 blur-3xl"
          style={{ animationDelay: "-3s" }}
        />
      </div>

      {/* Dark Mode Orbs — soft Warm Sand, Slate Blue & Sage Teal with subtle dot-matrix */}
      <div
        className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden dark:block"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              "radial-gradient(rgba(232, 230, 225, 0.05) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />
        <div className="orb-drift absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#cbb59b]/8 blur-3xl" />
        <div
          className="orb-drift absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-[#43536b]/20 blur-3xl"
          style={{ animationDelay: "-7s" }}
        />
        <div
          className="orb-drift absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-[#34524d]/10 blur-3xl"
          style={{ animationDelay: "-3s" }}
        />
      </div>
    </>
  );
}
