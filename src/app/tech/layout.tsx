import type { Metadata, Viewport } from "next";
import { UnsentPhotos } from "@/components/tech/UnsentPhotos";

export const metadata: Metadata = {
  title: { absolute: "Tech Invoices | Early Birds Electric" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  appleWebApp: { capable: true, title: "EB Invoices", statusBarStyle: "default" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

export default function TechLayout({ children }: { children: React.ReactNode }) {
  // The public navbar is hidden on /tech pages, so cancel the space the site layout leaves for it.
  return (
    <div className="-mt-20 min-h-screen bg-white text-black text-[18px] leading-snug">
      <UnsentPhotos />
      {children}
    </div>
  );
}
