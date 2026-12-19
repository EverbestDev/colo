import { fail, json, requireUid } from "@/lib/api";
import { circleView, joinCircle, verifyCircle } from "@/lib/circles";
import { sessionUid } from "@/lib/session";

type Ctx = { params: Promise<{ code: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const { code } = await params;
  const view = await circleView(code);
  if (!view) return fail("Circle not found", 404);
  const uid = await sessionUid();
  const isMember = !!uid && view.members.some((m) => m.uid === uid);
  // Wallet addresses are only shown to members, who need them to pay.
  return json({
    circle: isMember ? view : { ...view, members: view.members.map((m) => ({ ...m, wallet: null })) },
    isMember,
  });
}

export async function POST(req: Request, { params }: Ctx) {
  const uid = await requireUid();
  if (typeof uid !== "string") return uid;
  const { code } = await params;
  const { action } = (await req.json().catch(() => ({}))) as { action?: "join" | "verify" };

  if (action === "join") {
    const result = await joinCircle(code, uid);
    if (result === "missing") return fail("Circle not found", 404);
    if (result === "full") return fail("This circle is already full");
    return json({ result });
  }
  if (action === "verify") {
    try {
      return json({ found: await verifyCircle(code) });
    } catch {
      return fail("Couldn't reach the Pi blockchain. Try again in a moment.", 502);
    }
  }
  return fail("Unknown action");
}
