import Image from "next/image";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

export default function AppHeader() {
  return (
    <header className="site-header">
      <Link aria-label="Infotris home" className="brand" href="/" prefetch={false}>
        <Image
          alt=""
          className="brand-mark"
          height={40}
          src="/infotris-logo.svg"
          unoptimized
          width={40}
        />
        <span>Infotris</span>
      </Link>
      <nav aria-label="Main navigation" className="site-nav">
        <ThemeToggle />
        <Link className="nav-link" href="/auth/signin/" prefetch={false}>Sign in</Link>
        <Link className="nav-cta" href="/auth/signup/" prefetch={false}>
          Get started
        </Link>
      </nav>
    </header>
  );
}
