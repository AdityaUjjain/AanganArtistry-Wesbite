import { AlertTriangle } from "lucide-react";

export function AdminServiceError() {
  return (
    <main className="admin-login-page">
      <section className="admin-login-card admin-service-error" role="alert">
        <AlertTriangle />
        <p className="kicker">Admin service unavailable</p>
        <h1>We couldn’t load live store data.</h1>
        <p>The database may be unavailable or awaiting a migration. Please retry shortly or contact the site administrator.</p>
      </section>
    </main>
  );
}
