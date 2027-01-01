import ForgotPasswordForm from "@/components/ForgotPasswordForm";
import { PRIVATE_PAGES, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(PRIVATE_PAGES.forgotPassword);

export default function Page() {
  return <ForgotPasswordForm />;
}
