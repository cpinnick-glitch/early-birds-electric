import { redirect } from "next/navigation";
import { Timesheet } from "@/components/owner/Timesheet";
import { getSession } from "@/lib/owner/auth";

export const dynamic = "force-dynamic";

export default async function OwnerTimesheetPage() {
  if (!(await getSession())) redirect("/owner");
  return <Timesheet />;
}
