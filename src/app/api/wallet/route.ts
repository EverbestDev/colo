import { fail, json, requireUid } from "@/lib/api";
import { setWallet } from "@/lib/circles";
import { accountExists, isPiAddress } from "@/lib/horizon";
import { PI_NETWORK } from "@/lib/config";

export async function PUT(req: Request) {
  const uid = await requireUid();
  if (typeof uid !== "string") return uid;
  const { wallet } = (await req.json().catch(() => ({}))) as { wallet?: string };
  const address = wallet?.trim().toUpperCase() ?? "";
  if (!isPiAddress(address)) return fail("That isn't a Pi wallet address. It starts with G and has 56 characters.");
  if (!(await accountExists(address))) return fail(
      PI_NETWORK === "testnet"
        ? "This wallet isn't active on Pi Testnet. Colo is in test mode, so use your Testnet wallet: in Pi Wallet switch to Testnet and get some Test-Pi to activate it."
        : "This wallet isn't active on the Pi blockchain yet. Open Pi Wallet once to activate it.",
    );
  await setWallet(uid, address);
  return json({ wallet: address });
}
