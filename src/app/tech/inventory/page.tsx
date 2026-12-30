import { redirect } from "next/navigation";
import { getTechSession } from "@/lib/tech/auth";
import { DayInventory } from "@/components/tech/DayInventory";

export const dynamic = "force-dynamic";

export default async function TechInventoryPage() {
  const session = await getTechSession();
  if (!session) redirect("/tech");
  return <DayInventory username={session.username} />;
}
