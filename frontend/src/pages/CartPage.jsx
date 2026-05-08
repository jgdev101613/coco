import { useEffect, useRef } from "react";
import {
  HeadphonesIcon,
  LogInIcon,
  MinusIcon,
  PlusIcon,
  ShoppingCartIcon,
  Trash2Icon,
} from "lucide-react";
import { Link } from "react-router";
import { Show, SignInButton } from "@clerk/react";
import gsap from "gsap";

import useCartPage from "../hooks/useCartPage";
import EmptyCart from "../components/EmptyCart";
import { CartSkeleton } from "../components/LoadingSkeletons";
import { PageError } from "../components/PageError";
import { IK_PRESETS, imageKitOptimizedUrl } from "../lib/imagekitUrl";
import { formatPrice } from "../utils/format";

function CartPage() {
  const pageRef = useRef(null);
  const titleRef = useRef(null);
  const listRef = useRef(null);
  const summaryRef = useRef(null);

  const {
    checkout,
    checkoutLoading,
    items,
    lines,
    productsError,
    productsLoading,
    removeItem,
    setQty,
    subtotal,
  } = useCartPage();

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        titleRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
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

      gsap.fromTo(
        summaryRef.current,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          ease: "power3.out",
          delay: 0.25,
        },
      );
    }, pageRef);

    return () => ctx.revert();
  }, [lines.length]);

  return (
    <div ref={pageRef} className="text-left">
      <h1
        ref={titleRef}
        className="mb-8 flex items-center gap-3 text-3xl font-black tracking-tight text-base-content"
      >
        <span className="flex size-12 items-center justify-center rounded-2xl bg-yellow-400/10 text-yellow-500">
          <ShoppingCartIcon className="size-6" aria-hidden />
        </span>
        Cart
      </h1>

      {items.length === 0 ? (
        <EmptyCart />
      ) : productsLoading ? (
        <CartSkeleton lines={items.length} />
      ) : productsError ? (
        <PageError message="Could not load product details. Refresh the page or try again shortly." />
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <ul ref={listRef} className="space-y-4">
            {lines.map(({ line, product: p }) => (
              <li
                key={line.productId}
                className="flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-base-100 shadow-sm sm:flex-row"
              >
                <figure className="shrink-0 p-4">
                  {p?.imageUrl ? (
                    <img
                      src={imageKitOptimizedUrl(
                        p.imageUrl,
                        IK_PRESETS.cartThumb,
                      )}
                      alt={p.name}
                      className="h-28 w-full rounded-2xl object-cover sm:h-24 sm:w-24"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <div className="h-28 w-full rounded-2xl bg-base-200 sm:h-24 sm:w-24" />
                  )}
                </figure>

                <div className="flex min-w-0 flex-1 flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <h2 className="line-clamp-2 text-base font-bold text-base-content">
                      {p ? (
                        <Link
                          to={`/product/${p.slug}`}
                          className="transition-colors hover:text-yellow-500"
                        >
                          {p.name}
                        </Link>
                      ) : (
                        "Unknown product"
                      )}
                    </h2>

                    {p && (
                      <p className="mt-1 text-sm text-base-content/60">
                        {formatPrice(p.priceCents, p.currency)} each
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <span className="text-sm font-medium text-base-content/60">
                        Qty
                      </span>

                      <div className="flex overflow-hidden rounded-xl border border-white/10">
                        <button
                          type="button"
                          className="flex size-9 items-center justify-center bg-base-100 transition-colors hover:bg-base-200"
                          onClick={() =>
                            setQty(line.productId, line.quantity - 1)
                          }
                          aria-label={
                            line.quantity <= 1
                              ? "Remove from cart"
                              : "Decrease quantity"
                          }
                        >
                          <MinusIcon className="size-4" aria-hidden />
                        </button>

                        <span className="flex min-w-11 items-center justify-center bg-base-200 px-3 text-sm font-bold tabular-nums text-base-content">
                          {line.quantity}
                        </span>

                        <button
                          type="button"
                          className="flex size-9 items-center justify-center bg-base-100 transition-colors hover:bg-base-200 disabled:cursor-not-allowed disabled:opacity-40"
                          onClick={() =>
                            setQty(
                              line.productId,
                              Math.min(99, line.quantity + 1),
                            )
                          }
                          disabled={line.quantity >= 99}
                          aria-label="Increase quantity"
                        >
                          <PlusIcon className="size-4" aria-hidden />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(line.productId)}
                        className="flex size-9 items-center justify-center rounded-xl text-error transition-colors hover:bg-error/10"
                        aria-label="Remove from cart"
                        title="Remove from cart"
                      >
                        <Trash2Icon className="size-4" aria-hidden />
                      </button>
                    </div>
                  </div>

                  <div className="text-left text-lg font-black tabular-nums text-base-content sm:text-right">
                    {p
                      ? formatPrice(p.priceCents * line.quantity, p.currency)
                      : "-"}
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside
            ref={summaryRef}
            className="h-fit rounded-3xl border border-white/10 bg-base-100 p-6 shadow-sm lg:sticky lg:top-28"
          >
            <h2 className="text-lg font-black tracking-tight text-base-content">
              Order summary
            </h2>

            <div className="mt-5 flex justify-between border-t border-white/10 pt-5 text-sm">
              <span className="text-base-content/70">Subtotal</span>
              <span className="font-bold text-base-content">
                {formatPrice(subtotal, lines[0]?.product?.currency ?? "usd")}
              </span>
            </div>

            <Show when="signed-in">
              <button
                type="button"
                onClick={checkout}
                disabled={checkoutLoading}
                aria-busy={checkoutLoading}
                className="cursor-pointer mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 px-4 py-3 text-sm font-bold text-black transition-colors hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {checkoutLoading ? (
                  <span className="loading loading-spinner loading-sm" />
                ) : (
                  <ShoppingCartIcon className="size-4" aria-hidden />
                )}
                {checkoutLoading ? "Opening checkout…" : "Checkout securely"}
              </button>
            </Show>

            <Show when="signed-out">
              <SignInButton mode="modal">
                <button
                  type="button"
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-yellow-400/30 px-4 py-3 text-sm font-bold text-yellow-600 transition-colors hover:bg-yellow-400/10"
                >
                  <LogInIcon className="size-4" aria-hidden />
                  Sign in to checkout
                </button>
              </SignInButton>
            </Show>

            <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-base-content/60">
              <HeadphonesIcon
                className="mt-0.5 size-3.5 shrink-0 text-yellow-500"
                aria-hidden
              />
              <span>
                After payment, open your order for{" "}
                <strong className="text-base-content">support chat</strong>.
                Video invites may appear in that thread.
              </span>
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}

export default CartPage;
