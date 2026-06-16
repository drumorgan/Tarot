// showToast() — the ONLY error/debug surface. The developer works on iPad with
// no DevTools, so nothing important may hide in console.log. Errors must be
// visible. Use showToast(msg, 'error') for anything that went wrong.

let current = null;
let timer = null;

export function showToast(msg, type = "info") {
  if (current) current.remove();
  if (timer) clearTimeout(timer);

  const toast = document.createElement("div");
  toast.className = `toast toast--${type}`;
  toast.textContent = msg;
  toast.setAttribute("role", type === "error" ? "alert" : "status");
  document.body.appendChild(toast);
  current = toast;

  // Errors linger longer so they can actually be read.
  const ttl = type === "error" ? 7000 : 4000;
  timer = setTimeout(() => {
    toast.remove();
    if (current === toast) current = null;
  }, ttl);
}
