/**
 * Stops the page scrolling behind an overlay and returns the function that undoes it.
 * The lock goes on <html>: it already clips sideways overflow, so locking <body> would make
 * <body> its own scroll box and drop the sticky header out of view mid-page.
 */
export function lockScroll() {
  const root = document.documentElement;
  const previous = root.style.overflow;
  root.style.overflow = 'hidden';
  return () => {
    root.style.overflow = previous;
  };
}
