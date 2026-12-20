import type { Metadata } from "next";
import AppFooter from "@/components/AppFooter";
import AppHeader from "@/components/AppHeader";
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
 * Inline script that runs before React hydrates.
 * Reads localStorage and sets data-theme on <html> so there is
 * never a flash of the wrong theme on first paint.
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
      </head>
      <body>
        <ThemeProvider>
          <AppHeader />
          <ScrollClass />
          <main>
            <RouteTransition>{children}</RouteTransition>
          </main>
          <AppFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
