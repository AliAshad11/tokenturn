"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import { useAuth } from "./AuthProvider";

export default function Footer() {
  const { user } = useAuth();
  const pathname = usePathname();
  // Kiosk mode: no marketing footer on the waiting-room display.
  if (pathname === "/display") return null;
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <p className="footer-brand"><Logo size={44} idSuffix="footer" /></p>
          <p>A calm, smart patient queue for small clinics — token numbers, a live waiting-room display, and honest wait-time predictions.</p>
        </div>
        <nav aria-label="Product">
          <h2>Product</h2>
          <Link href="/features">Features</Link>
          <Link href="/display">Waiting-room display</Link>
          {user === undefined ? (
            <span className="nav-auth-placeholder" aria-hidden="true" />
          ) : user ? (
            <>
              <Link href="/dashboard">Dashboard</Link>
              <Link href="/settings">Settings</Link>
            </>
          ) : (
            <>
              <Link href="/signup">Create your clinic</Link>
              <Link href="/login">Log in</Link>
            </>
          )}
        </nav>
        <nav aria-label="Open source">
          <h2>Open source</h2>
          <a href="https://github.com/AliAshad11/tokenturn">GitHub repository</a>
          <a href="https://github.com/AliAshad11/tokenturn/blob/main/CONTRIBUTING.md">Contributing guide</a>
          <a href="https://github.com/AliAshad11/tokenturn/issues">Issues</a>
          <Link href="/blog">Guides</Link>
          <Link href="/pricing">Pricing</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/contact">Contact</Link>
        </nav>
      </div>
      <div className="footer-base">
        <span>© {new Date().getFullYear()} TokenTurn · MIT License</span>
        <span>Built by <a href="https://github.com/AliAshad11">Ali Ashhad</a></span>
      </div>
    </footer>
  );
}
