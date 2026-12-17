"use client";

import { usePathname } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";

export function isOwnerPath(pathname: string | null): boolean {
  return !!pathname && ["/owner", "/tech"].some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/** Renders the public site's navbar, footer, popups and ad tags everywhere except the private /owner and /tech pages. */
export function PublicChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (isOwnerPath(pathname)) return null;
  return <>{children}</>;
}

/** Vercel Web Analytics, minus the private /owner pages so they don't inflate the traffic report. */
export function SiteAnalytics() {
  return (
    <Analytics
      beforeSend={(event) => {
        try {
          const path = new URL(event.url).pathname;
          if (isOwnerPath(path)) return null;
        } catch {
          /* keep the event if the URL can't be read */
        }
        return event;
      }}
    />
  );
}
