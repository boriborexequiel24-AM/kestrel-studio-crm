import Link from "next/link";
import { Suspense } from "react";
import { AskButton } from "@/components/ai/ask-context";
import { AskPanel } from "@/components/ai/ask-panel";
import { valueOrLanding, requireLiveSandbox } from "@/lib/crm/server";
import { Logo } from "./logo";
import { MainNav } from "./main-nav";
import { SandboxLine } from "./sandbox-line";

/** The frame below the `wide` breakpoint: a bar on top, with the nav in a second row on phones. */
export function TopBar() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur-sm wide:hidden">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-6 px-4 md:px-6">
        <Link href="/home" aria-label="Kestrel Studio, Home" className="flex min-h-11 items-center rounded-lg">
          <Logo />
        </Link>
        <MainNav className="hidden md:block" />
        <div className="ml-auto flex items-center gap-3">
          <AskButton labelClassName="sr-only sm:not-sr-only sm:whitespace-nowrap md:sr-only lg:not-sr-only" />
          <Suspense fallback={<PersonaBadgeShell />}>
            <PersonaBadge />
          </Suspense>
        </div>
      </div>
      <MainNav className="overflow-x-auto border-t border-border px-2 md:hidden" />
    </header>
  );
}

/** The frame from the `wide` breakpoint up: the nav, Ask, the Sandbox and Maya down the left. */
export function SideBar() {
  return (
    <aside className="hidden w-56 shrink-0 border-r border-border bg-card wide:block">
      <div className="sticky top-0 flex h-screen flex-col">
        <Link href="/home" aria-label="Kestrel Studio, Home" className="mx-3 mt-3 flex min-h-14 items-center rounded-lg px-2">
          <Logo />
        </Link>
        <div className="mt-4 px-3">
          <AskButton wide />
        </div>
        <MainNav vertical className="mt-4 px-3" />
        <div className="mt-auto border-t border-border p-3">
          <div className="rounded-lg bg-muted px-3 py-2.5">
            <p className="eyebrow">Your Sandbox</p>
            <SandboxLine compact />
          </div>
          <div className="mt-3 px-1">
            <Suspense fallback={<PersonaBadgeShell />}>
              <PersonaBadge showName />
            </Suspense>
          </div>
        </div>
      </div>
    </aside>
  );
}

/** The one Ask the pipeline panel, for every AskButton in the frame. */
export function AskSlot() {
  return (
    <Suspense>
      <Ask />
    </Suspense>
  );
}

async function Ask() {
  const { crm, sandbox } = await requireLiveSandbox();
  return <AskPanel sandboxId={sandbox.id} actions={valueOrLanding(await crm.ai.actionsLeft())} />;
}

async function PersonaBadge({ showName = false }: { showName?: boolean }) {
  const { crm } = await requireLiveSandbox();
  const persona = valueOrLanding(await crm.team.list()).find((owner) => owner.isPersona);
  if (!persona) return <PersonaBadgeShell />;
  const nameClass = showName ? "text-[13px] leading-tight" : "sr-only lg:not-sr-only lg:text-[13px] lg:leading-tight";
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-persona text-[13px] font-semibold text-white" aria-hidden>
        {persona.initials}
      </span>
      <p className={nameClass}>
        <span className="sr-only">Signed in as </span>
        <b className={showName ? "block font-semibold" : "lg:block lg:font-semibold"}>{persona.firstName}</b>
        <span className="sr-only">, </span>
        <span className={showName ? "block text-muted-foreground" : "lg:block lg:text-muted-foreground"}>{persona.role}</span>
      </p>
    </div>
  );
}

function PersonaBadgeShell() {
  return <span className="size-9 rounded-full bg-muted" aria-hidden />;
}
