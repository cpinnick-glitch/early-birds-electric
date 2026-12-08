/**
 * Pages used to fade out and back in on every click (AnimatePresence "wait"),
 * which held each new page back by about half a second. Pages now show at once.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return <div className="w-full">{children}</div>;
}
