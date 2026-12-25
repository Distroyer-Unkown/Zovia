import type { ReactNode, SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function base(props: IconProps, children: ReactNode, fill = false) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={fill ? "currentColor" : "none"}
      stroke={fill ? "none" : "currentColor"}
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export const Search = (p: IconProps) =>
  base(
    p,
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.2-3.2" />
    </>,
  );

export const Heart = (p: IconProps) =>
  base(
    p,
    <path d="M12 20.3 4.7 13a4.6 4.6 0 0 1 6.5-6.5l.8.8.8-.8A4.6 4.6 0 0 1 19.3 13Z" />,
  );

export const Cart = (p: IconProps) =>
  base(
    p,
    <>
      <path d="M3 4h2.2l2 12.2a1 1 0 0 0 1 .8h8.4a1 1 0 0 0 1-.8L20 8H6.2" />
      <circle cx="9.5" cy="20" r="1.2" />
      <circle cx="17" cy="20" r="1.2" />
    </>,
  );

export const ChevronDown = (p: IconProps) =>
  base(p, <path d="m6 9 6 6 6-6" />);

export const ChevronLeft = (p: IconProps) =>
  base(p, <path d="m15 6-6 6 6 6" />);

export const ChevronRight = (p: IconProps) =>
  base(p, <path d="m9 6 6 6-6 6" />);

export const ArrowRight = (p: IconProps) =>
  base(
    p,
    <>
      <path d="M4 12h15" />
      <path d="m13 6 6 6-6 6" />
    </>,
  );

export const Offer = (p: IconProps) =>
  base(
    p,
    <>
      <path d="M4 4h16v4a2 2 0 0 0 0 8v4H4v-4a2 2 0 0 1 0-8Z" />
      <path d="M12 8v8" strokeDasharray="1.5 2.5" />
    </>,
  );

export const Shipping = (p: IconProps) =>
  base(
    p,
    <>
      <path d="M3 6h11v9H3z" />
      <path d="M14 9h4l3 3v3h-7z" />
      <circle cx="7" cy="18" r="1.6" />
      <circle cx="17" cy="18" r="1.6" />
    </>,
  );

export const Star = (p: IconProps) =>
  base(
    p,
    <path d="m12 3 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.1l1-5.8L3.5 9.2l5.9-.9Z" />,
  );

export const Check = (p: IconProps) =>
  base(p, <path d="m5 12.5 4.5 4.5L19 7" />);

export const Copy = (p: IconProps) =>
  base(
    p,
    <>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h10" />
    </>,
  );

export const Shield = (p: IconProps) =>
  base(
    p,
    <path d="M12 3 5 6v5c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6Z" />,
  );

export const Globe = (p: IconProps) =>
  base(
    p,
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.7 3 2.7 15 0 18M12 3c-2.7 3-2.7 15 0 18" />
    </>,
  );

export const Returns = (p: IconProps) =>
  base(
    p,
    <>
      <path d="M4 8a9 9 0 1 1-1 6" />
      <path d="M4 3v5h5" />
    </>,
  );

/* ---- Category glyphs ---- */
export const Audio = (p: IconProps) =>
  base(
    p,
    <>
      <path d="M5 14v-2a7 7 0 0 1 14 0v2" />
      <rect x="3" y="14" width="4" height="6" rx="1.5" />
      <rect x="17" y="14" width="4" height="6" rx="1.5" />
    </>,
  );

export const Wearable = (p: IconProps) =>
  base(
    p,
    <>
      <circle cx="12" cy="12" r="6" />
      <path d="M12 9v3l2 1.5" />
      <path d="M9 4.2 9.5 2h5L15 4.2M9 19.8l.5 2.2h5l.5-2.2" />
    </>,
  );

export const Kitchen = (p: IconProps) =>
  base(
    p,
    <>
      <path d="M5 8h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4Z" />
      <path d="M16 9h2.5a1.5 1.5 0 0 1 0 3H16M8 4c0 1-.7 1-.7 2s.7 1 .7 2" />
    </>,
  );

export const Decor = (p: IconProps) =>
  base(
    p,
    <>
      <path d="M9 4h6l3 7H6Z" />
      <path d="M12 11v5M9.5 20h5M12 16v4" />
    </>,
  );

export const Travel = (p: IconProps) =>
  base(
    p,
    <>
      <rect x="4" y="8" width="16" height="12" rx="2" />
      <path d="M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M4 13h16" />
    </>,
  );

export const Workspace = (p: IconProps) =>
  base(
    p,
    <>
      <rect x="3" y="5" width="18" height="11" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </>,
  );

/* ---- Social / payment marks (simple, monochrome) ---- */
export const Instagram = (p: IconProps) =>
  base(
    p,
    <>
      <rect x="4" y="4" width="16" height="16" rx="4.5" />
      <circle cx="12" cy="12" r="3.4" />
      <circle cx="17" cy="7" r="0.9" fill="currentColor" stroke="none" />
    </>,
  );

export const XSocial = (p: IconProps) =>
  base(
    p,
    <path d="M5 4l14 16M19 4 5 20" />,
  );

export const Card = (p: IconProps) =>
  base(
    p,
    <>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <path d="M3 10h18" />
    </>,
  );

export const Upi = (p: IconProps) =>
  base(
    p,
    <path d="M4 5l5 7-5 7M13 5l5 7-5 7" />,
  );

export const Exchange = (p: IconProps) =>
  base(
    p,
    <>
      <path d="M4 8h13l-3-3" />
      <path d="M20 16H7l3 3" />
    </>,
  );

export const Storefront = (p: IconProps) =>
  base(
    p,
    <>
      <path d="M4 9.5 5.5 5h13L20 9.5" />
      <path d="M4 9.5a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0" />
      <path d="M5.5 12v7h13v-7" />
      <path d="M10 19v-4h4v4" />
    </>,
  );

export const Lock = (p: IconProps) =>
  base(
    p,
    <>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>,
  );

export const ArrowLeft = (p: IconProps) =>
  base(
    p,
    <>
      <path d="M20 12H5" />
      <path d="m11 6-6 6 6 6" />
    </>,
  );
