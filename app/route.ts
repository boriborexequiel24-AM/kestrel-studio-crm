import { readFile } from "node:fs/promises";
import path from "node:path";
import { getCrm } from "@/lib/crm/server";
import { hoursLeftLabel } from "@/lib/format";
import { hadSandboxThatExpired } from "@/lib/sandbox-cookie";

// The landing page is plain HTML built with the design-taste kit (its scripts
// change the page, which React's hydration would fight), served from here so
// its call to action can still depend on the visitor's Sandbox.
const TEMPLATE = path.join(process.cwd(), "app", "landing.html");
const NOTE = /<!--state:note-->[\s\S]*?<!--\/state:note-->/;
const BUTTON_LABEL = />Try the demo(?=<)/g;

let template: Promise<string> | undefined;

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  if (!template || process.env.NODE_ENV === "development") template = readFile(TEMPLATE, "utf8");
  let html = await template;

  const crm = await getCrm();
  const status = await crm.sandbox.status();
  if (status.state === "live") {
    html = html
      .replace(BUTTON_LABEL, ">Back to your Sandbox")
      .replace(NOTE, note(`Your changes are still there. Your Sandbox resets ${hoursLeftLabel(status.sandbox.expiresAt)}.`));
  } else if (params.get("limit") === "1") {
    html = html.replace(
      NOTE,
      note("This network has opened the most Sandboxes allowed for today. Please come back tomorrow.", "alert"),
    );
  } else if (status.state === "expired" || params.get("reset") === "1" || (await hadSandboxThatExpired())) {
    html = html.replace(
      NOTE,
      note("<b>Your Sandbox was reset.</b> Sandboxes last 24 hours, so your changes are gone. Open a fresh one any time.", "status"),
    );
  }

  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}

/** The line under the hero's button. Only fixed text and the hours label go in, never anything from the request. */
function note(html: string, role?: "status" | "alert") {
  return `<p class="hero__note"${role ? ` role="${role}"` : ""}>${html}</p>`;
}
