"use client";

import { useEffect, useRef, type ReactNode } from "react";

export type MotionVariant =
  | "home"
  | "dashboard"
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
    if (!page) {
      return;
    }

    const revealTargets = page.querySelectorAll<HTMLElement>(
      "[data-motion-reveal]",
    );
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion || !("IntersectionObserver" in window)) {
      revealTargets.forEach((target) =>
        target.classList.add("motion-visible"),
      );
      return;
    }

    page.dataset.motionReady = "true";
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("motion-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 },
    );

    revealTargets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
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
