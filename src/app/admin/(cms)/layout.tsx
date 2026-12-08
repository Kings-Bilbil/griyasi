import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAdminSession, SESSION_COOKIE_NAME } from "@/lib/auth";
import AdminShell from "@/components/admin/AdminShell";

export default async function CmsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    const cookieStore = await cookies();
    const hasCookie = Boolean(cookieStore.get(SESSION_COOKIE_NAME)?.value);
    if (hasCookie) {
      redirect("/api/auth/session-expired");
    }
    redirect("/admin/login");
  }

  return <AdminShell adminName={session.name}>{children}</AdminShell>;
}