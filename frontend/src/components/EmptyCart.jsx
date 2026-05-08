import { useEffect, useRef } from "react";
import { ArrowRightIcon, PackageIcon, ShoppingCartIcon } from "lucide-react";
import { Link } from "react-router";

import gsap from "gsap";

export default function EmptyCart() {
  const cardRef = useRef(null);
  const iconRef = useRef(null);
  const contentRef = useRef(null);

  useEffect(() => {
    const tl = gsap.timeline({
      defaults: {
        ease: "power3.out",
      },
    });

    tl.fromTo(
      cardRef.current,
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.7 },
    )
      .fromTo(
        iconRef.current,
        { opacity: 0, scale: 0.85, rotate: -8 },
        { opacity: 1, scale: 1, rotate: 0, duration: 0.6 },
        "-=0.35",
      )
      .fromTo(
        contentRef.current?.children || [],
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, stagger: 0.08, duration: 0.45 },
        "-=0.3",
      );
  }, []);

  return (
    <div
      ref={cardRef}
      className="mx-auto max-w-lg overflow-hidden rounded-3xl border border-dashed border-yellow-400/25 bg-base-100 px-6 py-12 text-center shadow-sm sm:px-10 sm:py-16"
    >
      <div
        ref={iconRef}
        className="mx-auto mb-6 flex size-20 items-center justify-center rounded-full bg-yellow-400/10 text-yellow-500 ring-4 ring-yellow-400/10"
      >
        <ShoppingCartIcon className="size-10" aria-hidden />
      </div>

      <div ref={contentRef}>
        <h2 className="text-xl font-bold tracking-tight text-base-content sm:text-2xl">
          Your cart is empty
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-base-content/65">
          Add products from the catalog and they will appear here when you are
          ready to checkout.
        </p>

        <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center">
          <Link
            to="/products"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 text-sm font-bold text-black transition-colors duration-200 hover:bg-yellow-300"
          >
            Browse Products
            <ArrowRightIcon className="size-4" aria-hidden />
          </Link>

          <Link
            to="/orders"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-base-100 px-5 py-3 text-sm font-semibold text-base-content/75 transition-colors duration-200 hover:bg-base-200/60"
          >
            <PackageIcon className="size-4" aria-hidden />
            View orders
          </Link>
        </div>
      </div>
    </div>
  );
}
