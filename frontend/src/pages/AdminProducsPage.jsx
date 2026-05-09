import { useAdminProductsPage } from "../hooks/useAdminProductsPage.js";
import { AdminProductsTableSkeleton } from "../components/LoadingSkeletons.jsx";
import { IK_PRESETS, imageKitOptimizedUrl } from "../lib/imagekitUrl.js";
import { PackageIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { formatPrice } from "../utils/format.js";
import { AdminProductForm } from "../components/AdminProductForm.jsx";
import { Navigate } from "react-router";
import { confirmToast } from "../utils/ConfirmToast.jsx";

function AdminProductsPage() {
  const {
    getToken,
    meData,
    modalOpen,
    setModalOpen,
    editing,
    setEditing,
    products,
    isLoading,
    saveMutation,
    deleteMutation,
  } = useAdminProductsPage();

  if (meData && meData.user?.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  async function handleDeleteProduct(product) {
    const confirmed = await confirmToast({
      title: "Delete product?",
      message: `Delete "${product.name}" permanently? This action cannot be undone.`,
      confirmText: "Delete",
      cancelText: "Cancel",
      confirmClassName: "bg-red-500 hover:bg-red-600 text-white",
    });

    if (!confirmed) return;

    deleteMutation.mutate(product.id);
  }

  return (
    <div className="text-left">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <PackageIcon className="size-8 text-secondary" aria-hidden />
          <div>
            <h1 className="text-2xl font-bold text-base-content">Products</h1>
            <p className="text-sm text-base-content/60">
              Manage catalog (admin only).
            </p>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm gap-2"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <PlusIcon className="size-4" aria-hidden />
          Add product
        </button>
      </div>

      {isLoading ? (
        <AdminProductsTableSkeleton />
      ) : (
        <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100">
          <table className="table table-zebra">
            <thead>
              <tr>
                <th className="w-24">Preview</th>
                <th>Name</th>
                <th>Category</th>
                <th>Sub Category</th>
                <th>Stock</th>
                <th>Slug</th>
                <th>Price</th>
                <th>Active</th>
                <th />
              </tr>
            </thead>

            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="align-middle">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-base-300 bg-base-200 shadow-sm ring-1 ring-base-300/50 sm:h-18 sm:w-18">
                      {p.imageUrl ? (
                        <img
                          src={imageKitOptimizedUrl(
                            p.imageUrl,
                            IK_PRESETS.adminThumb,
                          )}
                          alt=""
                          className="h-full w-full object-cover"
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-base-300 to-base-200">
                          <PackageIcon
                            className="size-6 text-base-content/35"
                            aria-hidden
                          />
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="font-medium">{p.name}</td>
                  <td>
                    <span className="badge badge-ghost badge-sm">
                      {p.category ?? "-"}
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-ghost badge-sm">
                      {p.subCategory ?? "-"}
                    </span>
                  </td>
                  <td className="font-mono text-sm opacity-80">{p.stock}</td>
                  <td className="font-mono text-sm opacity-80">{p.slug}</td>
                  <td>{formatPrice(p.priceCents, p.currency)}</td>
                  <td>
                    {p.active ? (
                      <span className="badge badge-success badge-sm">Yes</span>
                    ) : (
                      <span className="badge badge-ghost badge-sm">No</span>
                    )}
                  </td>
                  <td>
                    <div className="flex flex-wrap items-center justify-end gap-1">
                      <button
                        type="button"
                        className="btn btn-ghost btn-xs gap-1"
                        onClick={() => {
                          setEditing(p);
                          setModalOpen(true);
                        }}
                      >
                        <PencilIcon className="size-3" aria-hidden />
                        Edit
                      </button>

                      <button
                        type="button"
                        className="btn btn-ghost btn-xs gap-1 text-error hover:bg-error/10"
                        disabled={
                          deleteMutation.isPending &&
                          deleteMutation.variables === p.id
                        }
                        onClick={() => handleDeleteProduct(p)}
                      >
                        {deleteMutation.isPending &&
                        deleteMutation.variables === p.id ? (
                          <span className="loading loading-spinner loading-xs" />
                        ) : (
                          <Trash2Icon className="size-3" aria-hidden />
                        )}
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <dialog className={`modal ${modalOpen ? "modal-open" : ""}`}>
        <div className="modal-box max-h-[90dvh] w-[95%] max-w-5xl overflow-y-auto rounded-3xl border border-white/10 bg-base-100 p-0 shadow-2xl">
          <div className="sticky top-0 z-10 border-b border-white/10 bg-base-100/95 px-5 py-4 backdrop-blur">
            <h3 className="text-lg font-black tracking-tight text-base-content">
              {editing ? "Edit product" : "New product"}
            </h3>
            <p className="mt-1 text-sm text-base-content/55">
              Manage product details, pricing, stock, and gallery images.
            </p>
          </div>

          <div className="px-5 pb-5">
            <AdminProductForm
              key={editing?.id ?? "new"}
              initial={editing}
              saving={saveMutation.isPending}
              error={saveMutation.isError}
              getToken={getToken}
              onCancel={() => {
                setModalOpen(false);
                setEditing(null);
              }}
              onSubmit={(body) =>
                saveMutation.mutate({ body, id: editing?.id })
              }
            />
          </div>
        </div>

        <button
          type="button"
          className="modal-backdrop bg-black/50"
          onClick={() => {
            setModalOpen(false);
            setEditing(null);
          }}
        />
      </dialog>
    </div>
  );
}

export default AdminProductsPage;
