"use client";

/**
 * Lightweight static ambient radial washes (zero CSS blur-3xl filters or continuous
 * keyframe loops, so scrolling stays locked at 120fps on all devices).
 */
export function AmbientDarkOrbs() {
  return (
    <>
      {/* Light Mode — Exact Stitch Ambient Refraction Orbs (Alabaster & Ink) */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden dark:hidden"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(rgba(11, 11, 11, 0.06) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />
        <div
          className="absolute -left-24 -top-24 h-[28rem] w-[28rem] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(11,11,11,0.06) 0%, rgba(11,11,11,0.02) 45%, transparent 72%)",
          }}
        />
        <div
          className="absolute -right-24 top-1/3 h-[28rem] w-[28rem] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(229,229,229,0.45) 0%, rgba(229,229,229,0.15) 45%, transparent 72%)",
          }}
        />
        <div
          className="absolute bottom-0 left-1/3 h-[22rem] w-[22rem] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(235,235,235,0.35) 0%, transparent 72%)",
          }}
        />
      </div>

      {/* Dark Mode — Exact Stitch Ambient Refraction Orbs (balanced glow, zero blur-3xl lag) */}
      <div
        className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden dark:block"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255, 255, 255, 0.06) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />
        <div
          className="absolute -left-24 -top-24 h-[28rem] w-[28rem] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.085) 0%, rgba(255,255,255,0.025) 45%, transparent 72%)",
          }}
        />
        <div
          className="absolute -right-24 top-1/3 h-[28rem] w-[28rem] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.055) 0%, rgba(46,46,46,0.20) 45%, transparent 72%)",
          }}
        />
        <div
          className="absolute bottom-0 left-1/3 h-[22rem] w-[22rem] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.04) 0%, rgba(38,38,38,0.14) 45%, transparent 72%)",
          }}
        />
      </div>
    </>
  );
}
