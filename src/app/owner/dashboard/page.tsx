import { redirect } from "next/navigation";
import { getSession } from "@/lib/owner/auth";
import { Dashboard } from "@/components/owner/Dashboard";

export const dynamic = "force-dynamic";

export default async function OwnerDashboardPage() {
  const session = await getSession();
  if (!session) redirect("/owner");
  return <Dashboard name={session.name} />;
}
