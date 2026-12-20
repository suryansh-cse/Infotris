"use client";

import { useEffect } from "react";

/**
 * Adds/removes the "scrolled" class on .site-header as the user scrolls,
 * which triggers the glass-blur border effect in CSS.
 */
export default function ScrollClass() {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>(".site-header");
    if (!header) return;

    function update() {
      header!.classList.toggle("scrolled", window.scrollY > 8);
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return null;
}
