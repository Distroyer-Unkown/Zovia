import Link from "next/link";
import { FOOTER_COLUMNS } from "@/lib/data";
import { Instagram, XSocial } from "./icons";

const FOOTER_LINK_HREF: Record<string, string> = {
  "Seller Subscription Plans": "/sell",
  "Seller Dashboard": "/sell/dashboard",
  "Track an Order": "/orders/confirmation",
  "Help Center": "/help",
  "Easy Returns & Refunds": "/orders/return",
  "Contact Us": "/help?tab=contact",
  "Privacy Policy & Terms": "/help?tab=privacy",
};

/** Shared footer, rendered on every page. */
export function Footer() {
  return (
    <footer className="bg-ink text-white/80">
      <div className="mx-auto max-w-7xl px-6 py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <span className="font-display text-2xl tracking-tight text-white">
              Zovia
            </span>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/60">
              Discover more. Shop smarter. Connecting global buyers with
              verified independent sellers.
            </p>
            <div className="mt-5 flex items-center gap-3">
              {[Instagram, XSocial].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  aria-label="Zovia social"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/70 transition-colors duration-[var(--dur-state)] hover:border-mist hover:text-mist"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white/50">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-3">
                {col.links.map((link) => (
                  <li key={link}>
                    <Link
                      href={FOOTER_LINK_HREF[link] ?? "/help"}
                      className="text-sm text-white/70 transition-colors duration-[var(--dur-state)] hover:text-mist"
                    >
                      {link}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/50">
              Newsletter
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-white/60">
              Weekly global drops and exclusive coupon codes.
            </p>
            <form className="mt-4" aria-label="Newsletter signup">
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  placeholder="you@domain.com"
                  aria-label="Email address"
                  className="w-full rounded-input border border-white/15 bg-white/5 px-3.5 py-2 text-sm text-white placeholder:text-white/40 focus:border-mist focus:outline-none focus:ring-2 focus:ring-mist/40"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-input bg-primary px-4 py-2 text-sm font-medium text-white transition-colors duration-[var(--dur-state)] hover:bg-primary-container focus:outline-none focus-visible:ring-2 focus-visible:ring-mist"
                >
                  Join
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-8">
          <p className="text-xs text-white/40">© 2026 Zovia Marketplace</p>
        </div>
      </div>
    </footer>
  );
}
