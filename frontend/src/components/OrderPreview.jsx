import { PackageIcon } from "lucide-react";
import { IK_PRESETS, imageKitOptimizedUrl } from "../lib/imagekitUrl.js";

const SIZES = {
  md: "h-[5.5rem] w-[5.5rem]",
  lg: "h-32 w-32 sm:h-36 sm:w-36",
};

export function OrderPreview({ items, size = "md" }) {
  const box = SIZES[size] ?? SIZES.md;
  const iconSize =
    size === "lg"
      ? "size-12 text-base-content/25"
      : "size-8 text-base-content/25";

  const ikPreset =
    size === "lg" ? IK_PRESETS.orderPreviewLg : IK_PRESETS.orderPreviewMd;

  if (!items?.length) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-2xl border border-dashed border-white/10 bg-base-200 ${box}`}
      >
        <PackageIcon className={iconSize} aria-hidden />
      </div>
    );
  }

  if (items.length === 1) {
    const p = items[0];

    return (
      <div
        className={`relative shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-base-200 shadow-sm ${box}`}
      >
        {p.imageUrl ? (
          <img
            src={imageKitOptimizedUrl(p.imageUrl, ikPreset)}
            alt={p.name ?? ""}
            className="h-full w-full object-cover"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-base-200">
            <PackageIcon className={iconSize} aria-hidden />
          </div>
        )}
      </div>
    );
  }

  const cap = 4;
  const show = items.slice(0, cap);
  const rest = items.length > cap ? items.length - cap : 0;

  return (
    <div
      className={`grid shrink-0 grid-cols-2 grid-rows-2 gap-0.5 overflow-hidden rounded-2xl border border-white/10 bg-base-200 p-0.5 shadow-sm ${box}`}
    >
      {show.map((p, i) => (
        <div
          key={`${p.slug ?? p.imageUrl ?? "item"}-${i}`}
          className="relative min-h-0 overflow-hidden rounded-md bg-base-300"
        >
          {p.imageUrl ? (
            <img
              src={imageKitOptimizedUrl(p.imageUrl, ikPreset)}
              alt={p.name ?? ""}
              className="h-full w-full object-cover"
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="flex h-full min-h-8 w-full items-center justify-center">
              <PackageIcon
                className="size-4 text-base-content/30"
                aria-hidden
              />
            </div>
          )}

          {i === cap - 1 && rest > 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-sm font-black tabular-nums text-white">
              +{rest}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
