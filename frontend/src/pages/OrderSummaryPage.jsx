import { useEffect, useRef } from "react";
import { ListOrderedIcon, PackageIcon } from "lucide-react";
import { Link, useOutletContext } from "react-router";
import { IK_PRESETS, imageKitOptimizedUrl } from "../lib/imagekitUrl";
import { formatPrice } from "../utils/format";
import gsap from "gsap";

function OrderSummaryPage() {
  const cardRef = useRef(null);
  const listRef = useRef(null);
  const totalRef = useRef(null);

  const { order, items } = useOutletContext();

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" },
      );

      gsap.fromTo(
        listRef.current?.children || [],
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.07,
          ease: "power3.out",
          delay: 0.12,
        },
      );

      gsap.fromTo(
        totalRef.current,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          ease: "power3.out",
          delay: 0.22,
        },
      );
    }, cardRef);

    return () => ctx.revert();
  }, [items.length]);

  return (
    <div
      ref={cardRef}
      className="overflow-hidden rounded-3xl border border-white/10 bg-base-100 shadow-sm"
    >
      <div className="border-b border-white/10 bg-yellow-400/5 px-5 py-4 sm:px-6">
        <h2 className="flex items-center gap-2 text-lg font-black text-base-content">
          <span className="flex size-10 items-center justify-center rounded-xl bg-yellow-400/10 text-yellow-500">
            <ListOrderedIcon className="size-5" aria-hidden />
          </span>
          Line items
        </h2>

        <p className="mt-2 text-sm text-base-content/60">
          {items.length} {items.length === 1 ? "product" : "products"} in this
          order
        </p>
      </div>

      <ul ref={listRef} className="divide-y divide-white/10">
        {items.map((row) => (
          <li key={row.id} className="px-4 py-5 sm:px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
              <div className="flex flex-1 gap-4">
                <Link
                  to={`/product/${row.product.slug}`}
                  className="relative shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-base-200 shadow-sm"
                >
                  <div className="h-24 w-24 sm:h-28 sm:w-28">
                    {row.product.imageUrl ? (
                      <img
                        src={imageKitOptimizedUrl(
                          row.product.imageUrl,
                          IK_PRESETS.orderLineThumb,
                        )}
                        alt={row.product.name}
                        className="h-full w-full object-cover"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-base-200">
                        <PackageIcon
                          className="size-10 text-base-content/30"
                          aria-hidden
                        />
                      </div>
                    )}
                  </div>
                </Link>

                <div className="min-w-0 flex-1">
                  <Link
                    to={`/product/${row.product.slug}`}
                    className="line-clamp-2 text-lg font-bold leading-snug text-base-content transition-colors hover:text-yellow-500"
                  >
                    {row.product.name}
                  </Link>

                  {row.product.category ? (
                    <p className="mt-1 text-sm text-base-content/55">
                      {row.product.category}
                    </p>
                  ) : null}

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-base-content/65">
                    <span>Qty {row.quantity}</span>
                    <span className="text-base-content/35">·</span>
                    <span>
                      {formatPrice(row.unitPriceCents, row.product.currency)}{" "}
                      each
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 flex-col border-t border-white/10 pt-3 sm:border-t-0 sm:pt-0 sm:text-right">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-base-content/45">
                  Subtotal
                </span>

                <span className="text-xl font-black tabular-nums text-base-content">
                  {formatPrice(
                    row.unitPriceCents * row.quantity,
                    row.product.currency,
                  )}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div
        ref={totalRef}
        className="flex items-center justify-between gap-4 border-t border-white/10 bg-yellow-400/5 px-5 py-5 sm:px-6"
      >
        <span className="text-lg font-black text-base-content">Total</span>

        <span className="text-2xl font-black tabular-nums text-yellow-500">
          {formatPrice(order.totalCents, order.currency ?? "php")}
        </span>
      </div>
    </div>
  );
}

export default OrderSummaryPage;
