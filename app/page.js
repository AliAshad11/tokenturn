import Link from "next/link";
import Icon from "@/components/Icons";
export const metadata={title:"TokenTurn — Smart Patient Queue for Small Clinics",alternates:{canonical:"/"}};
const features=[
 ["ticket","Tokens without shouting","Every walk-in gets a clear token like A-014. Patients watch the board instead of crowding the desk."],
 ["clock","Honest wait predictions","TokenTurn learns your real consultation times by visit type and tells each patient roughly how long they will wait."],
 ["alert","Smart triage suggestions","Red-flag words like chest pain or breathing trouble suggest urgent priority instantly — staff always make the final call."],
 ["monitor","Waiting-room display","A big, private display shows now-serving and next tokens. No full names on screen, auto-refreshing."],
 ["stethoscope","Doctor view","Current patient, visit notes and today's history in one calm screen."],
 ["moon","End-of-day summary","Patients seen, average wait, peak hour and no-shows written as a readable summary."],
];
export default function Home(){
 return(<div className="wrap">
  <section className="hero">
   <div>
    <p className="eyebrow">For small clinics, big calm</p>
    <h1>The patient queue, finally under control.</h1>
    <p className="lead">TokenTurn turns a crowded reception desk into a fair, visible queue — token numbers, a live waiting-room board, smart wait predictions and triage suggestions, built for small clinics that cannot afford chaos.</p>
    <div className="hero-cta">
      <Link className="btn btn-amber" href="/signup">Create your clinic free</Link>
      <Link className="btn btn-ghost" href="/display">See the waiting-room display</Link>
    </div>
    <p className="hint">Free and open source. Try the demo accounts on the login page — no card, no setup.</p>
   </div>
   <div className="queue-preview" aria-label="Example queue board">
     <p className="eyebrow" style={{color:"#f5b942"}}>Now serving</p>
     <div className="now">A-003</div>
     <p>Please proceed to the doctor's room.</p>
     <div className="queue-row"><span><strong>A-004</strong> · U.</span><span className="badge badge-urgent">Urgent</span><span>~12 min</span></div>
     <div className="queue-row"><span><strong>A-005</strong> · H.</span><span>Lab review</span><span>~22 min</span></div>
     <div className="queue-row"><span><strong>A-006</strong> · I.</span><span>Dental</span><span>~27 min</span></div>
   </div>
  </section>
  <section className="section">
    <p className="eyebrow">Why clinics love it</p>
    <h2>Everything a busy reception needs</h2>
    <div className="grid-3">
      {features.map(([icon,title,text])=>(<article className="card feature-card" key={title}><div className="feature-icon"><Icon name={icon} size={26} /></div><h3>{title}</h3><p>{text}</p></article>))}
    </div>
  </section>
  <section className="section">
    <p className="eyebrow">How it works</p>
    <h2>Running in three steps</h2>
    <div className="steps">
      <article className="card"><div className="step-num">1</div><h3>Create your clinic</h3><p>Sign up in a minute. You become the admin and can add receptionists and doctors with their own logins.</p></article>
      <article className="card"><div className="step-num">2</div><h3>Add walk-in patients</h3><p>Name, reason, visit type — TokenTurn issues the token, suggests priority and predicts the wait.</p></article>
      <article className="card"><div className="step-num">3</div><h3>Call, consult, complete</h3><p>Call the next patient, the display updates itself, the doctor adds notes and completes the visit.</p></article>
    </div>
    <p style={{marginTop:28}}><Link className="btn" href="/features">Explore all features</Link></p>
  </section>
 </div>);
}
