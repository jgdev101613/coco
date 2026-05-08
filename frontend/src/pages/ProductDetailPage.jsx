import { useEffect, useRef, useState } from "react";
import { useCart } from "../store/cart";
import { useProductPage } from "../hooks/useProductPage";
import { ProductPageSkeleton } from "../components/LoadingSkeletons";
import { PageError } from "../components/PageError";
import {
  IK_PRESETS,
  imageKitOptimizedUrl,
  imageKitWatermarkedUrl,
} from "../lib/imagekitUrl";
import { Link } from "react-router";
import {
  ArrowLeftIcon,
  CheckIcon,
  ExternalLinkIcon,
  ShoppingCartIcon,
} from "lucide-react";
import { formatPrice } from "../utils/format";
import gsap from "gsap";

const HIGHLIGHTS = [
  "Secure checkout",
  "Support options may be available after purchase",
  "Product details listed by the seller",
];

function ProductDetailPage() {
  const pageRef = useRef(null);
  const imageRef = useRef(null);
  const infoRef = useRef(null);

  const [selectedImage, setSelectedImage] = useState(null);

  const addItem = useCart((s) => s.addItem);
  const { product, isLoading, error } = useProductPage();

  useEffect(() => {
    if (isLoading || error || !product) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        imageRef.current,
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 0.65, ease: "power3.out" },
      );

      gsap.fromTo(
        infoRef.current?.children || [],
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.07,
          ease: "power3.out",
          delay: 0.15,
        },
      );
    }, pageRef);

    return () => ctx.revert();
  }, [isLoading, error, product]);

  if (isLoading) return <ProductPageSkeleton />;

  if (error || !product) {
    return (
      <PageError
        message="Product not found."
        action={{ to: "/", label: "Back to shop" }}
      />
    );
  }

  const p = product;
  const category = p.category ?? "Uncategorized";

  const extraImages =
    p.productImages?.filter((img) => !img.isPrimary && img.imageUrl) ?? [];

  const galleryImages = [
    ...(p.imageUrl
      ? [
          {
            id: "primary",
            imageUrl: p.imageUrl,
            isPrimary: true,
          },
        ]
      : []),
    ...extraImages,
  ];

  const activeImage = selectedImage ?? galleryImages[0]?.imageUrl ?? null;

  return (
    <div ref={pageRef} className="text-left">
      <nav className="mb-6 text-sm text-base-content/60">
        <ul className="flex flex-wrap items-center gap-2">
          <li>
            <Link to="/" className="transition-colors hover:text-yellow-500">
              Shop
            </Link>
          </li>

          <li className="text-base-content/30">/</li>

          <li>
            <Link
              to={`/?category=${encodeURIComponent(category)}`}
              className="transition-colors hover:text-yellow-500"
            >
              {category}
            </Link>
          </li>

          <li className="text-base-content/30">/</li>

          <li className="line-clamp-1 text-base-content">{p.name}</li>
        </ul>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        {/* Image Gallery */}
        <div
          ref={imageRef}
          className="overflow-hidden rounded-3xl border border-white/10 bg-base-100 shadow-sm"
        >
          <figure className="aspect-square bg-base-200">
            {activeImage ? (
              <img
                src={imageKitOptimizedUrl(activeImage, IK_PRESETS.productHero)}
                alt={p.name}
                className="h-full w-full object-cover"
                fetchPriority="high"
                decoding="async"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-base-200 text-sm text-base-content/40">
                No image available
              </div>
            )}
          </figure>

          {galleryImages.length > 1 && (
            <div className="flex gap-3 overflow-x-auto border-t border-white/10 bg-base-100 p-4">
              {galleryImages.map((img) => {
                const active = activeImage === img.imageUrl;

                return (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setSelectedImage(img.imageUrl)}
                    className={`h-18 w-18 shrink-0 overflow-hidden rounded-2xl border transition-colors duration-150 ${
                      active
                        ? "border-yellow-400"
                        : "border-white/10 hover:border-yellow-400/40"
                    }`}
                    aria-label="View product image"
                  >
                    <img
                      src={imageKitOptimizedUrl(
                        img.imageUrl,
                        IK_PRESETS.cartThumb,
                      )}
                      alt=""
                      className="h-full w-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  </button>
                );
              })}
            </div>
          )}

          {activeImage ? (
            <div className="flex flex-wrap items-center gap-2 border-t border-white/10 bg-base-100 px-4 py-3">
              <a
                href={imageKitWatermarkedUrl(
                  activeImage,
                  IK_PRESETS.productHero,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-base-content/70 transition-colors hover:bg-base-200 hover:text-yellow-500"
              >
                <ExternalLinkIcon className="size-4" aria-hidden />
                Open full size
              </a>
            </div>
          ) : null}
        </div>

        {/* Info */}
        <div ref={infoRef} className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-yellow-400/30 bg-yellow-400/10 px-3 py-1 text-xs font-bold text-yellow-600">
              {category}
            </span>

            <span className="font-mono text-xs text-base-content/40">
              {p.slug}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-black tracking-tight text-base-content md:text-4xl">
            {p.name}
          </h1>

          <p className="mt-3 text-3xl font-black tabular-nums text-yellow-500 md:text-4xl">
            {formatPrice(p.priceCents, p.currency)}
          </p>

          <p className="mt-6 text-base leading-relaxed text-base-content/75">
            {p.description}
          </p>

          <ul className="mt-6 space-y-3 rounded-3xl border border-white/10 bg-base-100 p-5">
            {HIGHLIGHTS.map((h) => (
              <li
                key={h}
                className="flex items-center gap-3 text-sm text-base-content/75"
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-green-500/10 text-green-500">
                  <CheckIcon className="size-4" aria-hidden />
                </span>
                {h}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => addItem(p.id)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 text-sm font-bold text-black transition-colors duration-200 hover:bg-yellow-300"
            >
              <ShoppingCartIcon className="size-5" aria-hidden />
              Add to cart
            </button>

            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm font-bold text-base-content/75 transition-colors duration-200 hover:bg-base-200"
            >
              <ArrowLeftIcon className="size-4" aria-hidden />
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailPage;
