import type { Metadata } from "next";
import AppFooter from "@/components/AppFooter";
import AppHeader from "@/components/AppHeader";
import FaviconSwitcher from "@/components/FaviconSwitcher";
import RouteTransition from "@/components/RouteTransition";
import ScrollClass from "@/components/ScrollClass";
import ThemeProvider from "@/components/ThemeProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Infotris | Learn · Build · Grow",
  description:
    "A clearer, more practical way for university students to learn engineering and technology.",
};

/**
 * Inline script: runs before React hydrates, sets data-theme on <html>
 * from localStorage so there is never a flash of the wrong theme.
 */
const themeScript = `
(function(){
  try {
    var s = localStorage.getItem('infotris-theme');
    var p = (s === 'light' || s === 'dark' || s === 'system') ? s : 'system';
    var dark = p === 'dark' || (p === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  } catch(e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark">
      <head>
        {/* Flash-prevention: sets data-theme before first paint */}
        {/* eslint-disable-next-line react/no-danger */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />

        {/*
         * Static favicon declarations for the initial load before JS runs.
         * FaviconSwitcher (client component) will update these live on
         * every theme change. The media queries handle the system preference
         * case before the ThemeProvider has initialised.
         *
         * Note: browsers cache favicons independently. The JS switcher adds
         * a cache-bust query string (?v=light / ?v=dark) to force a reload.
         * Most browsers (Chrome, Safari, Edge) respect the href swap
         * immediately. Firefox may require a tab close/reopen to reflect
         * the change — this is a known browser limitation.
         */}
        <link
          rel="icon"
          type="image/svg+xml"
          href="/infotris-logo.svg"
          media="(prefers-color-scheme: dark)"
        />
        <link
          rel="icon"
          type="image/svg+xml"
          href="/infotris-favicon-light.svg"
          media="(prefers-color-scheme: light)"
        />
        {/* Fallback for browsers that don't support media on <link rel="icon"> */}
        <link rel="icon" type="image/svg+xml" href="/infotris-logo.svg" />
      </head>
      <body>
        <ThemeProvider>
          <AppHeader />
          <ScrollClass />
          <FaviconSwitcher />
          <main>
            <RouteTransition>{children}</RouteTransition>
          </main>
          <AppFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
