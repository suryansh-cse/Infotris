"use client";

import { useEffect, useRef, type ReactNode } from "react";

export type MotionVariant =
  | "home"
  | "dashboard"
  | "workspace"
  | "auth-signin"
  | "auth-signup";

export default function PageMotion({
  children,
  variant,
}: {
  children: ReactNode;
  variant: MotionVariant;
}) {
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;

    const revealTargets = page.querySelectorAll<HTMLElement>(
      "[data-motion-reveal]",
    );
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // Dashboard: make content immediately visible; no observer needed
    if (variant === "dashboard") {
      revealTargets.forEach((el) => el.classList.add("motion-visible"));
      return;
    }

    if (reducedMotion || !("IntersectionObserver" in window)) {
      revealTargets.forEach((el) => el.classList.add("motion-visible"));
      return;
    }

    page.dataset.motionReady = "true";

    // Stagger: assign --motion-index to each reveal target within its parent group
    const groups = new Map<Element, number>();
    revealTargets.forEach((el) => {
      const parent = el.parentElement ?? page;
      const idx = (groups.get(parent) ?? 0);
      el.style.setProperty("--motion-index", String(idx));
      groups.set(parent, idx + 1);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("motion-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -5% 0px", threshold: 0.07 },
    );

    revealTargets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [variant]);

  // Active-state ripple: add .motion-active on pointerdown, remove on pointerup/leave
  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;

    function handleDown(e: PointerEvent) {
      const target = (e.target as Element).closest(
        ".button, .nav-cta, .principle-card, .stat-card, .learning-card",
      ) as HTMLElement | null;
      if (!target) return;
      target.classList.add("motion-active");
      target.style.setProperty("--ripple-x", `${e.offsetX}px`);
      target.style.setProperty("--ripple-y", `${e.offsetY}px`);
    }

    function handleUp(e: PointerEvent) {
      const target = (e.target as Element).closest(
        ".button, .nav-cta, .principle-card, .stat-card, .learning-card",
      ) as HTMLElement | null;
      if (target) target.classList.remove("motion-active");
    }

    page.addEventListener("pointerdown", handleDown);
    page.addEventListener("pointerup", handleUp);
    page.addEventListener("pointerleave", handleUp, { capture: true });
    return () => {
      page.removeEventListener("pointerdown", handleDown);
      page.removeEventListener("pointerup", handleUp);
      page.removeEventListener("pointerleave", handleUp, { capture: true });
    };
  }, []);

  return (
    <div
      className={`page-motion page-motion--${variant}`}
      data-motion-page={variant}
      ref={pageRef}
    >
      {children}
    </div>
  );
}
