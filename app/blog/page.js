import Link from "next/link";
export const metadata={title:"Clinic Queue Guides",description:"Practical guides for small clinics: token systems, reducing patient waiting time, and calmer reception desks.",alternates:{canonical:"/blog"},openGraph:{type:"article",url:"https://tokenturn.vercel.app/blog",siteName:"TokenTurn",title:"Clinic Queue Guides",description:"Practical guides for small clinics: token systems, reducing patient waiting time, and calmer reception desks.",images:[{url:"/og-image.svg",width:1200,height:630,alt:"TokenTurn waiting-room queue board"}]}};
const posts=[
 {slug:"clinic-token-system-for-small-clinics",title:"Clinic token system for small clinics: a practical setup guide",excerpt:"How a simple token system replaces the notebook queue, what to print, what to display, and how to handle urgent patients fairly.",mins:5},
 {slug:"reduce-patient-waiting-time-clinic",title:"Reduce patient waiting time at your clinic: 9 changes that actually work",excerpt:"Honest wait estimates, visit-type scheduling, triage at the door and peak-hour staffing — small changes, calmer mornings.",mins:6},
];
export default function Blog(){
 return(<div className="wrap section">
  <p className="eyebrow">Guides for clinic teams</p>
  <h1>Run a calmer clinic.</h1>
  <p className="lead">Short, practical guides written for receptionists, doctors and clinic owners — no jargon, no fluff. New here? Start with <Link href="/how-it-works">how TokenTurn works</Link>.</p>
  <div className="grid-2" style={{marginTop:30}}>
   {posts.map(p=>(<article className="card blog-card" key={p.slug}><span className="badge">{p.mins} min read</span><h2><Link href={`/blog/${p.slug}`}>{p.title}</Link></h2><p>{p.excerpt}</p><Link className="btn btn-ghost btn-small" href={`/blog/${p.slug}`}>Read guide</Link></article>))}
  </div>
 </div>);
}
