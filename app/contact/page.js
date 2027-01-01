import ContactForm from "@/components/ContactForm";
import { PAGES, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(PAGES.contact);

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
