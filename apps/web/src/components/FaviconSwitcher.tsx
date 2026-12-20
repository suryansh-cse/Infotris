"use client";

import { useEffect } from "react";
import { useTheme } from "@/components/ThemeProvider";

/**
 * Dynamically updates <link rel="icon"> in <head> whenever the resolved
 * theme changes. This gives best-effort live favicon switching.
 *
 * Limitation: browsers cache favicons aggressively and independently of
 * the page. A cache-bust query string is appended to force a reload.
 * Some browsers (notably Firefox) may still show the cached icon until
 * the tab is closed and reopened, or the browser cache is cleared.
 * Chrome and Safari respond reliably to the href swap.
 *
 * Both SVG assets are served from /public so they work correctly with
 * the /Infotris GitHub Pages base path after next build + postbuild.
 */
export default function FaviconSwitcher() {
  const { resolved } = useTheme();

  useEffect(() => {
    const href =
      resolved === "light"
        ? "/infotris-favicon-light.svg"
        : "/infotris-logo.svg";

    // Cache-bust so the browser doesn't serve a stale icon
    const busted = `${href}?v=${resolved}`;

    // Update every <link rel="icon"> element
    const links = document.querySelectorAll<HTMLLinkElement>("link[rel~='icon']");
    links.forEach((el) => {
      el.href = busted;
    });

    // If none exist yet, create one
    if (links.length === 0) {
      const link = document.createElement("link");
      link.rel = "icon";
      link.type = "image/svg+xml";
      link.href = busted;
      document.head.appendChild(link);
    }
  }, [resolved]);

  return null;
}
