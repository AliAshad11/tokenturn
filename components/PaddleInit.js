"use client";
import { useEffect } from "react";

// Loads Paddle.js and initialises it with the client-side token so the
// hosted checkout overlay opens on this page (Paddle appends ?_ptxn=...
// to the default payment link after a transaction is created).
export default function PaddleInit() {
  useEffect(() => {
    const token = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN;
    if (!token) return;
    function init() {
      if (!window.Paddle) return;
      if (token.startsWith("test_")) window.Paddle.Environment.set("sandbox");
      window.Paddle.Initialize({ token });
    }
    if (window.Paddle) { init(); return; }
    const script = document.createElement("script");
    script.src = "https://cdn.paddle.com/paddle/v2/paddle.js";
    script.async = true;
    script.onload = init;
    document.head.appendChild(script);
  }, []);
  return null;
}
