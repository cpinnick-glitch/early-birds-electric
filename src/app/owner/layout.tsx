import type { Metadata } from "next";

// Private area: never in Google, never cached by browsers or CDNs.
export const metadata: Metadata = {
  title: { absolute: "Owner Dashboard | Early Birds Electric" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  // The public navbar is hidden on /owner pages, so cancel the space the site layout leaves for it.
  return <div className="-mt-20 min-h-screen bg-navy-950 text-slate-50">{children}</div>;
}
