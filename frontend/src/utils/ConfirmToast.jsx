import toast from "react-hot-toast";

export function confirmToast({
  title = "Are you sure?",
  message = "This action cannot be undone.",
  confirmText = "Confirm",
  cancelText = "Cancel",
  confirmClassName = "bg-red-500 hover:bg-red-600 text-white",
} = {}) {
  return new Promise((resolve) => {
    toast.custom(
      (t) => (
        <div
          className={`w-[92vw] max-w-sm rounded-2xl border border-white/10 bg-base-100 p-4 shadow-2xl transition-all ${
            t.visible ? "scale-100 opacity-100" : "scale-95 opacity-0"
          }`}
        >
          <h3 className="text-base font-bold text-base-content">{title}</h3>

          <p className="mt-1 text-sm leading-relaxed text-base-content/60">
            {message}
          </p>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                toast.dismiss(t.id);
                resolve(false);
              }}
              className="cursor-pointer rounded-xl border border-white/10 px-4 py-2 text-sm font-semibold text-base-content/70 transition-colors hover:bg-base-200"
            >
              {cancelText}
            </button>

            <button
              type="button"
              onClick={() => {
                toast.dismiss(t.id);
                resolve(true);
              }}
              className={`cursor-pointer rounded-xl px-4 py-2 text-sm font-bold transition-colors ${confirmClassName}`}
            >
              {confirmText}
            </button>
          </div>
        </div>
      ),
      {
        duration: Infinity,
      },
    );
  });
}
