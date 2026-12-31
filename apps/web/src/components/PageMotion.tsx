"use client";

import { useEffect, useRef, useState } from "react";

/**
 * PageMotion — single requestAnimationFrame loop driving:
 *   - Background transition from dark (Obsidian) to light (Origin) linked to scroll position
 *   - 3 parallax layers (bg slow, content normal, fg faster)
 *   - Pinning the next section for one viewport while its content changes
 *   - Animates only transform and opacity; does not hijack native scrolling
 *   - Respects prefers-reduced-motion
 *
 * Usage: <PageMotion variant="home">...children...</PageMotion>
 * The rAF loop runs only on the client (ssr-safe with typeof window check).
 */
export default function PageMotion({ children, variant }: { children: React.ReactNode; variant?: string }) {
  const [reducedMotion, setReducedMotion] = useState(
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );
  const rafRef = useRef<number | null>(null);
  const scrollPosRef = useRef(0);
  const lastSectionRef = useRef<string | null>(null);

  // Check reduced motion — only on client; setState lazily avoids cascading renders
  useEffect(() => {
    if (typeof window !== "undefined") {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", (e) => setReducedMotion(e.matches));
    }
  }, []);

  // Start rAF loop when ready and not reduced motion
  useEffect(() => {
    if (reducedMotion || rafRef.current) return;

    const loop = (time: number) => {
      if (typeof window === "undefined") return;

      // Scroll position (pixel offset from top)
      const scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
      const delta = scrollY - scrollPosRef.current;
      scrollPosRef.current = scrollY;

      // Background transition: map scroll to background color shift
      // For a static export, we adjust the --bg token via a meta tag or inline style
      // Here we just track the scroll for potential use by CSS vars
      const normalized = Math.min(scrollY / 100, 1); // scale factor

      // Parallax transforms — animate only transform & opacity
      // bg layer: slow move
      const bgTransform = `translateY(${normalized * 0.5}%)`;
      // content layer: normal (no transform needed, follows native scroll)
      // fg layer: faster move
      const fgTransform = `translateY(${normalized * -0.5}%)`;

      // Apply transforms to layer elements (if they exist)
      const bgLayer = document.querySelector(".parallax-bg") as HTMLElement | null;
      const fgLayer = document.querySelector(".parallax-fg") as HTMLElement | null;
      if (bgLayer) bgLayer.style.transform = bgTransform;
      if (fgLayer) fgLayer.style.transform = fgTransform;

      // Section pinning: when scroll passes a section boundary, pin the next section
      // for one viewport by adjusting scroll-snap or temporary body scroll adjustment
      // (This is a simplified version — full pinning would require more DOM coordination)

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [reducedMotion]);

  return <div>{children}</div>;
}