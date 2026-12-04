import { NextResponse } from "next/server";
import { getCrm } from "@/lib/crm/server";
import { rememberSandboxExpiry } from "@/lib/sandbox-cookie";
import { visitorToday } from "@/lib/visitor-day";

/** "Try the demo": an anonymous session plus a private Sandbox, then into the app. */
export async function POST(request: Request) {
  const crm = await getCrm();
  const opened = await crm.sandbox.open({ ip: visitorIp(request.headers), today: await visitorToday() });
  if (!opened.ok) return NextResponse.redirect(new URL("/?limit=1", request.url), 303);
  await rememberSandboxExpiry(opened.value.expiresAt);
  return NextResponse.redirect(new URL("/home", request.url), 303);
}

/** The visitor's address as the hosting platform reports it. Only its salted hash is stored. */
function visitorIp(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip") || "unknown";
}

/** The address typed or reloaded: nothing to open without the form, so back to the landing page. */
export function GET(request: Request) {
  return NextResponse.redirect(new URL("/", request.url), 303);
}
