import { Suspense } from "react";
import ResetPasswordForm from "@/components/ResetPasswordForm";
import { PRIVATE_PAGES, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(PRIVATE_PAGES.resetPassword);

export default function Page() {
  return (
    <Suspense fallback={<div className="auth-shell"><div className="skeleton" style={{ height: 220 }} aria-label="Loading reset form" /></div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
