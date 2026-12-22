"use client";

import Image from "next/image";
import { useTheme } from "@/components/ThemeProvider";

/**
 * Theme-aware brand mark.
 *
 * Renders both images at all times; the inactive one is hidden with
 * aria-hidden + CSS visibility so there is zero layout shift and no
 * flash on the first client render (ThemeProvider already has the
 * correct resolved value from localStorage before this paints).
 *
 * Props mirror next/image for the wrapper use-case:
 *   size   — pixel side length (square, default 40)
 *   className — applied to the outer <span> wrapper
 */
export default function BrandLogo({
  size = 40,
  className,
}: {
  size?: number;
  className?: string;
}) {
  const { preference } = useTheme();
  const isDark = preference === "dark";

  return (
    <span
      className={`brand-logo-wrap${className ? ` ${className}` : ""}`}
      style={{ width: size, height: size, display: "inline-block", flexShrink: 0, position: "relative" }}
    >
      {/* Dark logo */}
      <Image
        alt="Infotris"
        aria-hidden={!isDark}
        className="brand-mark brand-mark--dark"
        height={size}
        priority
        src="/Infotris/infotris-logo.svg"
        style={{ opacity: isDark ? 1 : 0, position: "absolute", transition: "opacity 220ms ease" }}
        unoptimized
        width={size}
      />
      {/* Light logo */}
      <Image
        alt={isDark ? "" : "Infotris"}
        aria-hidden={isDark}
        className="brand-mark brand-mark--light"
        height={size}
        priority
        src="/Infotris/infotris-logo-light.svg"
        style={{ opacity: isDark ? 0 : 1, position: "absolute", transition: "opacity 220ms ease" }}
        unoptimized
        width={size}
      />
    </span>
  );
}
