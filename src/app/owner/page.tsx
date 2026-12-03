import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionRole } from "@/lib/owner/auth";
import { LoginForm } from "@/components/owner/LoginForm";

export const dynamic = "force-dynamic";

export default async function OwnerLoginPage() {
  if (await getSessionRole()) redirect("/owner/dashboard");

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 electric-grid">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <Image src="/eb-logo.png" alt="Early Birds Electric" width={120} height={120} className="h-24 w-auto" priority />
          <h1 className="mt-5 text-2xl font-bold text-white">Owner &amp; Office Login</h1>
          <p className="mt-1 text-sm text-slate-400">Live reports: jobs, money, calls, ads and website leads</p>
        </div>
        <div className="rounded-2xl border border-grey-600 bg-navy-800/90 p-6 sm:p-8 shadow-2xl">
          <LoginForm />
        </div>
        <p className="mt-6 text-center text-sm text-slate-500">
          <Link href="/" className="hover:text-electric-400">← Back to earlybirdselectric.com</Link>
        </p>
      </div>
    </div>
  );
}
