"use client";

import Image from "next/image";
import Link from "next/link";
import { apiFetch, emitZoviaSync } from "@/lib/api";
import { useCompare } from "@/lib/compare";
import { useCurrency } from "@/lib/currency";
import { useToast } from "./Toast";
import { Cart } from "./icons";

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

export function CompareTray() {
  const { items, isOpen, setIsOpen, removeCompare, clearCompare } =
    useCompare();
  const { formatPrice } = useCurrency();
  const { toast } = useToast();

  if (items.length === 0) return null;

  return (
    <>
      {/* Floating Compare Bar */}
      <div className="fixed bottom-20 left-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 rounded-full border border-outline-variant bg-surface/90 px-4 py-2.5 shadow-lift backdrop-blur-md md:bottom-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto">
            {items.map((item) => (
              <div
                key={item.id}
                className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-outline-variant bg-seafoam/40"
                title={item.title}
              >
                <Image
                  src={item.image}
                  alt={item.imageAlt}
                  fill
                  sizes="36px"
                  className="object-cover"
                />
                <button
                  type="button"
                  aria-label={`Remove ${item.title} from compare`}
                  onClick={() => removeCompare(item.id)}
                  className="absolute inset-0 flex items-center justify-center bg-ink/60 text-white opacity-0 transition-opacity hover:opacity-100"
                >
                  <CloseIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            <span className="ml-1 text-xs font-semibold text-ink">
              {items.length}/4 selected
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={clearCompare}
              className="rounded-full px-3 py-1.5 text-xs font-medium text-variant hover:text-ink"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              disabled={items.length < 2}
              className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-surface transition-colors hover:bg-primary-container disabled:opacity-50"
            >
              {items.length < 2 ? "Pick 1 more" : `Compare (${items.length})`}
            </button>
          </div>
        </div>
      </div>

      {/* Side-by-Side Comparison Modal */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Compare products"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-card border border-outline-variant bg-surface shadow-lift">
            <div className="flex items-center justify-between border-b border-outline-variant px-6 py-4">
              <div>
                <h2 className="font-display text-2xl text-ink">
                  Compare Products ({items.length})
                </h2>
                <p className="text-xs text-variant">
                  Side-by-side specs, ratings, and live currency pricing
                </p>
              </div>
              <button
                type="button"
                aria-label="Close comparison"
                onClick={() => setIsOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-variant hover:bg-seafoam/60 hover:text-ink"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-auto p-6">
              <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-outline-variant align-top">
                    <th className="w-36 py-3 pr-4 text-xs font-semibold uppercase tracking-wide text-variant">
                      Product
                    </th>
                    {items.map((item) => (
                      <th key={item.id} className="min-w-[180px] px-3 pb-4">
                        <div className="flex flex-col gap-2">
                          <Link
                            href={`/products/${item.id}`}
                            onClick={() => setIsOpen(false)}
                            className="relative aspect-square w-28 overflow-hidden rounded-input border border-outline-variant bg-seafoam/40"
                          >
                            <Image
                              src={item.image}
                              alt={item.imageAlt}
                              fill
                              sizes="112px"
                              className="object-cover"
                            />
                          </Link>
                          <Link
                            href={`/products/${item.id}`}
                            onClick={() => setIsOpen(false)}
                            className="font-display text-base font-medium text-ink hover:text-primary"
                          >
                            {item.title}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeCompare(item.id)}
                            className="self-start text-[11px] font-medium text-variant hover:text-error"
                          >
                            Remove
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant text-xs">
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-variant">
                      Price
                    </td>
                    {items.map((item) => (
                      <td key={item.id} className="px-3 py-3">
                        <span className="font-display text-lg font-semibold tabular-nums text-ink">
                          {formatPrice(item.priceInr)}
                        </span>
                        {item.originalPriceInr && (
                          <span className="ml-2 text-xs text-variant line-through tabular-nums">
                            {formatPrice(item.originalPriceInr)}
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-variant">
                      Rating
                    </td>
                    {items.map((item) => (
                      <td key={item.id} className="px-3 py-3 text-ink">
                        <span className="font-semibold">
                          ★ {item.rating.toFixed(1)}
                        </span>{" "}
                        <span className="text-variant">
                          ({item.reviews.toLocaleString()} reviews)
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-variant">
                      Maker &amp; Origin
                    </td>
                    {items.map((item) => (
                      <td key={item.id} className="px-3 py-3 text-ink">
                        {item.maker} ·{" "}
                        <span className="text-variant">{item.location}</span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-variant">
                      Category
                    </td>
                    {items.map((item) => (
                      <td key={item.id} className="px-3 py-3 text-ink">
                        {item.category ?? "Curated"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-variant">
                      Variants
                    </td>
                    {items.map((item) => (
                      <td key={item.id} className="px-3 py-3 text-variant">
                        {item.editions?.map((e) => e.label).join(", ") ||
                          item.colors?.join(", ") ||
                          "Standard Edition"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-variant">
                      Action
                    </td>
                    {items.map((item) => (
                      <td key={item.id} className="px-3 py-3">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await apiFetch("/api/cart", {
                                method: "POST",
                                body: JSON.stringify({
                                  productId: item.id,
                                  qty: 1,
                                }),
                              });
                              emitZoviaSync();
                              toast(`${item.title} added to cart`);
                            } catch (err) {
                              toast(
                                err instanceof Error
                                  ? err.message
                                  : "Could not add to cart",
                              );
                            }
                          }}
                          className="inline-flex items-center gap-1.5 rounded-input bg-primary px-3 py-2 text-xs font-semibold text-surface transition-colors hover:bg-primary-container"
                        >
                          <Cart className="h-3.5 w-3.5" />
                          <span>Add to cart</span>
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
