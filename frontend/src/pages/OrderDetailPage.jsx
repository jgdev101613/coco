import { useEffect, useRef } from "react";
import { OrderDetailSkeleton } from "../components/LoadingSkeletons";
import { PageError } from "../components/PageError";
import { useOrderDetailPage } from "../hooks/useOrderDetailPage";
import { Link, NavLink, Outlet } from "react-router";
import {
  ArrowLeftIcon,
  CheckCircle2Icon,
  HeadphonesIcon,
  LayoutListIcon,
  LockIcon,
  MessageCircleIcon,
  PackageIcon,
} from "lucide-react";
import { formatOrderWhen, formatPrice } from "../utils/format";
import gsap from "gsap";

const tabClass = ({ isActive }) =>
  `inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors duration-200 ${
    isActive
      ? "bg-yellow-400 text-black"
      : "text-base-content/65 hover:bg-base-200 hover:text-base-content"
  }`;

function OrderDetailPage() {
  const pageRef = useRef(null);
  const headerRef = useRef(null);
  const supportRef = useRef(null);
  const outletRef = useRef(null);

  const { id, order, items, paid, isLoading, error } = useOrderDetailPage();

  useEffect(() => {
    if (isLoading || error || !order) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerRef.current,
        { opacity: 0, y: 26 },
        { opacity: 1, y: 0, duration: 0.65, ease: "power3.out" },
      );

      gsap.fromTo(
        supportRef.current?.children || [],
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.08,
          ease: "power3.out",
          delay: 0.15,
        },
      );

      gsap.fromTo(
        outletRef.current,
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          ease: "power3.out",
          delay: 0.25,
        },
      );
    }, pageRef);

    return () => ctx.revert();
  }, [isLoading, error, order]);

  if (isLoading) return <OrderDetailSkeleton />;

  if (error || !order) {
    return (
      <PageError
        message="Order not found."
        action={{ to: "/orders", label: "Back to orders" }}
      />
    );
  }

  const statusClass = paid
    ? "bg-green-500/10 text-green-600"
    : order.status === "pending"
      ? "bg-yellow-400/10 text-yellow-600"
      : "bg-red-500/10 text-red-600";

  return (
    <div ref={pageRef} className="space-y-8 text-left">
      <Link
        to="/orders"
        className="inline-flex items-center gap-2 text-sm font-semibold text-base-content/60 transition-colors hover:text-yellow-500"
      >
        <ArrowLeftIcon className="size-4" aria-hidden />
        Back to orders
      </Link>

      <section
        ref={headerRef}
        className="overflow-hidden rounded-3xl border border-white/10 bg-base-100 shadow-sm"
      >
        <div className="relative overflow-hidden px-5 py-6 sm:px-8 sm:py-8">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,196,0,0.16),transparent_35%)]" />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-yellow-400/10 text-yellow-500">
                <PackageIcon className="size-6" aria-hidden />
              </div>

              <p className="text-xs font-bold uppercase tracking-[0.22em] text-yellow-600">
                Order details
              </p>

              <h1 className="mt-2 font-mono text-3xl font-black tracking-tight text-base-content">
                #{order.id.slice(0, 8)}
              </h1>

              <p className="mt-2 text-sm text-base-content/65">
                {formatOrderWhen(order.createdAt, { dateStyle: "full" })}
              </p>

              <p className="mt-3 break-all font-mono text-xs text-base-content/40">
                {order.id}
              </p>
            </div>

            <div className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-base-100/70 p-5 lg:min-w-64 lg:text-right">
              <span
                className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-xs font-black capitalize lg:ml-auto ${statusClass}`}
              >
                {paid && <CheckCircle2Icon className="size-4" />}
                {order.status}
              </span>

              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-base-content/45">
                  Order total
                </p>

                <p className="mt-1 text-3xl font-black tabular-nums text-base-content">
                  {formatPrice(order.totalCents, "usd")}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 bg-yellow-400/5 px-5 py-4 sm:px-8">
          <p className="max-w-3xl text-sm leading-relaxed text-base-content/70">
            Need help with this order? Support options become available based on
            the order status and seller configuration.
          </p>
        </div>
      </section>

      <section ref={supportRef}>
        <div className="flex items-center gap-3 border-b border-white/10 pb-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-yellow-400/10 text-yellow-500">
            <HeadphonesIcon className="size-5" aria-hidden />
          </span>

          <div>
            <h2 className="text-sm font-black uppercase tracking-[0.2em] text-base-content">
              Customer support
            </h2>
            <p className="text-xs text-base-content/50">
              View order summary or open support when available.
            </p>
          </div>
        </div>

        <div className="mt-4 flex w-fit flex-wrap gap-1 rounded-2xl border border-white/10 bg-base-100 p-1">
          <NavLink to={`/orders/${id}`} end className={tabClass}>
            <LayoutListIcon className="size-4 shrink-0" aria-hidden />
            Summary
          </NavLink>

          {paid ? (
            <NavLink to={`/orders/${id}/chat`} className={tabClass}>
              <MessageCircleIcon className="size-4 shrink-0" aria-hidden />
              Support chat
            </NavLink>
          ) : (
            <span className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-base-content/35">
              <LockIcon className="size-4 shrink-0" aria-hidden />
              Support chat
            </span>
          )}
        </div>

        {!paid && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-3 rounded-2xl border border-yellow-400/20 bg-yellow-400/10 p-4 text-sm text-base-content/70"
          >
            <LockIcon className="mt-0.5 size-4 shrink-0 text-yellow-600" />
            <span>
              Support unlocks when this order is marked{" "}
              <strong className="text-base-content">paid</strong>.
            </span>
          </div>
        )}

        <div ref={outletRef} className="mt-5">
          <Outlet context={{ order, items, paid }} />
        </div>
      </section>
    </div>
  );
}

export default OrderDetailPage;
