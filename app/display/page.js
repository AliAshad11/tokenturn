"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { LogoMark } from "@/components/Logo";

function DisplayBoard() {
  const params = useSearchParams();
  const clinicId = params.get("clinic") || "demo-clinic";
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    const load = () => fetch(`/api/display?clinic=${encodeURIComponent(clinicId)}`)
      .then(async (r) => { const d = await r.json(); if (!r.ok) throw new Error(d.error || "Display unavailable"); return d; })
      .then((d) => { if (alive) { setData(d); setError(""); } })
      .catch((e) => { if (alive) setError(e.message); });
    load();
    const t = setInterval(load, 5000);
    return () => { alive = false; clearInterval(t); };
  }, [clinicId]);

  if (error) return <div className="wrap section"><div className="empty"><h1>Display unavailable</h1><p>{error}</p></div></div>;
  if (!data) return <div className="wrap section"><h1 className="sr-only">Waiting-room display</h1><div className="skeleton" style={{ height: 320 }} /><p className="hint">Loading waiting-room display…</p></div>;
  return (
    <div className="wrap">
      <section className="display-shell" aria-live="polite">
        <h1 className="sr-only">{data.clinic.name} waiting-room display</h1>
        <p className="eyebrow display-brand" style={{ color: "#f5b942" }}><LogoMark size={34} idSuffix="display" decorative /> {data.clinic.name} · Waiting room</p>
        <p style={{ fontSize: "1.3rem", margin: "8px 0 0" }}>Now serving</p>
        {data.nowServing ? (<>
          <div className="display-now" key={data.nowServing.token}>{data.nowServing.token}</div>
          <p style={{ fontSize: "1.25rem" }}>Patient {data.nowServing.initial}. — please proceed to the doctor's room.</p>
        </>) : (<>
          <div className="display-now" style={{ fontSize: "clamp(2.4rem,8vw,4.5rem)" }}>Please wait</div>
          <p style={{ fontSize: "1.25rem" }}>The next token will appear here shortly.</p>
        </>)}
        <h2 style={{ color: "#fff", marginTop: 34 }}>Next up</h2>
        {data.nextUp.length ? (
          <div className="display-next">
            {data.nextUp.map((p) => (
              <div className="display-chip" key={p.token}>{p.token}<small>{p.initial}. · ~{p.waitMinutes} min{p.priority === "urgent" ? " · urgent" : ""}</small></div>
            ))}
          </div>
        ) : <p>No patients waiting right now.</p>}
        <p className="hint" style={{ color: "#bfe3da", marginTop: 28 }}>{data.waitingCount} waiting · updates automatically · full names are never shown here</p>
      </section>
    </div>
  );
}
export default function DisplayPage() {
  return <Suspense fallback={<div className="wrap section"><div className="skeleton" style={{ height: 320 }} /></div>}><DisplayBoard /></Suspense>;
}
