"use server";

import { redirect } from "next/navigation";
import type { FormState } from "@/components/forms/form-state";
import { getCrm, landingFor } from "@/lib/crm/server";
import { visitorToday } from "@/lib/visitor-day";

/** Start over: a fresh copy of the sample data in the same Sandbox, same expiry. */
export async function startOver(): Promise<FormState> {
  const crm = await getCrm();
  const reset = await crm.sandbox.startOver({ today: await visitorToday() });
  if (!reset.ok) redirect(landingFor(reset.error));
  // Records Maya added are gone, so the page she was on may be too.
  redirect("/home");
}
