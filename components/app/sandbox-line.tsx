import { Suspense } from "react";
import { requireLiveSandbox } from "@/lib/crm/server";
import { hoursLeftLabel } from "@/lib/format";
import { StartOverButton } from "./start-over-button";

/**
 * "Sandbox resets in N hours. Start over": under each page title below the
 * `wide` breakpoint, and in the sidebar (`compact`) from there up.
 */
export function SandboxLine({ compact = false }: { compact?: boolean }) {
  return (
    <Suspense fallback={<p className={compact ? "min-h-16" : "min-h-11"} />}>
      <SandboxLineContent compact={compact} />
    </Suspense>
  );
}

async function SandboxLineContent({ compact }: { compact: boolean }) {
  const { sandbox } = await requireLiveSandbox();
  if (compact) {
    return (
      <div className="text-[13px]">
        <p className="mt-0.5">Resets {hoursLeftLabel(sandbox.expiresAt)}.</p>
        <StartOverButton />
      </div>
    );
  }
  return (
    <p className="flex flex-wrap items-center gap-x-1 text-[13px] text-muted-foreground">
      Sandbox resets {hoursLeftLabel(sandbox.expiresAt)}. <StartOverButton />
    </p>
  );
}
