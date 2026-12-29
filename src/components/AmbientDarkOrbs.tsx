"use client";

const PIXEL_BLUR_LIGHT = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'%3E%3Crect x='1' y='1' width='5' height='5' rx='1' fill='rgba(59,85,125,0.05)'/%3E%3Crect x='13' y='1' width='5' height='5' rx='1' fill='rgba(59,85,125,0.025)'/%3E%3Crect x='7' y='7' width='5' height='5' rx='1' fill='rgba(59,85,125,0.035)'/%3E%3Crect x='19' y='7' width='4' height='4' rx='1' fill='rgba(59,85,125,0.02)'/%3E%3Crect x='1' y='13' width='5' height='5' rx='1' fill='rgba(59,85,125,0.025)'/%3E%3Crect x='13' y='13' width='5' height='5' rx='1' fill='rgba(59,85,125,0.05)'/%3E%3Crect x='7' y='19' width='4' height='4' rx='1' fill='rgba(59,85,125,0.03)'/%3E%3C/svg%3E")`;

const PIXEL_BLUR_DARK = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'%3E%3Crect x='1' y='1' width='5' height='5' rx='1' fill='rgba(255,255,255,0.045)'/%3E%3Crect x='13' y='1' width='5' height='5' rx='1' fill='rgba(255,255,255,0.02)'/%3E%3Crect x='7' y='7' width='5' height='5' rx='1' fill='rgba(255,255,255,0.032)'/%3E%3Crect x='19' y='7' width='4' height='4' rx='1' fill='rgba(255,255,255,0.018)'/%3E%3Crect x='1' y='13' width='5' height='5' rx='1' fill='rgba(255,255,255,0.02)'/%3E%3Crect x='13' y='13' width='5' height='5' rx='1' fill='rgba(255,255,255,0.045)'/%3E%3Crect x='7' y='19' width='4' height='4' rx='1' fill='rgba(255,255,255,0.026)'/%3E%3C/svg%3E")`;

/**
 * Lightweight static ambient radial washes with a soft-masked micro-pixelated
 * mosaic texture (zero heavy CSS blur-3xl filters or continuous JS/CSS loops,
 * keeping scrolling locked at 120fps).
 */
export function AmbientDarkOrbs() {
  return (
    <>
      {/* Light Mode — subtle Nordic Slate Blue washes + soft-masked pixel mosaic */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden dark:hidden"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 opacity-75"
          style={{
            backgroundImage: PIXEL_BLUR_LIGHT,
            backgroundSize: "24px 24px",
            maskImage:
              "radial-gradient(ellipse 85% 75% at 50% 35%, rgba(0,0,0,0.85) 20%, transparent 90%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 85% 75% at 50% 35%, rgba(0,0,0,0.85) 20%, transparent 90%)",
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

      {/* Dark Mode — Stitch Ambient Refraction Orbs + soft-blurred pixel mosaic */}
      <div
        className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden dark:block"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 opacity-85"
          style={{
            backgroundImage: PIXEL_BLUR_DARK,
            backgroundSize: "24px 24px",
            maskImage:
              "radial-gradient(ellipse 85% 75% at 50% 35%, rgba(0,0,0,0.9) 20%, transparent 92%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 85% 75% at 50% 35%, rgba(0,0,0,0.9) 20%, transparent 92%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px)",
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
