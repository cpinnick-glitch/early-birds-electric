import { findBySetupToken } from "@/lib/tech/store";
import { TechSetup } from "@/components/tech/TechSetup";

export const dynamic = "force-dynamic";

export default async function TechSetupPage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t = "" } = await searchParams;
  let name: string | null = null;
  try {
    name = (await findBySetupToken(t))?.name ?? null;
  } catch {
    name = null;
  }
  return <TechSetup token={t} name={name} />;
}
