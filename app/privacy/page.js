import Link from "next/link";
export const metadata={title:"Privacy",description:"How TokenTurn handles clinic and patient data: privacy-safe display, hashed passwords, no selling data.",alternates:{canonical:"/privacy"}};
export default function Privacy(){
 return(<div className="wrap section" style={{maxWidth:820}}>
  <p className="eyebrow">Privacy</p>
  <h1>Your patients' privacy comes first.</h1>
  <p className="lead">TokenTurn is built for small clinics, and the rules below are enforced in the product, not just promised here.</p>
  <h2>What we store</h2>
  <p>Clinic details, team accounts (name, email, role), queue entries (patient name, optional phone, reason for visit, visit type, token, timestamps, visit notes) and contact-form messages. Passwords are stored only as salted scrypt hashes — never in plain text.</p>
  <h2>What the public sees</h2>
  <p>The waiting-room display shows token numbers and first initials only. Full names, phone numbers and reasons for visit are never shown publicly and require a staff login.</p>
  <h2>Access control</h2>
  <p>Admins, receptionists and doctors see only what their role allows, enforced on the server. Sessions use signed, HttpOnly cookies.</p>
  <h2>Demo data</h2>
  <p>The seeded demo clinic contains invented sample patients so you can explore safely. Never enter real patient data into the demo accounts.</p>
  <h2>Your data, your control</h2>
  <p>Clinic admins can edit or delete queue entries and team members at any time. We do not sell data, run advertising trackers, or share clinic data with third parties. Hosting runs on Vercel; production data is stored in Vercel Blob (see the database guide in the repository).</p>
  <h2>Questions</h2>
  <p>Ask us anything via the <Link href="/contact">contact page</Link>.</p>
 </div>);
}
