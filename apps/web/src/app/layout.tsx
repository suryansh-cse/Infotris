import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import AppChrome from "@/components/AppChrome";
import ThemeProvider from "@/components/ThemeProvider";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});
const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Infotris | Learn · Build · Grow",
  description:
    "Infotris is an ecosystem to learn, build, and grow with AI through hands-on learning, human-AI collaboration, and real-world skill development.",
};

/**
 * Inline script: runs before React hydrates, sets data-theme on <html>
 * from localStorage so there is never a flash of the wrong theme.
 */
const themeScript = `
(function(){
  try {
    var s = localStorage.getItem('infotris-theme');
    document.documentElement.setAttribute('data-theme', s === 'light' ? 'light' : 'dark');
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
          href="/Infotris/infotris-logo.svg"
          media="(prefers-color-scheme: dark)"
        />
        <link
          rel="icon"
          type="image/svg+xml"
          href="/Infotris/infotris-favicon-light.svg"
          media="(prefers-color-scheme: light)"
        />
        {/* Fallback for browsers that don't support media on <link rel="icon"> */}
        <link rel="icon" type="image/svg+xml" href="/Infotris/infotris-logo.svg" />
      </head>
      <body className={`${inter.variable} ${spaceGrotesk.variable} ${jetBrainsMono.variable}`}>
        <ThemeProvider>
          <AppChrome>{children}</AppChrome>
        </ThemeProvider>
      </body>
    </html>
  );
}
