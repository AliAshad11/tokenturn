"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

// SPA navigation must land at the top of the new page, not mid-scroll
// under the sticky header. Hash links keep their anchor behaviour.
export default function ScrollToTop() {
  const pathname = usePathname();
  useEffect(() => {
    if (!window.location.hash) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}
