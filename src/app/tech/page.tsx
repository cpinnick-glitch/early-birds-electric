import { getTechSession, isTechAuthConfigured, techRoster } from "@/lib/tech/auth";
import { TechLogin } from "@/components/tech/TechLogin";
import { TechJobs } from "@/components/tech/TechJobs";

export const dynamic = "force-dynamic";

export default async function TechHome() {
  const session = await getTechSession();
  if (session) return <TechJobs name={session.name} />;
  return <TechLogin roster={await techRoster()} configured={isTechAuthConfigured()} />;
}
