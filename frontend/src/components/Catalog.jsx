import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PageError } from "./PageError";
import { CatalogProductCard } from "./CatalogProductCard";

const Catalog = ({
  title = "Catalog",
  categoryFilter,
  categoryChipsLoading,
  categories,
  setCategory,
  loadingList,
  products,
  error,
}) => {
  const sectionRef = useRef(null);
  const barRef = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    gsap.fromTo(
      sectionRef.current,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 85%",
          toggleActions: "play none none none",
        },
      },
    );
  }, []);

  return (
    <section
      ref={sectionRef}
      id="catalog"
      className="scroll-mt-24 px-4 sm:px-6 lg:px-0"
    >
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="text-xl sm:text-2xl font-mono font-bold uppercase tracking-tight text-base-content">
          {title}
        </h2>

        {/* Filters */}
        <div
          ref={barRef}
          className="
            flex gap-2
            overflow-x-auto sm:overflow-visible
            pb-2 sm:pb-0
            scrollbar-hide
            flex-nowrap sm:flex-wrap
          "
        >
          {/* All */}
          <button
            onClick={() => setCategory("")}
            className={`whitespace-nowrap rounded-xl px-3 py-1.5 text-sm font-medium border border-white/10 transition-colors duration-150 ${
              !categoryFilter
                ? "bg-yellow-400 text-black"
                : "bg-base-100/40 text-base-content/70 hover:bg-base-100"
            }`}
          >
            All
          </button>

          {/* Loading */}
          {categoryChipsLoading &&
            [1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-8 w-20 shrink-0 rounded-xl bg-base-200 animate-pulse"
              />
            ))}

          {/* Categories */}
          {!categoryChipsLoading &&
            categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`whitespace-nowrap rounded-xl px-3 py-1.5 text-sm font-medium border border-white/10 transition-colors duration-150 ${
                  categoryFilter === c
                    ? "bg-yellow-400 text-black"
                    : "bg-base-100/40 text-base-content/70 hover:bg-base-100"
                }`}
              >
                {c}
              </button>
            ))}
        </div>
      </div>

      {loadingList ? (
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <li key={i}>
              <div className="skeleton h-96 w-full rounded-box" />
            </li>
          ))}
        </ul>
      ) : error ? (
        <PageError message="We couldn't load products. Please try again in a moment." />
      ) : products.length === 0 ? (
        <div className="rounded-box border border-base-300 bg-base-100 py-16 text-center text-base-content/60">
          No products in this category yet.
        </div>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((p) => (
            <li key={p.id}>
              <CatalogProductCard product={p} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default Catalog;
