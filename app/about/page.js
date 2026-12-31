import Link from "next/link";
export const metadata={title:"About",description:"Why TokenTurn exists: fair, calm patient queues for small clinics.",alternates:{canonical:"/about"}};
export default function About(){
 return(<div className="wrap section">
  <p className="eyebrow">About TokenTurn</p>
  <h1>Small clinics deserve calm mornings.</h1>
  <p className="lead">In many neighbourhood clinics, the queue lives in a notebook and in the receptionist's memory. Patients ask "how long more?" again and again, urgent cases wait behind routine ones, and nobody can see who is next.</p>
  <div className="grid-2" style={{marginTop:28}}>
    <article className="card"><h2>Our belief</h2><p>A visible, fair queue changes the whole room. When patients can see their token and an honest wait estimate, anxiety drops and staff can focus on care instead of crowd control.</p></article>
    <article className="card"><h2>How we build</h2><p>TokenTurn is open source under the MIT license. Its smart features use transparent local logic — wait prediction from real consultation times and keyword triage with explanations — never black-box claims, and staff always decide.</p></article>
    <article className="card"><h2>Privacy first</h2><p>The public display shows only token numbers and first initials. Passwords are hashed, sessions are signed, and roles are enforced on the server.</p></article>
    <article className="card"><h2>Who made it</h2><p>TokenTurn is built by <a href="https://github.com/AliAshad11">Ali Ashhad</a>, a full-stack developer publishing one original, useful open-source project every day.</p></article>
  </div>
  <p style={{marginTop:30}}><Link className="btn" href="/contact">Talk to us</Link></p>
 </div>);
}
