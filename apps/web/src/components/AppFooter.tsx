import Link from "next/link";

export default function AppFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <p>Infotris</p>
        <p>Learn � Build � Grow</p>
        <nav className="footer-nav">
          <Link className="footer-nav-link" href="/about/" prefetch={false}>
            About
          </Link>
          <Link className="footer-nav-link" href="/careers/" prefetch={false}>
            Careers
          </Link>
        </nav>
      </div>
    </footer>
  );
}