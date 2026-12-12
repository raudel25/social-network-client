import { useEffect, useState } from "react";

// Whether the element is on screen (or within `rootMargin` of it). `ref` is a
// callback ref, so it works for elements that mount after the component.
export function useInView<T extends Element>(rootMargin = "400px") {
  const [element, setElement] = useState<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => setInView(entries.some((entry) => entry.isIntersecting)),
      {
        rootMargin,
      },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [element, rootMargin]);

  return { ref: setElement, inView };
}
