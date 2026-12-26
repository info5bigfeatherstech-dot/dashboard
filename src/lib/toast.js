"use client";

import hotToast from "react-hot-toast";

function toast(message, options) {
  return hotToast(message, options);
}

toast.success = (message, options) => hotToast.success(message, options);
toast.error = (message, options) => hotToast.error(message, options);
toast.loading = (message, options) => hotToast.loading(message, options);
toast.dismiss = (toastId) => hotToast.dismiss(toastId);
toast.remove = (toastId) => hotToast.remove(toastId);
toast.promise = (promise, msgs, options) =>
  hotToast.promise(promise, msgs, options);
toast.custom = (renderer, options) => hotToast.custom(renderer, options);

toast.info = (message, options) =>
  hotToast(message, {
    icon: "ℹ️",
    ...options,
  });

toast.warning = (message, options) =>
  hotToast(message, {
    icon: "⚠️",
    ...options,
  });

export { toast };
export default toast;
