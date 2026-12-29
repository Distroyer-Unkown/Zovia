"use client";

/**
 * Lightweight static ambient radial washes (zero CSS blur-3xl filters or continuous
 * keyframe loops, so scrolling stays locked at 120fps on all devices).
 */
export function AmbientDarkOrbs() {
  return (
    <>
      {/* Light Mode — subtle Nordic Slate Blue & Ice Mist radial washes */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden dark:hidden"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              "radial-gradient(rgba(68, 96, 138, 0.07) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />
        <div
          className="absolute -left-24 -top-24 h-96 w-96 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(59,85,125,0.10) 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute -right-24 top-1/3 h-96 w-96 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(197,232,244,0.28) 0%, transparent 70%)",
          }}
        />
      </div>

      {/* Dark Mode — subtle Monochrome Obsidian radial washes */}
      <div
        className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden dark:block"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />
        <div
          className="absolute -left-24 -top-24 h-96 w-96 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.045) 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute -right-24 top-1/3 h-96 w-96 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.03) 0%, transparent 70%)",
          }}
        />
      </div>
    </>
  );
}
