// Pi Developer Portal domain check: serves the key given when verifying app URL ownership.
export function GET() {
  return new Response(process.env.PI_VALIDATION_KEY ?? "", { headers: { "Content-Type": "text/plain" } });
}
