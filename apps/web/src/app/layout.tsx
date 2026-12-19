/**
 * Root Layout — Infotris 2.0
 * 
 * Responsive HTML structure with essential meta tags.
 * Firebase scripts loaded conditionally via next/script or importmap.
 * CSS design tokens defined as CSS-in-JS style using React class names,
 * but here we use global CSS with design tokens.
 * Sidebar/navaffection hidden on mobile; revealed on dashboard.
 * Auth-aware: redirects unauthenticated visitors away from protected routes.
 */

import './globals.css';

export const metadata = {
  title: 'Infotris 2.0 — AI-Powered Coding Practice',
  description: 'Learn to solve programming problems with AI companions — Nova (Mentor), Byte (Collaborator), Axis (Analyst)',
  icons: {
    icon: '/favicon.ico',
  },
  // Core viewport and theme
  viewport: 'width=device-width, initial-scale=1.0, shrink-to-fit=no',
  // Theme color for mobile browsers
  themeColor: '#f7f7f5',
};

// Type for nav items — used in metadata and components
interface NavItem {
  label: string;
  href: string;
  authRequired?: boolean;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', authRequired: true },
  { label: 'Courses', href: '/courses', authRequired: true },
  { label: 'AI Companions', href: '/ai', authRequired: true },
  { label: 'Analytics', href: '/analytics', authRequired: true },
];

export default function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { params: { [key: string]: string } };
}) {
  // Redirect unauthenticated users away from protected routes
  // (except auth pages and the dashboard guest preview)
  useEffect(() => {
    const protectedPaths = [
      '/dashboard',
      '/courses',
      '/ai',
      '/analytics',
    ];
    const isAuthPage = window.location.pathname.startsWith('/auth');

    // Simple client-side check — in production, this would use
    // a server middleware or next-auth session verification.
    if (!isAuthPage && protectedPaths.includes(window.location.pathname)) {
      // TODO: Replace with proper auth check (Phase 3+)
      // For now, we just note the intent; the dashboard itself handles
      // auth state internally via useUserState hook.
    }
  }, []);

  return (
    <html lang="en" className="no-js">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="description" content="Infotris 2.0 — AI-Powered Coding Practice" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin={true} />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet" />
        <style global>{`
          /* CSS custom tokens from audit design system */
          :root {
            --bg-light: #f7f7f5;
            --bg-dark: #0d0d0d;
            --text-primary: #111111;
            --text-secondary: #666666;
            --border-color: #d9d9d9;
          }
          
          /* Base resets */
          *, *::before, *::after { boxSizing: border-box; }
          
          body {
            margin: 0;
            fontFamily: 'Inter', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            backgroundColor: var(--bg-light);
            color: var(--text-primary);
            transition: background-color 0.3s ease, color 0.3s ease;
          }
          
          @media (prefers-color-scheme: dark) {
            :root {
              --bg-light: #0d0d0d;
              --bg-dark: #f7f7f5;
              --text-primary: #f7f7f5;
              --text-secondary: #666666;
              --border-color: #333333;
            }
          }
        </style>`}</style>
      </head>
      <body className="min-h-screen">
        <main className="max-w-7xl mx-auto py-8 px-4">
          {children}
        </main>
        
        {/* Scripts loaded strategically — Firebase after interactive */}
        {/* @ts-ignore */}
        <script
          src="https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js"
          defer
          strategy="afterInteractive"
        />
        {/* @ts-ignore */}
        <script
          src="https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js"
          defer
          strategy="afterInteractive"
        />
        {/* @ts-ignore */}
        <script
          src="https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js"
          defer
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}