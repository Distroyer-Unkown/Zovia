"use client";

/**
 * Lightweight static ambient radial washes at z-0 (above body's background,
 * strictly below the z-10 page content wrapper in providers.tsx) with soft
 * diffused blur-2xl edges so they are clearly visible without overlapping UI.
 */
export function AmbientDarkOrbs() {
  return (
    <>
      {/* Light Mode — soft Alabaster & Ink ambient washes */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden dark:hidden"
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
          className="absolute -left-24 -top-24 h-[30rem] w-[30rem] rounded-full blur-2xl"
          style={{
            background:
              "radial-gradient(circle, rgba(11,11,11,0.075) 0%, rgba(11,11,11,0.025) 45%, transparent 72%)",
          }}
        />
        <div
          className="absolute -right-24 top-1/3 h-[30rem] w-[30rem] rounded-full blur-2xl"
          style={{
            background:
              "radial-gradient(circle, rgba(11,11,11,0.06) 0%, rgba(11,11,11,0.018) 45%, transparent 72%)",
          }}
        />
        <div
          className="absolute -bottom-16 left-1/3 h-[24rem] w-[24rem] rounded-full blur-2xl"
          style={{
            background:
              "radial-gradient(circle, rgba(11,11,11,0.045) 0%, transparent 72%)",
          }}
        />
      </div>

      {/* Dark Mode — soft Monochrome Obsidian ambient washes */}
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
          className="absolute -left-24 -top-24 h-[30rem] w-[30rem] rounded-full blur-2xl"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.03) 45%, transparent 72%)",
          }}
        />
        <div
          className="absolute -right-24 top-1/3 h-[30rem] w-[30rem] rounded-full blur-2xl"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.07) 0%, rgba(56,56,56,0.22) 45%, transparent 72%)",
          }}
        />
        <div
          className="absolute -bottom-16 left-1/3 h-[24rem] w-[24rem] rounded-full blur-2xl"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.05) 0%, rgba(44,44,44,0.16) 45%, transparent 72%)",
          }}
        />
      </div>
    </>
  );
}
