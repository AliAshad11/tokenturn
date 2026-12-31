"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
const PLANS=[
 {id:"free",name:"Free",price:"$0",features:["1 clinic, up to 3 team members","Token queue + waiting-room display","Wait prediction & triage suggestions","End-of-day summary"]},
 {id:"pro",name:"Pro",price:"$9/mo",features:["Unlimited team members","Analytics: peak hours, no-show rate, per-doctor stats","Notification centre","Priority support"]},
 {id:"clinic-plus",name:"Clinic Plus",price:"$19/mo",features:["Everything in Pro","Multiple branches (roadmap)","Custom display branding (roadmap)","Advanced reports (roadmap)"]},
];
export default function Pricing(){
 const [me,setMe]=useState(null); const [clinic,setClinic]=useState(null); const [toast,setToast]=useState(null); const [busy,setBusy]=useState("");
 useEffect(()=>{fetch("/api/auth/me").then(r=>r.json()).then(d=>{setMe(d.user);setClinic(d.clinic);}).catch(()=>{});},[]);
 async function assign(plan){
   setBusy(plan);
   try{
     const res=await fetch("/api/billing/plan",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({plan})});
     const data=await res.json();
     if(!res.ok) setToast({text:data.error||"Could not update plan.",ok:false});
     else{ setClinic(data.clinic); setToast({text:data.message,ok:true}); }
   }catch{ setToast({text:"Network error. Please try again.",ok:false}); }
   setBusy("");
 }
 return(<div className="wrap section">
  <p className="eyebrow">Pricing</p>
  <h1>Simple plans for growing clinics.</h1>
  <p className="lead"><strong>Online payment setup is pending.</strong> To subscribe, contact us through the form and we will arrange payment directly to our bank account and activate your plan. This app never charges a card.</p>
  {clinic&&<p className="triage" role="status">Your clinic ({clinic.name}) is currently on the <strong>{clinic.plan||"free"}</strong> plan.</p>}
  <div className="grid-3" style={{marginTop:28}}>
   {PLANS.map(p=>(<article className="card" key={p.id}>
     <h2 style={{marginTop:0}}>{p.name}</h2>
     <p style={{fontSize:"2rem",fontWeight:900,margin:"6px 0"}}>{p.price}</p>
     <ul>{p.features.map(f=><li key={f} style={{marginBottom:8}}>{f}</li>)}</ul>
     {clinic?.plan===p.id
       ? <button className="btn btn-ghost" disabled>Current plan</button>
       : <Link className="btn btn-amber" href={`/contact`}>Contact us to subscribe</Link>}
     {me?.role==="admin"&&clinic?.plan!==p.id&&(
       <p style={{marginTop:12}}><button className="btn btn-ghost btn-small" disabled={busy===p.id} onClick={()=>assign(p.id)}>{busy===p.id?"Assigning…":"Admin: assign this plan manually"}</button></p>
     )}
   </article>))}
  </div>
  <p className="hint" style={{marginTop:22}}>Plan assignment by an admin records the plan in the database (for example after a bank transfer is confirmed). A real payment gateway will be connected once the merchant account is ready — see the payments guide in the repository.</p>
  {toast&&<div className={`toast ${toast.ok?"toast-ok":"toast-err"}`} role="status" aria-live="polite">{toast.text}</div>}
 </div>);
}
