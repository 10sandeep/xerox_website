"use client";

import { useEffect } from "react";

/**
 * Scroll reveal, in the spirit of the footer: things rise and fade in the
 * first time they're seen, in a short stagger.
 *
 * Usage: put `data-reveal` on any element (server or client component).
 *   data-reveal            fade + rise (default)
 *   data-reveal="pop"      fade + slight scale up (CTAs, badges)
 *   data-reveal="left" | "right"   slide in from the side
 *   data-reveal="text"     use with <RevealText>: words rise out of a mask
 *   data-reveal-delay="200"  extra delay in ms
 *
 * Elements that enter the viewport in the same frame are staggered in DOM
 * order, so grids cascade row by row without any manual delays.
 *
 * The hidden state only applies under `html.rv-on`, which an inline script in
 * the root layout sets before first paint (and removes if this never boots).
 */

const STEP_MS = 75;
const MAX_STAGGER_MS = 600;

export function ScrollReveal() {
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-rv-booted", "");
    if (!root.classList.contains("rv-on")) return;

    const io = new IntersectionObserver(
      (entries) => {
        const entering = entries
          .filter((e) => e.isIntersecting)
          .map((e) => e.target as HTMLElement)
          .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
        entering.forEach((el, i) => {
          const extra = Number(el.dataset.revealDelay) || 0;
          const delay = Math.min(i * STEP_MS, MAX_STAGGER_MS) + extra;
          el.style.setProperty("--reveal-d", `${delay}ms`);
          el.setAttribute("data-revealed", "");
          io.unobserve(el);
          // Once the entrance has played, drop the delays so hover reacts instantly.
          window.setTimeout(() => {
            el.style.setProperty("--reveal-d", "0ms");
            el.style.setProperty("--tilt-extra", "0ms");
          }, delay + 1500);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );

    const scan = () => {
      document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-rv-watch])").forEach((el) => {
        el.setAttribute("data-rv-watch", "");
        io.observe(el);
      });
    };

    // New content arrives on client-side navigation and when sections mount.
    let frame = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(scan);
    });
    scan();
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(frame);
      mo.disconnect();
      io.disconnect();
    };
  }, []);

  return null;
}
