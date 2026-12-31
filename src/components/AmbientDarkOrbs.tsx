"use client";

/**
 * Lightweight static ambient radial washes positioned behind all page content (-z-10)
 * so they never overlap cards or UI elements, with soft diffused edges.
 */
export function AmbientDarkOrbs() {
  return (
    <>
      {/* Light Mode — soft Alabaster & Ink ambient washes behind content */}
      <div
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden dark:hidden"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(rgba(11, 11, 11, 0.055) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />
        <div
          className="absolute -left-28 -top-28 h-[30rem] w-[30rem] rounded-full blur-2xl"
          style={{
            background:
              "radial-gradient(circle, rgba(11,11,11,0.055) 0%, rgba(11,11,11,0.018) 40%, transparent 70%)",
          }}
        />
        <div
          className="absolute -right-28 top-1/3 h-[30rem] w-[30rem] rounded-full blur-2xl"
          style={{
            background:
              "radial-gradient(circle, rgba(11,11,11,0.045) 0%, rgba(11,11,11,0.012) 42%, transparent 70%)",
          }}
        />
        <div
          className="absolute -bottom-16 left-1/3 h-[24rem] w-[24rem] rounded-full blur-2xl"
          style={{
            background:
              "radial-gradient(circle, rgba(11,11,11,0.035) 0%, transparent 70%)",
          }}
        />
      </div>

      {/* Dark Mode — soft Monochrome Obsidian ambient washes behind content */}
      <div
        className="pointer-events-none fixed inset-0 -z-10 hidden overflow-hidden dark:block"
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
          className="absolute -left-28 -top-28 h-[30rem] w-[30rem] rounded-full blur-2xl"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.075) 0%, rgba(255,255,255,0.02) 42%, transparent 70%)",
          }}
        />
        <div
          className="absolute -right-28 top-1/3 h-[30rem] w-[30rem] rounded-full blur-2xl"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.05) 0%, rgba(46,46,46,0.16) 42%, transparent 70%)",
          }}
        />
        <div
          className="absolute -bottom-16 left-1/3 h-[24rem] w-[24rem] rounded-full blur-2xl"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.035) 0%, rgba(38,38,38,0.12) 42%, transparent 70%)",
          }}
        />
      </div>
    </>
  );
}
