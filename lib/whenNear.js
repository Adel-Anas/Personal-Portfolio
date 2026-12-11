/**
 * Runs `setup` once, the first time `el` comes within a viewport and a half of
 * the screen. Used to create scroll animations (SplitText, ScrollTrigger) for
 * content further down the page only when it is about to be needed, instead of
 * all at once while the page is loading.
 *
 * Everything shares one IntersectionObserver. Returns a cancel function.
 */
const pending = new Map();
let observer = null;

function getObserver() {
  if (observer) return observer;
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const callbacks = pending.get(entry.target);
        pending.delete(entry.target);
        observer.unobserve(entry.target);
        callbacks?.forEach((fn) => fn());
      }
    },
    { rootMargin: "150% 0px 150% 0px" }
  );
  return observer;
}

export function whenNear(el, setup) {
  if (!el) return () => {};
  if (typeof IntersectionObserver === "undefined") {
    setup();
    return () => {};
  }
  const callbacks = pending.get(el) || [];
  callbacks.push(setup);
  pending.set(el, callbacks);
  getObserver().observe(el);
  return () => {
    const list = pending.get(el);
    if (!list) return;
    const rest = list.filter((fn) => fn !== setup);
    if (rest.length) pending.set(el, rest);
    else {
      pending.delete(el);
      observer?.unobserve(el);
    }
  };
}
