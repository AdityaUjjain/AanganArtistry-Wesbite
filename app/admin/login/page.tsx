import { redirect } from "next/navigation";
import { AdminLogin } from "@/components/admin-login";
import { getAuthUser } from "@/lib/auth";

export const metadata = { title: "Admin login", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await getAuthUser()) redirect("/admin");
  return <AdminLogin />;
}
