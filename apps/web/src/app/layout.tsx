import type { Metadata } from "next";
import AppFooter from "@/components/AppFooter";
import AppHeader from "@/components/AppHeader";
import RouteTransition from "@/components/RouteTransition";
import ScrollClass from "@/components/ScrollClass";
import "./globals.css";

export const metadata: Metadata = {
  title: "Infotris | Learn · Build · Grow",
  description:
    "A clearer, more practical way for university students to learn engineering and technology.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AppHeader />
        <ScrollClass />
        <main>
          <RouteTransition>{children}</RouteTransition>
        </main>
        <AppFooter />
      </body>
    </html>
  );
}
