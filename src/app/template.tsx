import "./holiday.css";
import { HolidayDecor } from "@/components/holiday/HolidayDecor";
import { CouponPopup } from "@/components/holiday/CouponPopup";
import { FloatingCallButton } from "@/components/holiday/FloatingCallButton";
import { ChatWidget } from "@/components/chat/ChatWidget";

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <HolidayDecor />
      <CouponPopup />
      <FloatingCallButton />
      <ChatWidget />
    </>
  );
}
