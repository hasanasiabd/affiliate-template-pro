import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getSite } from "@/lib/catalog";
import LoginForm from "@/components/admin/LoginForm";
export const dynamic = "force-dynamic";
export default async function LoginPage() {
  if (await getSession()) redirect("/admin");
  const site = await getSite().catch(() => null);
  return <LoginForm siteName={site?.siteName || "Admin"} />;
}
