"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogoMark } from "./Logo";
export default function AuthForm({mode}){
 const signup=mode==="signup"; const router=useRouter();
 const [form,setForm]=useState({clinicName:"",name:"",email:"",password:""});
 const [errors,setErrors]=useState({}); const [status,setStatus]=useState(""); const [busy,setBusy]=useState(false);
 const set=(k,v)=>setForm(f=>({...f,[k]:v}));
 async function submit(e){
   e.preventDefault(); setBusy(true); setStatus(""); setErrors({});
   try{
     const res=await fetch(`/api/auth/${signup?"signup":"login"}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});
     const data=await res.json();
     if(!res.ok){ setErrors(data.errors||{}); setStatus(data.error||"Something went wrong."); setBusy(false); return; }
     router.push("/dashboard"); router.refresh();
   }catch{ setStatus("Network error. Please try again."); setBusy(false); }
 }
 return(<div className="auth-shell">
   <LogoMark size={56} className="auth-logo" idSuffix="auth" />
   <p className="eyebrow">{signup?"Create your clinic":"Welcome back"}</p>
   <h1>{signup?"Start your clinic queue.":"Log in to TokenTurn."}</h1>
   <form className="card" onSubmit={submit} noValidate>
     {signup&&<div className="field"><label htmlFor="clinicName">Clinic name</label><input id="clinicName" value={form.clinicName} onChange={e=>set("clinicName",e.target.value)} placeholder="Noor Family Clinic" aria-invalid={errors.clinicName?true:undefined} aria-describedby={errors.clinicName?"clinicName-error":undefined}/>{errors.clinicName&&<p className="field-error" id="clinicName-error">{errors.clinicName}</p>}</div>}
     {signup&&<div className="field"><label htmlFor="name">Your name</label><input id="name" value={form.name} onChange={e=>set("name",e.target.value)} autoComplete="name" aria-invalid={errors.name?true:undefined} aria-describedby={errors.name?"name-error":undefined}/>{errors.name&&<p className="field-error" id="name-error">{errors.name}</p>}</div>}
     <div className="field"><label htmlFor="email">Email</label><input id="email" type="email" value={form.email} onChange={e=>set("email",e.target.value)} autoComplete="email" aria-invalid={errors.email?true:undefined} aria-describedby={errors.email?"email-error":undefined}/>{errors.email&&<p className="field-error" id="email-error">{errors.email}</p>}</div>
     <div className="field"><label htmlFor="password">Password</label><input id="password" type="password" value={form.password} onChange={e=>set("password",e.target.value)} autoComplete={signup?"new-password":"current-password"} aria-invalid={errors.password?true:undefined} aria-describedby={[signup?"password-hint":null,errors.password?"password-error":null].filter(Boolean).join(" ")||undefined}/>{signup&&<p className="hint" id="password-hint">At least 8 characters.</p>}{errors.password&&<p className="field-error" id="password-error">{errors.password}</p>}</div>
     <button className="btn btn-amber" style={{width:"100%"}} disabled={busy}>{busy?<span className="spinner" aria-label="Please wait"/>:(signup?"Create clinic":"Log in")}</button>
     {status&&<p className="field-error" role="alert">{status}</p>}
     <p className="hint" style={{marginTop:16}}>{signup?<>Already have an account? <Link href="/login">Log in</Link></>:<>New to TokenTurn? <Link href="/signup">Create your clinic</Link> · <Link href="/forgot-password">Forgot password?</Link></>}</p>
   </form>
   {!signup&&<div className="demo-box"><strong>Try the demo clinic</strong><br/>Admin: admin@tokenturn.demo<br/>Receptionist: reception@tokenturn.demo<br/>Doctor: doctor@tokenturn.demo<br/>Password for all demo accounts: <code>Demo1234!</code></div>}
 </div>);
}
