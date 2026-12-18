import { NextResponse, type NextRequest } from "next/server";
import { AdminError, sendSetupEmail } from "@/lib/tech/admin";
import { listTechs } from "@/lib/tech/store";

export const dynamic = "force-dynamic";
const NO_STORE = { "Cache-Control": "no-store" };
const WAIT_MS = 10 * 60 * 1000; // at most one new link per tech every 10 minutes

/** A tech without a PIN asks for a new "Pick my PIN" link. It only ever goes to the email on file. */
export async function POST(req: NextRequest) {
  let username = "";
  try {
    username = String(((await req.json()) as { username?: unknown }).username ?? "").slice(0, 60);
  } catch {
    return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 400, headers: NO_STORE });
  }
  try {
    const t = (await listTechs(true)).find((x) => x.username === username);
    if (!t) return NextResponse.json({ error: "Call the office to get set up." }, { status: 404, headers: NO_STORE });
    if (t.pinHash) return NextResponse.json({ error: "You already have a PIN. Go back and enter it. Forgot it? Call the office." }, { status: 400, headers: NO_STORE });
    const masked = t.email.replace(/^(.).*(@.*)$/, "$1•••$2");
    if (t.setupSentAt && Date.now() - Date.parse(t.setupSentAt) < WAIT_MS) {
      return NextResponse.json({ message: `A link was just sent to ${masked}. Give it a few minutes and check junk mail.` }, { headers: NO_STORE });
    }
    await sendSetupEmail(t.username);
    return NextResponse.json({ message: `Sent! Check ${masked} for "Set up your Early Birds invoice login."` }, { headers: NO_STORE });
  } catch (err) {
    if (err instanceof AdminError) return NextResponse.json({ error: err.message }, { status: 400, headers: NO_STORE });
    console.error("[tech] request-setup failed:", (err as Error).message);
    return NextResponse.json({ error: "Couldn't send it. Call the office." }, { status: 500, headers: NO_STORE });
  }
}
