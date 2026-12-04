import type { ReactNode } from "react";
import { SandboxLine } from "./sandbox-line";

/** A screen's title and its controls. From `wide` up, the Sandbox line lives in the sidebar instead. */
export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.02em]">{title}</h1>
        <div className="wide:hidden">
          <SandboxLine />
        </div>
      </div>
      {children}
    </div>
  );
}
