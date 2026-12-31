"use client";
import { useState } from "react";
export default function Contact(){
 const [form,setForm]=useState({name:"",email:"",subject:"",message:""});
 const [errors,setErrors]=useState({}); const [status,setStatus]=useState(""); const [busy,setBusy]=useState(false);
 const set=(k,v)=>setForm(f=>({...f,[k]:v}));
 async function submit(e){
   e.preventDefault(); setBusy(true); setStatus(""); setErrors({});
   try{
     const res=await fetch("/api/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});
     const data=await res.json();
     if(!res.ok){ setErrors(data.errors||{}); setStatus(data.error||"Something went wrong."); }
     else{ setStatus("Thank you — your message was received. We read every message."); setForm({name:"",email:"",subject:"",message:""}); }
   }catch{ setStatus("Network error. Please try again."); }
   setBusy(false);
 }
 return(<div className="wrap section">
  <p className="eyebrow">Contact</p>
  <h1>We would love to hear from your clinic.</h1>
  <p className="lead">Questions, feature ideas, or a queue problem we should solve next — send a message and it lands in the admin inbox.</p>
  <form className="card" style={{maxWidth:640,marginTop:28}} onSubmit={submit} noValidate>
    <div className="grid-2">
      <div className="field"><label htmlFor="name">Your name</label><input id="name" value={form.name} onChange={e=>set("name",e.target.value)} autoComplete="name"/>{errors.name&&<p className="field-error">{errors.name}</p>}</div>
      <div className="field"><label htmlFor="email">Email</label><input id="email" type="email" value={form.email} onChange={e=>set("email",e.target.value)} autoComplete="email"/>{errors.email&&<p className="field-error">{errors.email}</p>}</div>
    </div>
    <div className="field"><label htmlFor="subject">Subject</label><input id="subject" value={form.subject} onChange={e=>set("subject",e.target.value)}/>{errors.subject&&<p className="field-error">{errors.subject}</p>}</div>
    <div className="field"><label htmlFor="message">Message</label><textarea id="message" value={form.message} onChange={e=>set("message",e.target.value)}/>{errors.message&&<p className="field-error">{errors.message}</p>}</div>
    <button className="btn btn-amber" disabled={busy}>{busy?<span className="spinner" aria-label="Sending"/>:"Send message"}</button>
    {status&&<p role="status" style={{fontWeight:700,marginTop:16}}>{status}</p>}
  </form>
 </div>);
}
