import { useEffect, useRef } from "react";
import { useCart } from "../store/cart";
import { Link, useSearchParams } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2Icon, PackageIcon } from "lucide-react";
import gsap from "gsap";

function CheckoutReturnPage() {
  const cardRef = useRef(null);
  const iconRef = useRef(null);
  const contentRef = useRef(null);

  const clearCart = useCart((s) => s.clear);
  const [params] = useSearchParams();
  const checkoutId = params.get("checkout_id");
  const queryClient = useQueryClient();

  useEffect(() => {
    clearCart();

    queryClient.invalidateQueries({
      queryKey: ["orders"],
    });
  }, [queryClient, clearCart]);

  useEffect(() => {
    const tl = gsap.timeline({
      defaults: {
        ease: "power3.out",
      },
    });

    tl.fromTo(
      cardRef.current,
      { opacity: 0, y: 28 },
      { opacity: 1, y: 0, duration: 0.65 },
    )
      .fromTo(
        iconRef.current,
        { opacity: 0, scale: 0.75, rotate: -10 },
        { opacity: 1, scale: 1, rotate: 0, duration: 0.55 },
        "-=0.35",
      )
      .fromTo(
        contentRef.current?.children || [],
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, stagger: 0.08, duration: 0.45 },
        "-=0.25",
      );
  }, []);

  return (
    <div
      ref={cardRef}
      className="mx-auto max-w-lg overflow-hidden rounded-3xl border border-green-500/15 bg-base-100 p-8 text-center shadow-sm sm:p-10"
    >
      <div
        ref={iconRef}
        className="mx-auto mb-5 flex size-20 items-center justify-center rounded-full bg-green-500/10 text-green-500 ring-4 ring-green-500/10"
      >
        <CheckCircle2Icon className="size-11" aria-hidden />
      </div>

      <div ref={contentRef}>
        <h1 className="text-2xl font-black tracking-tight text-base-content">
          Thanks for your order
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-base-content/65">
          Your order will appear after payment is confirmed. Open it from your
          orders list to track its status and access support when available.
        </p>

        {checkoutId ? (
          <p className="mt-4 rounded-xl bg-base-200 px-3 py-2 font-mono text-xs text-base-content/50">
            Checkout: {checkoutId}
          </p>
        ) : null}

        <Link
          to="/orders"
          className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 text-sm font-bold text-black transition-colors duration-200 hover:bg-yellow-300"
        >
          <PackageIcon className="size-4" aria-hidden />
          View orders
        </Link>
      </div>
    </div>
  );
}

export default CheckoutReturnPage;
