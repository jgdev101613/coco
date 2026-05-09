import { useMemo, useState } from "react";
import {
  CheckCircle2Icon,
  ImageIcon,
  Loader2Icon,
  PlusIcon,
  StarIcon,
  Trash2Icon,
  UploadCloudIcon,
} from "lucide-react";

import { uploadImageToImageKit } from "../lib/imagekitUpload.js";
import { IK_PRESETS, imageKitOptimizedUrl } from "../lib/imagekitUrl.js";

const MAX_IMAGES = 10;

function makeImageItem(img, index = 0) {
  return {
    id: img.id,
    imageUrl: img.imageUrl,
    imageKitFileId: img.imageKitFileId ?? null,
    isPrimary: Boolean(img.isPrimary),
    sortOrder: img.sortOrder ?? index,
  };
}

export function AdminProductForm({
  initial,
  saving,
  error,
  getToken,
  onCancel,
  onSubmit,
}) {
  const initialImages = useMemo(() => {
    const fromRelation =
      initial?.productImages?.map((img, index) => makeImageItem(img, index)) ??
      [];

    if (fromRelation.length > 0) {
      const hasPrimary = fromRelation.some((img) => img.isPrimary);

      return fromRelation.map((img, index) => ({
        ...img,
        isPrimary: hasPrimary ? img.isPrimary : index === 0,
        sortOrder: index,
      }));
    }

    if (initial?.imageUrl) {
      return [
        {
          imageUrl: initial.imageUrl,
          imageKitFileId: initial.imageKitFileId ?? null,
          isPrimary: true,
          sortOrder: 0,
        },
      ];
    }

    return [];
  }, [initial]);

  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [name, setName] = useState(initial?.name ?? "");
  const [stock, setStock] = useState(String(initial?.stock ?? 0));
  const [category, setCategory] = useState(initial?.category ?? "General");
  const [subCategory, setSubCategory] = useState(
    initial?.subCategory ?? "Uncategorized",
  );
  const [description, setDescription] = useState(initial?.description ?? "");
  const [price, setPrice] = useState(
    initial ? String(initial.priceCents / 100) : "",
  );
  const [currency, setCurrency] = useState(initial?.currency ?? "usd");
  const [active, setActive] = useState(initial?.active ?? true);

  const [images, setImages] = useState(initialImages);
  const [manualImageUrl, setManualImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  const primaryImage = images.find((img) => img.isPrimary);

  function normalizeImages(nextImages) {
    const cleaned = nextImages
      .filter((img) => img.imageUrl)
      .slice(0, MAX_IMAGES)
      .map((img, index) => ({
        ...img,
        isPrimary: false,
        sortOrder: index,
      }));

    const primaryIndex = nextImages.findIndex((img) => img.isPrimary);
    const safePrimaryIndex =
      primaryIndex >= 0 && primaryIndex < cleaned.length ? primaryIndex : 0;

    return cleaned.map((img, index) => ({
      ...img,
      isPrimary: index === safePrimaryIndex,
    }));
  }

  function setPrimaryImage(index) {
    setImages((current) =>
      current.map((img, i) => ({
        ...img,
        isPrimary: i === index,
      })),
    );
  }

  function removeImage(index) {
    setImages((current) => {
      const next = current.filter((_, i) => i !== index);
      return normalizeImages(next);
    });
  }

  function addImageFromUrl() {
    const url = manualImageUrl.trim();

    if (!url) return;

    if (images.length >= MAX_IMAGES) {
      setUploadError(`Maximum of ${MAX_IMAGES} images only.`);
      return;
    }

    try {
      new URL(url);
    } catch {
      setUploadError("Please enter a valid image URL.");
      return;
    }

    setUploadError(null);

    setImages((current) =>
      normalizeImages([
        ...current,
        {
          imageUrl: url,
          imageKitFileId: null,
          isPrimary: current.length === 0,
          sortOrder: current.length,
        },
      ]),
    );

    setManualImageUrl("");
  }

  async function handleImageUpload(e) {
    const selectedFiles = Array.from(e.target.files ?? []);
    e.target.value = "";

    if (selectedFiles.length === 0) return;

    if (images.length + selectedFiles.length > MAX_IMAGES) {
      setUploadError(`Maximum of ${MAX_IMAGES} images only.`);
      return;
    }

    const invalid = selectedFiles.find((file) => file.size > 10 * 1024 * 1024);

    if (invalid) {
      setUploadError("One image is too large. Max size is 10MB per image.");
      return;
    }

    setUploadError(null);
    setUploadingImage(true);

    try {
      const base = (slug.trim() || name.trim() || "product")
        .replace(/[^\w-]+/g, "-")
        .slice(0, 80);

      const uploaded = await Promise.all(
        selectedFiles.map(async (file, index) => {
          const ext = file.name.includes(".")
            ? file.name.slice(file.name.lastIndexOf("."))
            : ".jpg";

          const result = await uploadImageToImageKit(file, getToken, {
            fileName: `${base}-${Date.now()}-${index}${ext}`,
          });

          return {
            imageUrl: result.url,
            imageKitFileId: result.fileId ?? null,
            isPrimary: false,
            sortOrder: images.length + index,
          };
        }),
      );

      setImages((current) => normalizeImages([...current, ...uploaded]));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadingImage(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();

    const parsedPrice = Number.parseFloat(price);
    const parsedStock = Number.parseInt(stock, 10);

    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) return;
    if (Number.isNaN(parsedStock) || parsedStock < 0) return;

    const normalized = normalizeImages(images);

    const body = {
      slug: slug.trim(),
      name: name.trim(),
      stock: parsedStock,
      category: category.trim() || "General",
      subCategory: subCategory.trim() || "Uncategorized",
      description: description.trim(),
      priceCents: Math.round(parsedPrice * 100),
      currency: currency.trim().toLowerCase() || "usd",
      active,
      images: normalized.map((img, index) => ({
        id: img.id,
        imageUrl: img.imageUrl,
        imageKitFileId: img.imageKitFileId ?? null,
        isPrimary: img.isPrimary,
        sortOrder: index,
      })),
    };

    onSubmit(body);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <label className="space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-base-content/45">
            Slug
          </span>
          <input
            className="w-full rounded-2xl border border-white/10 bg-base-100 px-4 py-3 text-sm outline-none transition focus:border-yellow-400/50"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            required
            disabled={Boolean(initial)}
            placeholder="wireless-headset"
          />
        </label>

        <label className="space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-base-content/45">
            Product name
          </span>
          <input
            className="w-full rounded-2xl border border-white/10 bg-base-100 px-4 py-3 text-sm outline-none transition focus:border-yellow-400/50"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Premium item name"
          />
        </label>

        <label className="space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-base-content/45">
            Category
          </span>
          <input
            className="w-full rounded-2xl border border-white/10 bg-base-100 px-4 py-3 text-sm outline-none transition focus:border-yellow-400/50"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
            placeholder="General"
          />
        </label>

        <label className="space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-base-content/45">
            Sub category
          </span>
          <input
            className="w-full rounded-2xl border border-white/10 bg-base-100 px-4 py-3 text-sm outline-none transition focus:border-yellow-400/50"
            value={subCategory}
            onChange={(e) => setSubCategory(e.target.value)}
            required
            placeholder="Uncategorized"
          />
        </label>

        <label className="space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-base-content/45">
            Price
          </span>
          <input
            className="w-full rounded-2xl border border-white/10 bg-base-100 px-4 py-3 text-sm outline-none transition focus:border-yellow-400/50"
            type="number"
            step="0.01"
            min="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
            placeholder="999.00"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-base-content/45">
              Currency
            </span>
            <input
              className="w-full rounded-2xl border border-white/10 bg-base-100 px-4 py-3 text-sm uppercase outline-none transition focus:border-yellow-400/50"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              required
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-base-content/45">
              Stock
            </span>
            <input
              className="w-full rounded-2xl border border-white/10 bg-base-100 px-4 py-3 text-sm outline-none transition focus:border-yellow-400/50"
              type="number"
              min="0"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              required
            />
          </label>
        </div>
      </div>

      <label className="block space-y-1.5">
        <span className="text-xs font-bold uppercase tracking-[0.18em] text-base-content/45">
          Description
        </span>
        <textarea
          className="min-h-28 w-full resize-none rounded-2xl border border-white/10 bg-base-100 px-4 py-3 text-sm leading-relaxed outline-none transition focus:border-yellow-400/50"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe this product clearly."
        />
      </label>

      <section className="rounded-3xl border border-white/10 bg-base-100 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h4 className="flex items-center gap-2 text-sm font-black text-base-content">
              <ImageIcon className="size-4 text-yellow-500" />
              Product images
            </h4>
            <p className="mt-1 text-xs text-base-content/55">
              Upload up to {MAX_IMAGES} images. Click an image to make it
              primary.
            </p>
          </div>

          <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-yellow-400 px-4 py-2 text-sm font-bold text-black transition hover:bg-yellow-300">
            {uploadingImage ? (
              <Loader2Icon className="size-4 animate-spin" />
            ) : (
              <UploadCloudIcon className="size-4" />
            )}
            Upload images
            <input
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              disabled={uploadingImage || saving}
              onChange={handleImageUpload}
            />
          </label>
        </div>

        <div className="mt-4 flex gap-2">
          <input
            className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-base-100 px-4 py-3 text-sm outline-none transition focus:border-yellow-400/50"
            type="url"
            value={manualImageUrl}
            onChange={(e) => setManualImageUrl(e.target.value)}
            placeholder="Paste image URL..."
          />

          <button
            type="button"
            onClick={addImageFromUrl}
            className="inline-flex items-center gap-2 rounded-2xl border border-white/10 px-4 py-3 text-sm font-bold transition hover:bg-base-200"
          >
            <PlusIcon className="size-4" />
            Add
          </button>
        </div>

        {uploadError && (
          <p className="mt-3 rounded-2xl border border-red-500/15 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {uploadError}
          </p>
        )}

        {images.length > 0 ? (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {images.map((img, index) => (
              <div
                key={`${img.imageUrl}-${index}`}
                className={`group relative overflow-hidden rounded-2xl border bg-base-200 ${
                  img.isPrimary
                    ? "border-yellow-400"
                    : "border-white/10 hover:border-yellow-400/40"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setPrimaryImage(index)}
                  className="block aspect-square w-full overflow-hidden"
                >
                  <img
                    src={imageKitOptimizedUrl(
                      img.imageUrl,
                      IK_PRESETS.formPreview,
                    )}
                    alt=""
                    className="h-full w-full object-cover"
                    decoding="async"
                  />
                </button>

                <div className="absolute left-2 top-2">
                  {img.isPrimary ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-yellow-400 px-2 py-1 text-[11px] font-black text-black">
                      <StarIcon className="size-3" />
                      Primary
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPrimaryImage(index)}
                      className="rounded-full bg-black/55 px-2 py-1 text-[11px] font-bold text-white opacity-0 transition group-hover:opacity-100"
                    >
                      Make primary
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-black/55 text-white transition hover:bg-red-500"
                  aria-label="Remove image"
                >
                  <Trash2Icon className="size-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 flex min-h-40 items-center justify-center rounded-2xl border border-dashed border-white/10 bg-base-200 text-sm text-base-content/45">
            No images added yet.
          </div>
        )}

        {primaryImage && (
          <div className="mt-3 flex items-center gap-2 text-xs font-medium text-green-600">
            <CheckCircle2Icon className="size-4" />
            Primary image selected.
          </div>
        )}
      </section>

      <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-base-100 px-4 py-3">
        <div>
          <p className="text-sm font-bold text-base-content">Active in store</p>
          <p className="text-xs text-base-content/50">
            Disable this to hide the product without deleting it.
          </p>
        </div>

        <input
          type="checkbox"
          className="toggle toggle-warning"
          checked={active}
          onChange={(e) => setActive(e.target.checked)}
        />
      </label>

      {error && (
        <div className="rounded-2xl border border-red-500/15 bg-red-500/10 px-4 py-3 text-sm text-red-500">
          Save failed. Check required fields, slug uniqueness, and image URLs.
        </div>
      )}

      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          className="rounded-xl px-5 py-3 text-sm font-bold text-base-content/65 transition hover:bg-base-200"
          onClick={onCancel}
        >
          Cancel
        </button>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 text-sm font-bold text-black transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={saving || uploadingImage}
        >
          {saving ? <Loader2Icon className="size-4 animate-spin" /> : null}
          {saving ? "Saving..." : "Save product"}
        </button>
      </div>
    </form>
  );
}
