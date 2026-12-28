"use client";

/**
 * Ambient 3D refraction orbs rendered strictly in Dark Mode (matching Stitch
 * project 8140013989017715539). Hidden in Light Mode.
 */
export function AmbientDarkOrbs() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden dark:block"
      aria-hidden="true"
    >
      <div className="orb-drift absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#ded2f4]/15 blur-3xl" />
      <div
        className="orb-drift absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-[#f6b3d6]/15 blur-3xl"
        style={{ animationDelay: "-7s" }}
      />
      <div
        className="orb-drift absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-[#f4d29f]/10 blur-3xl"
        style={{ animationDelay: "-3s" }}
      />
    </div>
  );
}
