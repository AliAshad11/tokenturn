import Link from "next/link";
export const metadata={title:"Features",description:"TokenTurn features: tokens, wait prediction, triage suggestions, waiting-room display, roles and summaries.",alternates:{canonical:"/features"}};
const groups=[
 ["Reception desk",["Add walk-in patients in seconds with token numbers","Search and filter the queue by name, token, status or priority","Edit, delete, mark no-show — full control of every entry","Urgent patients move ahead fairly, automatically"]],
 ["Smart assistance",["Wait-time prediction from your clinic's real consultation durations","Triage suggestions from red-flag keywords, always overridable","End-of-day summary: seen, average wait, peak hour, no-shows","Transparent logic — every suggestion explains itself"]],
 ["Doctor & team",["Doctor view with current patient and visit notes","Roles for admin, receptionist and doctor with server-side protection","Admin user management and clinic settings","Contact-message inbox for admins"]],
 ["Patients",["Big waiting-room display with now-serving and next tokens","Privacy first: token and first initial only, never full names","Auto-refreshing board, no app or login needed for patients","Fair order everyone can see"]],
];
export default function Features(){
 return(<div className="wrap section">
  <p className="eyebrow">Features</p>
  <h1>Built for the morning rush.</h1>
  <p className="lead">Every feature exists because a real reception desk needed it at 9 a.m. on a Monday.</p>
  <div className="grid-2" style={{marginTop:30}}>
   {groups.map(([title,items])=>(<article className="card" key={title}><h2>{title}</h2><ul>{items.map(i=><li key={i} style={{marginBottom:9}}>{i}</li>)}</ul></article>))}
  </div>
  <p style={{marginTop:32}}><Link className="btn btn-amber" href="/signup">Start free today</Link></p>
 </div>);
}
