import { fail, json } from "@/lib/api";
import { getUser, trustFor, upsertUser } from "@/lib/circles";
import { verifyAccessToken } from "@/lib/pi-server";
import { clearSession, sessionUid, setSession } from "@/lib/session";

const mockAllowed = () => process.env.ALLOW_MOCK_LOGIN === "1" && process.env.NODE_ENV !== "production";

export async function GET() {
  const uid = await sessionUid();
  const user = uid ? await getUser(uid) : null;
  if (!user) return json({ user: null });
  const trust = (await trustFor([user.uid])).get(user.uid);
  return json({ user: { ...user, trust } });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { accessToken?: string; mockUsername?: string };
  try {
    let uid: string;
    let username: string;
    if (body.accessToken) {
      ({ uid, username } = await verifyAccessToken(body.accessToken));
    } else if (body.mockUsername && mockAllowed()) {
      username = body.mockUsername.replace(/[^a-z0-9_]/gi, "").slice(0, 24) || "tester";
      uid = `mock-${username.toLowerCase()}`;
    } else {
      return fail("Missing Pi access token");
    }
    const user = await upsertUser(uid, username);
    await setSession(user.uid);
    return json({ user });
  } catch {
    return fail("Pi couldn't confirm your sign-in. Try again in Pi Browser.", 401);
  }
}

export async function DELETE() {
  await clearSession();
  return json({ ok: true });
}
