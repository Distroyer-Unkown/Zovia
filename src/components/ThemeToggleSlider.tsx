"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { cn } from "@/lib/cn";

type ThemeMode = "light" | "dark";

const STORAGE_KEY = "zovia_theme";

function applyTheme(mode: ThemeMode) {
  document.documentElement.dataset.theme = mode;
  document.documentElement.classList.toggle("dark", mode === "dark");
}

export function ThemeToggleSlider({ className }: { className?: string }) {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [sliding, setSliding] = useState(false);
  const timerRef = useRef<number[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as ThemeMode | null;
      const initial: ThemeMode = saved === "dark" ? "dark" : "light";
      setTheme(initial);
      applyTheme(initial);
    } catch {
      // ignore storage access issues
    }
    return () => {
      timerRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  function toggleTheme(e: MouseEvent<HTMLButtonElement>) {
    timerRef.current.forEach((id) => window.clearTimeout(id));
    timerRef.current = [];

    const next: ThemeMode = theme === "light" ? "dark" : "light";

    const commitTheme = () => {
      setSliding(true);
      setTheme(next);
      applyTheme(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // ignore
      }
      timerRef.current.push(
        window.setTimeout(() => setSliding(false), 520),
      );
    };

    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!doc.startViewTransition || reduced) {
      commitTheme();
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    document.documentElement.classList.add("theme-transitioning");

    const transition = doc.startViewTransition(commitTheme);
    transition.ready
      .then(() => {
        const anim = document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 920,
            easing: "cubic-bezier(0.4, 0, 0.2, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        );
        anim.finished
          .finally(() => {
            document.documentElement.classList.remove("theme-transitioning");
          })
          .catch(() => {});
      })
      .catch(() => {
        document.documentElement.classList.remove("theme-transitioning");
      });
  }

  const isDark = theme === "dark";

  return (
    <>
      {/* Compact circular glass button on mobile (<640px) so it never overlaps the logo */}
      <button
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        title={isDark ? "Switch to light mode" : "Switch to dark mode"}
        onClick={toggleTheme}
        className={cn(
          "inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full backdrop-blur-md transition-all duration-300 sm:hidden",
          isDark
            ? "border border-white/20 bg-gradient-to-b from-[#1a222b]/85 to-[#0b1016]/90 text-white shadow-base"
            : "border border-white/80 bg-gradient-to-b from-white/80 to-[#d8e0e6]/75 text-[#18212b] shadow-base",
          className,
        )}
      >
        {isDark ? (
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
            <path d="M20.354 15.354A9 9 0 0 1 8.646 3.646 9.003 9.003 0 0 0 12 21a9.003 9.003 0 0 0 8.354-5.646Z" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.1">
            <circle cx="12" cy="12" r="4" fill="currentColor" />
            <path
              d="M12 2.5v2.2M12 19.3v2.2M5.28 5.28l1.55 1.55M17.17 17.17l1.55 1.55M2.5 12h2.2M19.3 12h2.2M6.83 17.17l-1.55 1.55M18.72 5.28l-1.55 1.55"
              strokeLinecap="round"
            />
          </svg>
        )}
      </button>

      {/* Full liquid-glass Day/Night slider on sm+ */}
      <button
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        title={isDark ? "Switch to light mode" : "Switch to dark mode"}
        onClick={toggleTheme}
        className={cn(
          "group relative hidden h-9 w-[74px] shrink-0 cursor-pointer items-center rounded-full p-1 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:inline-flex",
          "backdrop-blur-md",
          isDark
            ? "border border-white/20 bg-gradient-to-b from-[#1a222b]/85 to-[#0b1016]/90 shadow-[inset_0_1px_1px_rgba(255,255,255,0.16),inset_0_-2px_6px_rgba(0,0,0,0.65),0_6px_18px_rgba(0,0,0,0.35)]"
            : "border border-white/80 bg-gradient-to-b from-white/75 to-[#d8e0e6]/70 shadow-[inset_0_1px_2px_rgba(255,255,255,0.95),inset_0_-2px_6px_rgba(15,23,42,0.12),0_4px_14px_rgba(15,23,42,0.10)]",
          className,
        )}
      >
      {/* Subtle refractive track sheen */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-2 top-0.5 h-2.5 rounded-full bg-gradient-to-b from-white/40 to-transparent opacity-70"
      />

      {/* Ambient track glyphs */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute left-2.5 flex items-center justify-center transition-opacity duration-300",
          isDark ? "opacity-55 text-white/75" : "opacity-0",
        )}
      >
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" strokeLinecap="round" />
        </svg>
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute right-2.5 flex items-center justify-center transition-opacity duration-300",
          isDark ? "opacity-0" : "opacity-40 text-ink/60",
        )}
      >
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
          <path d="M20.354 15.354A9 9 0 0 1 8.646 3.646 9.003 9.003 0 0 0 12 21a9.003 9.003 0 0 0 8.354-5.646Z" />
        </svg>
      </span>

      {/* Liquid-glass sliding thumb */}
      <span
        aria-hidden="true"
        className={cn(
          "relative z-10 flex h-7 w-8 items-center justify-center rounded-full backdrop-blur-lg",
          "transition-all duration-500 ease-[cubic-bezier(0.22,1.28,0.36,1)]",
          isDark ? "translate-x-[32px]" : "translate-x-0",
          sliding && "scale-x-[1.16] scale-y-[0.9]",
          isDark
            ? "border border-white/25 bg-gradient-to-br from-white/20 via-[#1f2933]/75 to-[#0b1016]/85 shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.45),inset_0_-2px_4px_rgba(0,0,0,0.6),0_4px_12px_rgba(0,0,0,0.45)]"
            : "border border-white/95 bg-gradient-to-br from-white/90 via-[#eef2f5]/75 to-[#cfd8df]/80 shadow-[inset_0_1.5px_2px_rgba(255,255,255,1),inset_0_-2px_4px_rgba(15,23,42,0.14),0_4px_10px_rgba(15,23,42,0.16)]",
        )}
      >
        {/* Top glass highlight */}
        <span className="pointer-events-none absolute inset-x-1.5 top-0.5 h-2 rounded-full bg-gradient-to-b from-white/75 to-transparent" />

        {/* Icon inside glass thumb: Sun (light) or Moon (dark) */}
        {isDark ? (
          <svg
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5 text-white drop-shadow-[0_1px_3px_rgba(255,255,255,0.4)] transition-transform duration-300"
            fill="currentColor"
          >
            <path d="M20.354 15.354A9 9 0 0 1 8.646 3.646 9.003 9.003 0 0 0 12 21a9.003 9.003 0 0 0 8.354-5.646Z" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5 text-[#18212b] transition-transform duration-300"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          >
            <circle cx="12" cy="12" r="4" fill="currentColor" />
            <path
              d="M12 2.5v2.2M12 19.3v2.2M5.28 5.28l1.55 1.55M17.17 17.17l1.55 1.55M2.5 12h2.2M19.3 12h2.2M6.83 17.17l-1.55 1.55M18.72 5.28l-1.55 1.55"
              strokeLinecap="round"
            />
          </svg>
        )}
      </span>
    </button>
    </>
  );
}
