"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Logo from "./Logo";
import Icon from "./Icons";
import { useAuth } from "./AuthProvider";

const NAV = [
  ["/how-it-works", "How it works"],
  ["/features", "Features"],
  ["/pricing", "Pricing"],
  ["/faq", "FAQ"],
  ["/blog", "Blog"],
  ["/contact", "Contact"],
];

export default function Header() {
  const { user, setUser } = useAuth();
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Kiosk mode: the waiting-room display has no marketing chrome.
  if (pathname === "/display") return null;

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  const current = (href) => (pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined);

  return (
    <header className="site-header">
     <div className="header-inner">
      <Link href="/" className="brand" aria-label="TokenTurn home">
        <Logo size={42} tagline idSuffix="header" />
      </Link>
      <button
        type="button"
        className="nav-toggle"
        aria-expanded={open}
        aria-controls="site-nav"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name={open ? "close" : "menu"} size={26} />
      </button>
      <nav id="site-nav" aria-label="Main" className={open ? "nav-open" : ""}>
        {NAV.map(([href, label]) => (
          <Link key={href} href={href} aria-current={current(href)}>{label}</Link>
        ))}
        {user === undefined ? (
          <span className="nav-auth-placeholder" aria-hidden="true" />
        ) : user ? (
          <>
            <Link href="/dashboard" aria-current={current("/dashboard")}>Dashboard</Link>
            <Link href="/settings" aria-current={current("/settings")}>Settings</Link>
            <button className="btn btn-ghost btn-small" onClick={logout}>
              Log out ({user.name.split(" ")[0]})
            </button>
          </>
        ) : (
          <>
            <Link href="/login" aria-current={current("/login")}>Log in</Link>
            <Link href="/signup" className="btn btn-amber btn-small">Start free</Link>
          </>
        )}
      </nav>
     </div>
    </header>
  );
}
