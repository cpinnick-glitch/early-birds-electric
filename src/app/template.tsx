import "./holiday.css";
import { HolidayDecor } from "@/components/holiday/HolidayDecor";
import { CouponPopup } from "@/components/holiday/CouponPopup";
import { FloatingCallButton } from "@/components/holiday/FloatingCallButton";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { PublicChrome } from "@/components/layout/PublicChrome";

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <PublicChrome>
        <HolidayDecor />
        <CouponPopup />
        <FloatingCallButton />
        <ChatWidget />
      </PublicChrome>
    </>
  );
}
