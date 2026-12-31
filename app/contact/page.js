import ContactForm from "@/components/ContactForm";

export const metadata = {
  title: "Contact",
  description: "Contact TokenTurn: questions about the small-clinic token queue, setup help, billing or refunds. Send a message and we reply by email.",
  alternates: { canonical: "/contact" },
  openGraph: {
    type: "website", url: "https://tokenturn.vercel.app/contact", siteName: "TokenTurn",
    title: "Contact TokenTurn",
    description: "Questions about the token queue, setup help, billing or refunds — send us a message.",
    images: [{ url: "/og-image.svg", width: 1200, height: 630, alt: "TokenTurn waiting-room queue board" }],
  },
};

export default function Contact() {
  return (
    <div className="wrap section">
      <p className="eyebrow">Contact</p>
      <h1>Talk to us about your clinic queue</h1>
      <p className="lead">
        Questions about setting up TokenTurn, choosing a plan, or a queue problem we should solve next?
        Send a message and we will reply to your email address.
      </p>
      <ContactForm />
    </div>
  );
}
