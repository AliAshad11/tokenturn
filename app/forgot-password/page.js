import ForgotPasswordForm from "@/components/ForgotPasswordForm";

export const metadata = {
  title: "Forgot Password",
  description: "Request a TokenTurn password reset link by email.",
  alternates: { canonical: "/forgot-password" },
  robots: { index: false, follow: false },
};

export default function Page() {
  return <ForgotPasswordForm />;
}
