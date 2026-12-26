import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/owner/auth";
import { CATALOG, blankEstimate, presets } from "@/lib/owner/estimateDefaults";
import { EstimateCalculator } from "@/components/owner/EstimateCalculator";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Estimate Calculator | Early Birds Electric" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default async function OwnerEstimatePage() {
  const session = await getSession();
  if (!session) redirect("/owner");
  // Rates and saved bids are sent only after the login check, so they never sit in a public script.
  return <EstimateCalculator name={session.name} blank={blankEstimate()} presets={presets()} catalog={CATALOG} />;
}
