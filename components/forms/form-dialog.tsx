"use client";

import { createContext, use, useActionState, useState, type ReactNode, type RefObject } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { IDLE, type FormState } from "./form-state";

export type FormAction = (state: FormState, form: FormData) => Promise<FormState>;

const FormStateContext = createContext<FormState>(IDLE);

/** The current form's last report, so fields can mark themselves invalid. */
export function useFormReport(): FormState {
  return use(FormStateContext);
}

/** Runs `action`, and calls `onSaved` when it reports a save. */
function useDialogAction(action: FormAction, onSaved: () => void) {
  return useActionState<FormState, FormData>(async (state, form) => {
    const report = await action(state, form);
    if (report.status === "saved") onSaved();
    return report;
  }, IDLE);
}

function HiddenFields({ fields }: { fields: Record<string, string> }) {
  return Object.entries(fields).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />);
}

/** Why the last save was refused, if it was. */
export function FormError({ state }: { state: FormState }) {
  if (state.status !== "error") return null;
  return (
    <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-[13px] font-semibold text-destructive">
      {state.message}
    </p>
  );
}

/** For a dialog opened by something other than its own trigger, such as picking Won from a list of Stages. */
export type Opened = { open: boolean; onOpenChange: (open: boolean) => void; returnFocusTo: RefObject<HTMLElement | null> };

/** A dialog's open state: its own, or `opened` from outside. */
function useOpen(opened: Opened | undefined) {
  const [openedHere, setOpenedHere] = useState(false);

  // Without a trigger of its own, the dialog can't tell where focus came from.
  // If that's gone (a Won Deal leaves the Pipeline), the page itself takes it.
  function returnFocus(event: Event) {
    if (!opened) return;
    event.preventDefault();
    const from = opened.returnFocusTo.current;
    (from?.isConnected ? from : document.querySelector<HTMLElement>("main"))?.focus();
  }

  return { open: opened?.open ?? openedHere, setOpen: opened?.onOpenChange ?? setOpenedHere, returnFocus };
}

type FormDialogProps = {
  trigger?: ReactNode;
  opened?: Opened;
  title: string;
  description?: string;
  action: FormAction;
  submitLabel: string;
  /** Hidden ids the action needs, such as the Company being edited. */
  hidden?: Record<string, string>;
  children: ReactNode;
};

/** A dialog with a form. It closes once the action saves; otherwise it shows why not. */
export function FormDialog({ trigger, opened, title, description, ...form }: FormDialogProps) {
  const { open, setOpen, returnFocus } = useOpen(opened);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg" onCloseAutoFocus={returnFocus}>
        <DialogHeader className="px-8 sm:px-0 sm:pr-8">
          <DialogTitle className="text-[20px] font-semibold">{title}</DialogTitle>
          {description && <DialogDescription className="text-[14px]">{description}</DialogDescription>}
        </DialogHeader>
        <DialogForm {...form} onSaved={() => setOpen(false)} onCancel={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function DialogForm({
  action,
  submitLabel,
  hidden = {},
  children,
  onSaved,
  onCancel,
}: Omit<FormDialogProps, "trigger" | "opened" | "title" | "description"> & { onSaved: () => void; onCancel: () => void }) {
  const [state, formAction, pending] = useDialogAction(action, onSaved);
  return (
    <FormStateContext value={state}>
      <form action={formAction} className="grid grid-cols-1 gap-4">
        <HiddenFields fields={hidden} />
        {children}
        <FormError state={state} />
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" className="h-11 rounded-lg px-4" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={pending} className="h-11 rounded-lg px-5 font-semibold hover:bg-primary-hover">
            {pending ? "Saving..." : submitLabel}
          </Button>
        </DialogFooter>
      </form>
    </FormStateContext>
  );
}

type ConfirmDialogProps = {
  trigger?: ReactNode;
  opened?: Opened;
  /** "destructive" (the default) for something lost, "positive" for good news. */
  tone?: "destructive" | "positive";
  title: string;
  description: string;
  action: FormAction;
  confirmLabel: string;
  /** Shown on the button while the action runs, such as "Deleting...". */
  pendingLabel: string;
  hidden?: Record<string, string>;
};

/** Asks before something that can't be undone, such as a delete, Start over or winning a Deal. */
export function ConfirmDialog({ trigger, opened, title, description, ...form }: ConfirmDialogProps) {
  const { open, setOpen, returnFocus } = useOpen(opened);
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      {trigger && <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>}
      <AlertDialogContent onCloseAutoFocus={returnFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-[20px] font-semibold">{title}</AlertDialogTitle>
          <AlertDialogDescription className="text-[14px]">{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <ConfirmForm {...form} onDone={() => setOpen(false)} />
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** Asks before a delete. */
export function ConfirmDeleteDialog(props: Omit<ConfirmDialogProps, "pendingLabel">) {
  return <ConfirmDialog {...props} pendingLabel="Deleting..." />;
}

function ConfirmForm({
  action,
  confirmLabel,
  pendingLabel,
  hidden = {},
  tone = "destructive",
  onDone,
}: Pick<ConfirmDialogProps, "action" | "confirmLabel" | "pendingLabel" | "hidden" | "tone"> & { onDone: () => void }) {
  const [state, formAction, pending] = useDialogAction(action, onDone);
  return (
    <form action={formAction} className="grid grid-cols-1 gap-4">
      <HiddenFields fields={hidden} />
      <FormError state={state} />
      <AlertDialogFooter className="gap-2">
        <AlertDialogCancel className="h-11 rounded-lg px-4">Cancel</AlertDialogCancel>
        <Button
          type="submit"
          variant={tone === "destructive" ? "destructive" : "default"}
          disabled={pending}
          className={`h-11 rounded-lg px-5 font-semibold ${tone === "positive" ? "hover:bg-primary-hover" : ""}`}
        >
          {pending ? pendingLabel : confirmLabel}
        </Button>
      </AlertDialogFooter>
    </form>
  );
}
