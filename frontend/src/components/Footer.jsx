import { useEffect, useRef } from "react";
import { Link } from "react-router";
import {
  HeadphonesIcon,
  TruckIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  PackageIcon,
  SparklesIcon,
} from "lucide-react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function Footer() {
  const footerRef = useRef(null);
  const cardRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current?.children || [],
        {
          opacity: 0,
          y: 30,
        },
        {
          opacity: 1,
          y: 0,
          stagger: 0.1,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: {
            trigger: footerRef.current,
            start: "top 85%",
            once: true,
          },
        },
      );

      gsap.fromTo(
        bottomRef.current,
        {
          opacity: 0,
          y: 20,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: "power3.out",
          scrollTrigger: {
            trigger: bottomRef.current,
            start: "top 95%",
            once: true,
          },
        },
      );
    }, footerRef);

    return () => ctx.revert();
  }, []);

  return (
    <footer
      ref={footerRef}
      className="relative overflow-hidden border-t border-white/10 bg-base-100"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,196,0,0.14),transparent_35%)]" />

      <div className="relative mx-auto max-w-7xl px-4 py-12 md:px-6">
        <div
          ref={cardRef}
          className="grid gap-8 rounded-4xl border border-white/10 bg-base-100/70 p-6 shadow-[0_10px_40px_rgba(0,0,0,0.06)] md:grid-cols-4 md:p-8"
        >
          <div>
            <div className="flex items-center gap-3 font-bold text-base-content">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-yellow-400/10 text-yellow-500">
                <img src="/Cocologonobg.png" className="size-10" alt="" />
              </div>

              <div>
                <h2 className="text-lg font-black tracking-tight">Coco</h2>
                <p className="-mt-1 text-xs uppercase tracking-[0.22em] text-base-content/45">
                  Marketplace
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-base-content/65">
              A modern storefront built for flexible selling — from digital
              products and gadgets to lifestyle items, collectibles, and
              everyday essentials.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.22em] text-base-content/45">
              Shop
            </h3>

            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <Link
                  to="/"
                  className="flex items-center gap-2 text-base-content/70 transition-colors hover:text-yellow-500"
                >
                  <ShoppingBagIcon className="size-4" />
                  All products
                </Link>
              </li>

              <li>
                <Link
                  to="/cart"
                  className="flex items-center gap-2 text-base-content/70 transition-colors hover:text-yellow-500"
                >
                  <ShoppingCartIcon className="size-4" />
                  Cart
                </Link>
              </li>

              <li>
                <Link
                  to="/orders"
                  className="flex items-center gap-2 text-base-content/70 transition-colors hover:text-yellow-500"
                >
                  <PackageIcon className="size-4" />
                  Orders
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.22em] text-base-content/45">
              Support
            </h3>

            <div className="mt-4 rounded-2xl border border-yellow-400/10 bg-yellow-400/5 p-4">
              <div className="flex items-start gap-3">
                <HeadphonesIcon
                  className="mt-0.5 size-5 shrink-0 text-yellow-500"
                  aria-hidden
                />

                <p className="text-sm leading-relaxed text-base-content/65">
                  Support and communication options may vary depending on the
                  seller and the type of product listed in the store.
                </p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.22em] text-base-content/45">
              COCO BY JGDEV
            </h3>

            <p className="mt-4 text-sm leading-relaxed text-base-content/65">
              Built for creators, independent sellers, small businesses, and
              teams who want a clean and reliable commerce experience.
            </p>

            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-yellow-400/10 px-3 py-1.5 text-xs font-semibold text-yellow-600">
              <SparklesIcon className="size-3.5" />
              Premium shopping flow
            </div>
          </div>
        </div>

        <div
          ref={bottomRef}
          className="mt-6 flex flex-col items-center justify-between gap-3 rounded-2xl border border-white/10 bg-base-100/50 px-5 py-4 text-xs text-base-content/50 sm:flex-row"
        >
          <p>© {new Date().getFullYear()} COCO · All rights reserved</p>
          <p>Secure checkout · Flexible selling experience</p>
        </div>
      </div>
    </footer>
  );
}
