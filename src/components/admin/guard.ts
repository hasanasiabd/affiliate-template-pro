import { redirect } from "next/navigation";
import { getSession, type Session } from "@/lib/auth";
export async function requireSession(): Promise<Session> {
  const s = await getSession();
  if (!s) redirect("/admin/login");
  return s;
}
