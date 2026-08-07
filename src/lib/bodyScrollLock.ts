let lockCount = 0;
let savedScrollY = 0;

export function lockBodyScroll() {
  if (typeof document === "undefined") return;

  if (lockCount === 0) {
    savedScrollY = window.scrollY;
    const { body } = document;
    body.style.position = "fixed";
    body.style.top = `-${savedScrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";
  }

  lockCount += 1;
}

export function unlockBodyScroll() {
  if (typeof document === "undefined" || lockCount === 0) return;

  lockCount -= 1;
  if (lockCount > 0) return;

  const { body } = document;
  const html = document.documentElement;
  const y = savedScrollY;

  const previousBehavior = html.style.scrollBehavior;
  html.style.scrollBehavior = "auto";

  body.style.position = "";
  body.style.top = "";
  body.style.left = "";
  body.style.right = "";
  body.style.width = "";
  body.style.overflow = "";

  window.scrollTo({ top: y, left: 0, behavior: "auto" });

  requestAnimationFrame(() => {
    html.style.scrollBehavior = previousBehavior;
  });
}
