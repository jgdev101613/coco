import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { PlusIcon, ShoppingBagIcon } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { formatPrice } from "../utils/format.js";
import { IK_PRESETS, imageKitOptimizedUrl } from "../lib/imagekitUrl.js";
import { useCart } from "../store/cart.js";

gsap.registerPlugin(ScrollTrigger);

export function CatalogProductCard({ product }) {
  const cardRef = useRef(null);
  const addItem = useCart((s) => s.addItem);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        {
          opacity: 0,
          y: 20,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: {
            trigger: cardRef.current,
            start: "top 90%",
            once: true,
          },
        },
      );
    }, cardRef);

    return () => ctx.revert();
  }, []);

  return (
    <article
      ref={cardRef}
      className="group relative h-full overflow-hidden rounded-3xl border border-white/10 bg-base-100/80 shadow-[0_10px_35px_rgba(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-yellow-400/30 hover:shadow-[0_16px_45px_rgba(0,0,0,0.12)]"
    >
      <Link
        to={`/product/${product.slug}`}
        className="relative block overflow-hidden"
      >
        <figure className="aspect-4/3 overflow-hidden bg-base-200">
          {product.imageUrl ? (
            <img
              src={imageKitOptimizedUrl(
                product.imageUrl,
                IK_PRESETS.catalogCard,
              )}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-yellow-400/10">
              <ShoppingBagIcon className="size-10 text-yellow-500" />
            </div>
          )}
        </figure>

        <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-base-100/90 px-3 py-1 text-xs font-semibold text-base-content/70 backdrop-blur-sm">
          {product.category ?? "General"}
        </span>
      </Link>

      <div className="flex grow flex-col gap-3 p-5 text-left">
        <Link
          to={`/product/${product.slug}`}
          className="line-clamp-2 text-lg font-bold tracking-tight text-base-content transition-colors duration-200 group-hover:text-yellow-500"
        >
          {product.name}
        </Link>

        <p className="line-clamp-3 text-sm leading-relaxed text-base-content/60">
          {product.description}
        </p>

        <div className="mt-auto flex items-center justify-between border-t border-white/10 pt-4">
          <span className="text-lg font-black tabular-nums text-base-content">
            {formatPrice(product.priceCents, product.currency)}
          </span>

          <button
            type="button"
            onClick={() => addItem(product.id)}
            className="group/btn cursor-pointer inline-flex items-center gap-1.5 rounded-xl bg-yellow-400 px-3 py-2 text-sm font-bold text-black shadow-md transition-transform duration-200 hover:scale-105 hover:bg-yellow-300"
          >
            <PlusIcon className="size-4 transition-transform duration-200 group-hover/btn:rotate-90" />
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
