import AuthForm from "@/components/AuthForm";
import { PRIVATE_PAGES, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(PRIVATE_PAGES.signup);
export default function Page() { return <AuthForm mode="signup" />; }
