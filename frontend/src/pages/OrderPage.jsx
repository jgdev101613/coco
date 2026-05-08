import { useEffect, useRef } from "react";
import useOrderPage from "../hooks/useOrderPage";
import { OrdersListSkeleton } from "../components/LoadingSkeletons";
import { PageError } from "../components/PageError";
import { ChevronRightIcon, PackageIcon } from "lucide-react";
import { Link } from "react-router";
import { OrderPreview } from "../components/OrderPreview";
import { formatOrderWhen, formatPrice } from "../utils/format";
import gsap from "gsap";

const OrderPage = () => {
  const pageRef = useRef(null);
  const headerRef = useRef(null);
  const listRef = useRef(null);

  const { isLoading, error, orders, staff } = useOrderPage();

  useEffect(() => {
    if (isLoading || error) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerRef.current?.children || [],
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: "power3.out",
        },
      );

      gsap.fromTo(
        listRef.current?.children || [],
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: "power3.out",
          delay: 0.15,
        },
      );
    }, pageRef);

    return () => ctx.revert();
  }, [isLoading, error, orders.length]);

  if (isLoading) {
    return (
      <div className="text-left">
        <div className="skeleton mb-2 h-10 w-64 max-w-full rounded-xl" />
        <div className="skeleton mb-8 h-4 w-96 max-w-full rounded-xl" />
        <OrdersListSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <PageError
        message="Could not load orders."
        action={{ to: "/", label: "Back to shop" }}
      />
    );
  }

  return (
    <div ref={pageRef} className="text-left">
      <div ref={headerRef} className="mb-8">
        <h1 className="mb-2 flex items-center gap-3 text-3xl font-black tracking-tight text-base-content">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-yellow-400/10 text-yellow-500">
            <PackageIcon className="size-6" aria-hidden />
          </span>

          {staff ? "Orders" : "Your orders"}
        </h1>

        <p className="max-w-xl text-sm leading-relaxed text-base-content/65">
          {staff
            ? "Manage store orders and open customer conversations when support is needed."
            : "Track your purchases and open an order if you need support from the seller."}
        </p>
      </div>

      {orders.length === 0 ? (
        <div
          ref={listRef}
          className="rounded-3xl border border-dashed border-yellow-400/25 bg-base-100 p-8 text-center"
        >
          <p className="text-sm text-base-content/65">
            No orders yet.{" "}
            <Link
              to="/"
              className="font-semibold text-yellow-500 transition-colors hover:text-yellow-400"
            >
              Browse the shop
            </Link>
          </p>
        </div>
      ) : (
        <ul ref={listRef} className="space-y-4">
          {orders.map((o) => {
            const previewItems = o.previewItems ?? [];
            const totalUnits = previewItems.reduce(
              (sum, row) => sum + row.quantity,
              0,
            );

            const lineCount = previewItems.length;

            const summary =
              lineCount === 0
                ? "No line items"
                : lineCount === 1
                  ? `${totalUnits} ${totalUnits === 1 ? "item" : "items"}`
                  : `${lineCount} products · ${totalUnits} items`;

            const statusClass =
              o.status === "paid"
                ? "bg-green-500/10 text-green-600"
                : o.status === "pending"
                  ? "bg-yellow-400/10 text-yellow-600"
                  : "bg-red-500/10 text-red-600";

            return (
              <li key={o.id}>
                <Link
                  to={`/orders/${o.id}`}
                  className="group flex flex-col gap-4 rounded-3xl border border-white/10 bg-base-100 p-5 shadow-sm transition-colors duration-200 hover:border-yellow-400/30 sm:flex-row sm:items-center"
                >
                  <OrderPreview items={previewItems} />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-base-content/50 sm:text-sm">
                        {o.id.slice(0, 8)}...
                      </span>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${statusClass}`}
                      >
                        {o.status}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-base-content/55">
                      {formatOrderWhen(o.createdAt)}
                    </p>

                    <p className="mt-2 text-sm font-medium text-base-content/75">
                      {summary}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                    <div className="text-left sm:text-right">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-base-content/45">
                        Total
                      </p>

                      <p className="text-lg font-black tabular-nums text-base-content sm:text-xl">
                        {formatPrice(o.totalCents, "php")}
                      </p>
                    </div>

                    <ChevronRightIcon
                      className="size-5 shrink-0 text-base-content/35 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default OrderPage;
