import AdminPanel from "@/components/AdminPanel";

export const metadata = {
  title: "Platform Admin",
  description: "TokenTurn platform admin panel: clinics, users, payment events, contact messages and email log.",
  alternates: { canonical: "/admin" },
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="wrap section">
      <p className="eyebrow">Platform admin</p>
      <h1>TokenTurn admin panel</h1>
      <p className="lead">
        Every clinic, user, Paddle payment event, contact message and sent email in one place. Only the
        platform admin account can open this page.
      </p>
      <div style={{ marginTop: 28 }}>
        <AdminPanel />
      </div>
    </div>
  );
}
