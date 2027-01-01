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
          <p>A simple token queue for small clinics: reception adds walk-in patients, each gets a token number, and the waiting-room screen shows whose turn it is.</p>
        </div>
        <nav aria-label="Product">
          <h2>Product</h2>
          <Link href="/how-it-works">How it works</Link>
          <Link href="/features">Features</Link>
          <Link href="/pricing">Pricing</Link>
          <Link href="/faq">FAQ</Link>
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
        <nav aria-label="Company">
          <h2>Company</h2>
          <Link href="/about">About</Link>
          <Link href="/blog">Blog</Link>
          <Link href="/contact">Contact</Link>
          <a href="https://github.com/AliAshad11/tokenturn">GitHub</a>
        </nav>
        <nav aria-label="Legal">
          <h2>Legal</h2>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms of Service</Link>
          <Link href="/refund-policy">Refund Policy</Link>
        </nav>
      </div>
      <div className="footer-base">
        <span>{`© ${new Date().getFullYear()} TokenTurn · MIT License`}</span>
        <span>Built by <a href="https://github.com/AliAshad11">Ali Ashhad</a></span>
      </div>
    </footer>
  );
}
