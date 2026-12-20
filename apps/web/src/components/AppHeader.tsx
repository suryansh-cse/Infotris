import Link from "next/link";

export default function AppHeader() {
  return (
    <header className="site-header">
      <Link aria-label="Infotris home" className="brand" href="/" prefetch={false}>
        <span aria-hidden="true" className="brand-mark">
          i
        </span>
        <span>Infotris</span>
      </Link>
      <nav aria-label="Main navigation" className="site-nav">
        <Link href="/auth/signin/" prefetch={false}>Sign in</Link>
        <Link className="nav-cta" href="/auth/signup/" prefetch={false}>
          Get started
        </Link>
      </nav>
    </header>
  );
}
