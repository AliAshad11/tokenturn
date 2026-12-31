"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

export function Logo() {
  return (
    <span className="logo-mark" aria-hidden="true">
      <svg viewBox="0 0 40 40" width="38" height="38"><rect x="2" y="2" width="36" height="36" rx="11" fill="#0b3b36"/><path d="M11 13h18M20 13v14" stroke="#f5b942" strokeWidth="4" strokeLinecap="round"/><circle cx="20" cy="29" r="2.4" fill="#2dd4bf"/></svg>
    </span>
  );
}

export default function Header() {
  const [user, setUser] = useState(null);
  const router = useRouter(); const pathname = usePathname();
  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((d) => setUser(d.user)).catch(() => setUser(null));
  }, [pathname]);
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null); router.push("/"); router.refresh();
  }
  return (
    <header className="site-header">
      <Link href="/" className="brand"><Logo /><span>TokenTurn<small>Calm queues for busy clinics</small></span></Link>
      <nav aria-label="Main">
        <Link href="/features">Features</Link>
        <Link href="/display">Waiting room</Link>
        <Link href="/pricing">Pricing</Link>
        <Link href="/blog">Guides</Link>
        <Link href="/about">About</Link>
        <Link href="/contact">Contact</Link>
        {user ? (<>
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/settings">Settings</Link>
          <button className="btn btn-ghost" onClick={logout}>Log out ({user.name.split(" ")[0]})</button>
        </>) : (<>
          <Link href="/login">Log in</Link>
          <Link href="/signup" className="btn btn-amber">Start free</Link>
        </>)}
      </nav>
    </header>
  );
}
