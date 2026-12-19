import "server-only";
import { NextResponse } from "next/server";
import { sessionUid } from "./session";

export const json = (body: unknown, status = 200) => NextResponse.json(body, { status });
export const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

export async function requireUid(): Promise<string | NextResponse> {
  return (await sessionUid()) ?? fail("Sign in with Pi first", 401);
}
