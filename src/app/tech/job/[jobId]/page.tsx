import { redirect } from "next/navigation";
import { getTechSession } from "@/lib/tech/auth";
import { InvoiceBuilder } from "@/components/tech/InvoiceBuilder";

export const dynamic = "force-dynamic";

export default async function TechJobPage({ params }: { params: Promise<{ jobId: string }> }) {
  const session = await getTechSession();
  if (!session) redirect("/tech");
  const { jobId } = await params;
  const id = Number(jobId);
  if (!Number.isInteger(id) || id <= 0) redirect("/tech");
  return <InvoiceBuilder jobId={id} techName={session.name} />;
}
