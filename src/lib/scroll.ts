export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Скролл к секции, которая может появиться только после навигации. */
export function scrollToId(id: string, tries = 0): void {
  if (typeof document === 'undefined') return;
  const element = document.getElementById(id);
  if (element) {
    element.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    return;
  }
  if (tries < 30) {
    requestAnimationFrame(() => scrollToId(id, tries + 1));
  }
}
