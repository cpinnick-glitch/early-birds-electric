import { redirect } from "next/navigation";
import { getSessionRole } from "@/lib/owner/auth";
import { Dashboard } from "@/components/owner/Dashboard";

export const dynamic = "force-dynamic";

export default async function OwnerDashboardPage() {
  const role = await getSessionRole();
  if (!role) redirect("/owner");
  return <Dashboard role={role} />;
}
