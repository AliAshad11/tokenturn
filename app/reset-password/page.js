import { Suspense } from "react";
import ResetPasswordForm from "@/components/ResetPasswordForm";

export const metadata = {
  title: "Reset Password",
  description: "Choose a new TokenTurn password using the one-time link sent to your email.",
  alternates: { canonical: "/reset-password" },
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <Suspense fallback={<div className="auth-shell"><div className="skeleton" style={{ height: 220 }} aria-label="Loading reset form" /></div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
