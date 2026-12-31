// Shared marketing copy/data for public pages. Display prices live here
// (spec: Free $0, Pro $9/mo, Clinic Plus $19/mo, USD via Paddle) so the
// pricing UI never depends on lib/plans.js field names.
export const PURPOSE =
  "TokenTurn gives small clinics a simple token queue: reception adds walk-in patients, each gets a token number, the doctor calls them in order, and the waiting-room screen shows whose turn it is — so nobody has to shout names or guess how long the wait is.";

export const PLANS_DISPLAY = [
  {
    id: "free", name: "Free", priceUSD: 0, tagline: "For a single small clinic getting started.",
    features: [
      "1 clinic, up to 3 team members",
      "Token queue for walk-in patients",
      "Waiting-room display screen",
      "Estimated wait times",
      "Urgent-priority suggestions (staff decide)",
      "End-of-day summary",
    ],
  },
  {
    id: "pro", name: "Pro", priceUSD: 9, tagline: "For busy clinics with a bigger team.", featured: true,
    features: [
      "Everything in Free",
      "Unlimited team members",
      "Analytics: peak hours, no-show rate, per-doctor stats",
      "Notification centre for urgent patients and long queues",
      "Priority support",
    ],
  },
  {
    id: "clinic-plus", name: "Clinic Plus", priceUSD: 19, tagline: "For the busiest clinics that need headroom.",
    features: [
      "Everything in Pro",
      "Highest queue capacity for busy clinics",
      "Priority support with setup help",
    ],
    comingSoon: ["Multiple branches", "Custom display branding", "Advanced reports"],
  },
];

export const planName = (id) => PLANS_DISPLAY.find((p) => p.id === id)?.name || id || "Free";

export const FAQS = [
  {
    q: "What exactly does TokenTurn do?",
    a: "It replaces the notebook queue. Reception adds each walk-in patient and TokenTurn gives them a token number like A-014. The doctor calls patients in order from their screen, and the waiting-room display shows whose turn it is and who is next — so nobody has to shout names or keep asking how long the wait is.",
  },
  {
    q: "Who is TokenTurn for?",
    a: "Small clinics that see walk-in patients: general practice, dental, physiotherapy, and similar neighbourhood clinics. If your queue currently lives in a notebook or in the receptionist's memory, TokenTurn is built for you. It is not a hospital system and does not replace your medical records.",
  },
  {
    q: "Do patients need an app or an account?",
    a: "No. Patients just watch the waiting-room screen for their token number. Only your clinic team (admin, receptionist, doctor) logs in.",
  },
  {
    q: "What hardware do I need for the waiting-room display?",
    a: "Any screen with a web browser: a TV with a browser, a tablet, a spare monitor with a small computer, or even a phone on a stand. Open the display page, make it full screen, and it refreshes itself. No special hardware and nothing to install.",
  },
  {
    q: "How are wait times estimated?",
    a: "TokenTurn looks at how long consultations of each visit type actually take in your clinic and uses that to estimate each patient's wait. It is an honest estimate, not a promise — urgent patients and longer consultations can change it, and the estimate updates as the queue moves.",
  },
  {
    q: "What happens with urgent patients?",
    a: "When reception types a reason for visit, TokenTurn flags red-flag words such as chest pain or breathing trouble and suggests urgent priority. It is only a suggestion: your staff always make the final call and can change any patient's priority.",
  },
  {
    q: "What are the staff roles?",
    a: "Three roles: admin (manages the clinic, team members and billing), receptionist (adds patients and runs the queue), and doctor (calls patients, adds visit notes, completes visits). Each person gets their own login, and roles are enforced on the server.",
  },
  {
    q: "Is patient information shown on the public screen?",
    a: "No. The waiting-room display shows token numbers and first initials only — never full names, phone numbers, or reasons for visit. Full details require a staff login.",
  },
  {
    q: "How much does it cost?",
    a: "The Free plan is $0. Pro is $9 per month and Clinic Plus is $19 per month (USD). Paid plans renew automatically each month until you cancel, and you can cancel anytime — see the pricing page and refund policy for details.",
  },
  {
    q: "How do payments work?",
    a: "Payments are processed by Paddle, our merchant of record. When you subscribe, you check out on Paddle's hosted checkout page, and Paddle handles the payment, receipts and taxes. TokenTurn never sees or stores your card details.",
  },
  {
    q: "Can I cancel or get a refund?",
    a: "Yes. You can cancel anytime from the billing portal; your plan stays active until the end of the paid month. If TokenTurn is not right for your clinic, we offer a 14-day goodwill refund on your first subscription payment — see the refund policy page.",
  },
  {
    q: "Can I try it before signing up?",
    a: "Yes. The login page lists demo accounts for a sample clinic (admin, receptionist and doctor), so you can run a pretend morning rush before creating your own clinic. Please do not enter real patient data in the demo.",
  },
];
