"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/cn";
import { useToast } from "@/components/Toast";
import { Search } from "@/components/icons";

type PolicyTab = "help" | "contact" | "returns" | "privacy";

const FAQS = [
  {
    id: "currency",
    question: "How does multi-currency pricing work?",
    answer:
      "Switch between INR, USD, and GBP in the header at any time. Zovia locks your exchange rate at checkout with zero hidden conversion fees.",
  },
  {
    id: "refunds",
    question: "How fast are Razorpay UPI refunds?",
    answer:
      "Once your return pickup is scanned, refunds to Razorpay UPI settle within 2–4 business days, or instantly to Zovia Wallet.",
  },
];

function isValidTab(t: string | null): t is PolicyTab {
  return t === "help" || t === "contact" || t === "returns" || t === "privacy";
}

export function HelpAndPoliciesClient() {
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");

  const [tab, setTab] = useState<PolicyTab>(() =>
    isValidTab(tabParam) ? tabParam : "help",
  );
  const [query, setQuery] = useState("");
  const [name, setName] = useState("Aarav Mehta");
  const [email, setEmail] = useState("aarav.mehta@zovia-user.in");
  const [message, setMessage] = useState("");
  const [ticketSent, setTicketSent] = useState(false);

  useEffect(() => {
    if (isValidTab(tabParam)) {
      setTab(tabParam);
    }
  }, [tabParam]);

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FAQS;
    return FAQS.filter(
      (f) =>
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q),
    );
  }, [query]);

  async function handleContactSubmit(e: FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;
    try {
      const res = await apiFetch<{ ticket: { id: string } }>("/api/support", {
        method: "POST",
        body: JSON.stringify({ name, email, message }),
      });
      setTicketSent(true);
      toast(`Support ticket #${res.ticket.id} created.`);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not send message.");
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Focused Header */}
      <header className="sticky top-0 z-40 border-b border-outline-variant bg-surface">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 lg:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <svg
              className="h-8 w-8 text-primary"
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
            >
              <rect width="32" height="32" rx="8" fill="currentColor" />
              <path
                d="M9 10H23L11 22H23"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-display text-xl text-ink">
              Zovia Help &amp; Policies
            </span>
          </Link>
          <Link
            href="/"
            className="text-sm font-semibold text-primary hover:underline"
          >
            Back to store
          </Link>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-10"
      >
        {/* Hero Search & Tabs */}
        <section className="flex flex-col items-center gap-4 rounded-card border border-outline-variant bg-surface p-6 text-center shadow-base sm:p-8">
          <h1 className="font-display text-3xl leading-tight text-ink lg:text-4xl">
            How can we help you today?
          </h1>

          <div className="relative flex w-full max-w-xl items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4.5 w-4.5 text-variant" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setTab("help");
              }}
              aria-label="Search help articles"
              placeholder="Search orders, Razorpay refunds, currency conversion, returns..."
              className="w-full rounded-pill border border-outline-variant bg-background/60 py-3 pl-10 pr-4 text-sm text-ink placeholder:text-variant/80 focus:border-primary focus:bg-surface focus:outline-none"
            />
          </div>

          <div
            role="tablist"
            aria-label="Help and policy sections"
            className="flex flex-wrap justify-center gap-2 pt-2"
          >
            {(
              [
                { id: "help", label: "Help Center" },
                { id: "contact", label: "Contact Us" },
                { id: "returns", label: "Returns Policy" },
                { id: "privacy", label: "Privacy & Terms" },
              ] as const
            ).map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "rounded-pill px-4 py-2 text-xs font-semibold transition-colors",
                    active
                      ? "bg-primary text-surface"
                      : "bg-background/70 text-ink hover:bg-seafoam/60",
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Help FAQs */}
        {tab === "help" && (
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq) => (
                <article
                  key={faq.id}
                  className="rounded-card border border-outline-variant bg-surface p-6 shadow-base"
                >
                  <h2 className="mb-2 font-display text-xl text-ink">
                    {faq.question}
                  </h2>
                  <p className="text-sm leading-relaxed text-variant">
                    {faq.answer}
                  </p>
                </article>
              ))
            ) : (
              <div className="col-span-full rounded-card border border-outline-variant bg-surface p-8 text-center text-sm text-variant">
                No help articles matched “{query}”. Try searching for currency or
                refunds, or{" "}
                <button
                  type="button"
                  onClick={() => setTab("contact")}
                  className="font-semibold text-primary underline"
                >
                  contact support
                </button>
                .
              </div>
            )}
          </section>
        )}

        {/* Contact Us */}
        {tab === "contact" && (
          <section className="flex flex-col gap-5 rounded-card border border-outline-variant bg-surface p-6 shadow-base sm:p-8">
            <h2 className="font-display text-2xl text-ink">
              Contact Zovia Support
            </h2>
            <form
              onSubmit={handleContactSubmit}
              className="grid grid-cols-1 gap-4 md:grid-cols-2"
            >
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-ink">Name</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-input border border-outline-variant bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-ink">Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-input border border-outline-variant bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5 md:col-span-2">
                <span className="text-xs font-semibold text-ink">Message</span>
                <textarea
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us your Order ID or question..."
                  className="rounded-input border border-outline-variant bg-surface px-3 py-2 text-sm text-ink placeholder:text-variant/70 focus:border-primary focus:outline-none"
                />
              </label>
              <div className="flex flex-wrap items-center gap-4 md:col-span-2">
                <button
                  type="submit"
                  className="rounded-input bg-primary px-5 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-primary-container"
                >
                  Send message
                </button>
                {ticketSent && (
                  <span className="text-sm font-medium text-success">
                    Ticket #ZOV-SUP-409 created. We reply within 2 hours.
                  </span>
                )}
              </div>
            </form>
          </section>
        )}

        {/* Returns Policy */}
        {tab === "returns" && (
          <section className="flex flex-col gap-3 rounded-card border border-outline-variant bg-surface p-6 shadow-base sm:p-8">
            <h2 className="font-display text-2xl text-ink">
              14-Day Global Returns Policy
            </h2>
            <p className="text-sm leading-relaxed text-variant">
              All eligible items purchased on Zovia can be returned within 14
              days of delivery. Doorstep courier pickup is complimentary for
              damaged, defective, or mismatched items.
            </p>
            <Link
              href="/orders/return"
              className="mt-2 self-start rounded-input bg-primary px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-primary-container"
            >
              Start a return request
            </Link>
          </section>
        )}

        {/* Privacy & Terms */}
        {tab === "privacy" && (
          <section className="flex flex-col gap-3 rounded-card border border-outline-variant bg-surface p-6 shadow-base sm:p-8">
            <h2 className="font-display text-2xl text-ink">
              Privacy Policy &amp; Terms of Service
            </h2>
            <p className="text-sm leading-relaxed text-variant">
              Zovia encrypts all personal, address, and payment tokens under
              GDPR, UK Data Protection Act, and Indian DPDP standards. We never
              sell shopper data to third parties.
            </p>
          </section>
        )}
      </main>

      {/* Focused Footer */}
      <footer className="mt-auto bg-ink py-5 text-center text-xs text-white/75">
        <span>Zovia · Discover more. Shop smarter.</span>
      </footer>
    </div>
  );
}
