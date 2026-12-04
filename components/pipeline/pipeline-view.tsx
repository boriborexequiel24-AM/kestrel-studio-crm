import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { CalendarClock, Check, CircleX, MessageSquareText, Repeat, Users } from "lucide-react";
import { AskButton } from "@/components/ai/ask-context";
import { FollowUp } from "@/components/ai/follow-up";
import { SummaryCard } from "@/components/ai/summary-card";
import { LinkSwitch } from "@/components/app/link-switch";
import { PageHeader } from "@/components/app/page-header";
import { RelativeTime } from "@/components/app/relative-time";
import { ACTIVITY_KIND_ICON } from "@/components/companies/activity-kind";
import { LogActivityButton } from "@/components/companies/activity-forms";
import { ownerOptions } from "@/components/companies/owner-options";
import { RetainerStateChip } from "@/components/retainers/retainer-state";
import { SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { OPEN_STAGES, isOpenStage, type AiActionsLeft, type Crm, type DealDetail, type DealStage, type LostReason, type PipelineBoard, type Retainer } from "@/lib/crm";
import { requireLiveSandbox, valueOrLanding, landingFor } from "@/lib/crm/server";
import { dueLabel, fullName, longDay, usd } from "@/lib/format";
import { visitorToday } from "@/lib/visitor-day";
import { ClosedTable } from "./closed-table";
import { DealCardView, stagedDeal } from "./deal-card";
import { DealSheetFrame } from "./deal-sheet-frame";
import { choiceQuery, openStageOf, readChoice, type PipelineChoice } from "./pipeline-choice";
import { ProposalCard } from "./proposal-card";
import { DeleteDealButton, EditDealButton, NewDealButton, NextStepButton, type DealFormOptions } from "./deal-forms";
import { STAGE_COLOR } from "./stage";
import { StageSelect } from "./stage-controls";
import { StageList } from "./stage-list";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** The Pipeline, optionally with one Deal open in a Sheet beside it (the Deal's own route). */
export function PipelineView({ searchParams, openDealId }: { searchParams: SearchParams; openDealId?: string }) {
  return (
    <>
      <PageHeader title="Pipeline">
        <Suspense>
          <PipelineControls searchParams={searchParams} openDealId={openDealId} />
        </Suspense>
      </PageHeader>
      <Suspense fallback={<p role="status" className="mt-5 rounded-xl border border-border bg-card p-4 text-muted-foreground">Loading the Pipeline...</p>}>
        <Deals searchParams={searchParams} openDealId={openDealId} />
      </Suspense>
      {openDealId && (
        <Suspense>
          <DealSheet id={openDealId} searchParams={searchParams} />
        </Suspense>
      )}
    </>
  );
}

async function choiceFrom(searchParams: SearchParams): Promise<PipelineChoice> {
  const params = await searchParams;
  return readChoice((name) => params[name]);
}

/** The Companies and Owners a Deal form can pick from. */
async function dealFormOptions(crm: Crm): Promise<DealFormOptions> {
  const [companies, team] = await Promise.all([crm.companies.list({ today: await visitorToday() }), crm.team.list()]);
  return {
    companies: valueOrLanding(companies).map((company) => ({ value: company.id, label: company.name })),
    owners: ownerOptions(valueOrLanding(team)),
  };
}

async function PipelineControls({ searchParams, openDealId }: { searchParams: SearchParams; openDealId?: string }) {
  const choice = await choiceFrom(searchParams);
  const { crm } = await requireLiveSandbox();
  // Switching stays on the open Deal, if there is one.
  const href = (change: Partial<PipelineChoice>) =>
    `${openDealId ? `/deals/${openDealId}` : "/pipeline"}${choiceQuery({ ...choice, ...change })}`;
  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
      <LinkSwitch
        label="Open or Closed Deals"
        options={[
          { label: "Open", href: href({ closed: false }), active: !choice.closed },
          { label: "Closed", href: href({ closed: true }), active: choice.closed },
        ]}
      />
      <LinkSwitch
        label="Whose Deals"
        options={[
          { label: "Everyone", href: href({ mine: false }), active: !choice.mine },
          { label: "Mine", href: href({ mine: true }), active: choice.mine },
        ]}
      />
      <NewDealButton options={await dealFormOptions(crm)} mine={choice.mine} />
    </div>
  );
}

/** The KPI strip, then open Deals (a grid, or one Stage at a time where that does not fit) or the table of closed ones. */
async function Deals({ searchParams, openDealId }: { searchParams: SearchParams; openDealId?: string }) {
  const choice = await choiceFrom(searchParams);
  const [{ crm }, today] = await Promise.all([requireLiveSandbox(), visitorToday()]);
  const view = { today, owners: choice.mine ? ("mine" as const) : ("everyone" as const) };
  const [board, closed] = await Promise.all([crm.pipeline.board(view), choice.closed ? crm.pipeline.closed(view) : null]);
  return (
    <>
      <KpiStrip board={valueOrLanding(board)} />
      {closed ? (
        <ClosedTable deals={valueOrLanding(closed)} choice={choice} openDealId={openDealId} />
      ) : (
        <>
          <div className="hidden desk:block">
            <Grid board={valueOrLanding(board)} today={today} choice={choice} openDealId={openDealId} />
          </div>
          <div className="desk:hidden">
            <StageList board={valueOrLanding(board)} today={today} choice={choice} openDealId={openDealId} />
          </div>
        </>
      )}
    </>
  );
}

function Grid({ board, today, choice, openDealId }: { board: PipelineBoard; today: string; choice: PipelineChoice; openDealId?: string }) {
  return (
    <>
      <div className="mt-5 overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full min-w-[1040px] table-fixed border-collapse text-left">
          <caption className="sr-only">Open Deals by Owner and Stage</caption>
          <thead>
            <tr className="border-b border-border">
              <th scope="col" className="eyebrow w-44 px-4 py-3 align-bottom">
                Owner
              </th>
              {board.stages.map((column) => (
                <th key={column.stage} scope="col" className="border-l border-border px-3 py-3 align-top">
                  <div className="flex items-center gap-2 text-[14px] font-semibold">
                    <span className="size-2 shrink-0 rounded-full" style={{ background: STAGE_COLOR[column.stage] }} aria-hidden />
                    {column.stage}
                  </div>
                  <div className="mt-0.5 pl-4 font-mono text-[11px] text-muted-foreground tabular-nums">
                    {column.count} {column.count === 1 ? "Deal" : "Deals"}, {usd(column.monthlyValue)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {board.owners.map(({ owner, monthlyValue }) => (
              <tr key={owner.id} className={`border-b border-border last:border-0 ${owner.isPersona ? "bg-tint-faint" : ""}`}>
                <th scope="row" className="px-4 py-3 align-top">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`grid size-8 shrink-0 place-items-center rounded-full text-[12px] font-semibold ${
                        owner.isPersona ? "bg-persona text-white" : "bg-muted"
                      }`}
                      aria-hidden
                    >
                      {owner.initials}
                    </span>
                    <span className="text-[14px] leading-tight font-medium">
                      {fullName(owner)}
                      {owner.isPersona && <span className="ml-1.5 rounded bg-tint px-1.5 py-0.5 font-mono text-[10px] tracking-wide text-primary uppercase">You</span>}
                      <span className="mt-0.5 block font-mono text-[11px] text-muted-foreground tabular-nums">{usd(monthlyValue)} a month</span>
                    </span>
                  </div>
                </th>
                {OPEN_STAGES.map((stage) => (
                  <td key={stage} className="border-l border-border p-2 align-top">
                    <ul className="space-y-2">
                      {board.deals
                        .filter((deal) => deal.owner.id === owner.id && deal.stage === stage)
                        .map((deal) => (
                          <li key={deal.id}>
                            <DealCardView deal={deal} today={today} choice={{ ...choice, stage: null }} selected={deal.id === openDealId} />
                          </li>
                        ))}
                    </ul>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[12px] text-muted-foreground">
        Select a Deal to open it beside the Pipeline. Change its Stage there, or with the menu on its card.
      </p>
    </>
  );
}

function KpiStrip({ board }: { board: PipelineBoard }) {
  const { openMonthlyValue, openDeals, proposalsOut, wonThisMonth, overdueNextSteps } = board.kpis;
  const deals = (count: number) => (count === 1 ? "Deal" : "Deals");
  return (
    <dl className="mt-5 grid grid-cols-2 overflow-hidden rounded-xl border border-border bg-card xl:grid-cols-4">
      <Kpi label="Open pipeline" value={usd(openMonthlyValue)} detail={`${openDeals} open ${deals(openDeals)}, a month`} />
      <Kpi
        label="Proposals out"
        value={usd(proposalsOut.monthlyValue)}
        detail={`${proposalsOut.deals} ${deals(proposalsOut.deals)} with a Sent Proposal, a month`}
      />
      <Kpi
        label="Won this month"
        value={usd(wonThisMonth.monthlyValue)}
        detail={`${wonThisMonth.deals} ${deals(wonThisMonth.deals)} won, a month`}
      />
      <Kpi
        label="Overdue Next steps"
        value={String(overdueNextSteps)}
        detail={overdueNextSteps ? "Overdue: needs action today" : "All on time"}
        alert={overdueNextSteps > 0}
      />
    </dl>
  );
}

/** One figure in the strip. The cells share one box, split by hairlines. */
function Kpi({ label, value, detail, alert = false }: { label: string; value: string; detail: string; alert?: boolean }) {
  return (
    <div className="-mt-px -ml-px min-w-0 border-t border-l border-border p-3 sm:px-5 sm:py-4">
      <dt className={`eyebrow flex items-center gap-1.5 ${alert ? "text-destructive" : ""}`}>
        {alert && <span className="size-1.5 rounded-full bg-destructive" aria-hidden />}
        {label}
      </dt>
      <dd className={`mt-1.5 text-[24px] leading-tight font-semibold tracking-[-0.02em] wrap-anywhere tabular-nums sm:text-[28px] ${alert ? "text-destructive" : ""}`}>
        {value}
      </dd>
      <dd className={`mt-0.5 text-[12px] ${alert ? "font-medium text-destructive" : "text-muted-foreground"}`}>{detail}</dd>
    </div>
  );
}

async function DealSheet({ id, searchParams }: { id: string; searchParams: SearchParams }) {
  const choice = await choiceFrom(searchParams);
  const [{ crm }, today] = await Promise.all([requireLiveSandbox(), visitorToday()]);
  const [found, options, actions] = await Promise.all([crm.deals.get(id, { today }), dealFormOptions(crm), crm.ai.actionsLeft()]);
  if (!found.ok) return found.error === "not_found" ? notFound() : redirect(landingFor(found.error));
  const deal = found.value;
  // On a narrow screen, leaving a Deal goes back to its Stage.
  const backTo = { ...choice, stage: choice.stage ?? openStageOf(deal) };

  return (
    <DealSheetFrame closeHref={`/pipeline${choiceQuery(backTo)}`} title={deal.title}>
      <SheetHeader className="z-10 gap-2 border-b border-border bg-card p-4 sm:sticky sm:top-0 sm:p-5 sm:pr-14">
        <p className="flex flex-wrap items-center gap-x-2 text-[13px] text-muted-foreground">
          <Link href={`/companies/${deal.company.id}`} className="relative font-semibold text-foreground after:absolute after:inset-x-0 after:-inset-y-3.5 hover:text-primary hover:underline">
            {deal.company.name}
          </Link>
          <span aria-hidden>·</span> {deal.company.status} <span aria-hidden>·</span> {deal.kind}
        </p>
        <SheetTitle className="text-[22px] leading-tight font-semibold tracking-[-0.02em]">{deal.title}</SheetTitle>
        <SheetDescription className="sr-only">
          Deal for {deal.company.name}, in {deal.stage}
        </SheetDescription>
        <div className="mt-1 flex flex-wrap items-start justify-between gap-3">
          <StageSelect deal={stagedDeal(deal)} />
          <div className="text-right">
            <div className="text-[24px] leading-none font-semibold tracking-[-0.02em] tabular-nums">{usd(deal.monthlyValue)}</div>
            <div className="mt-1 text-[12px] text-muted-foreground">
              {deal.proposal ? `a month, Proposal v${deal.proposal.version}` : "a month, estimated"}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <AskButton />
          <EditDealButton
            deal={{
              id: deal.id,
              title: deal.title,
              companyId: deal.company.id,
              ownerId: deal.owner.id,
              estimatedMonthlyValue: deal.estimatedMonthlyValue,
              nextStep: deal.nextStep?.text ?? "",
              nextStepDue: deal.nextStep?.due ?? null,
              companyFixedBy: deal.companyFixedBy,
            }}
            options={options}
          />
          {deal.stage !== "Won" && <DeleteDealButton deal={{ id: deal.id, title: deal.title }} choice={backTo} />}
        </div>
      </SheetHeader>

      <div className="space-y-5 p-4 sm:p-5">
        <StageStepper stage={deal.stage} />
        {deal.lostReason && <LostBanner reason={deal.lostReason} on={deal.closedOn} />}
        {deal.retainer && <RetainerCard deal={deal} retainer={deal.retainer} />}
        {(deal.nextStep || isOpenStage(deal.stage)) && <NextStepCard deal={deal} today={today} actions={valueOrLanding(actions)} />}
        <SummaryCard
          id={`deal-${deal.id}`}
          companyId={deal.company.id}
          companyName={deal.company.name}
          summary={deal.summary}
          actions={valueOrLanding(actions)}
          heading="h3"
        />
        <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2">
          <ProposalCard deal={deal} />
          <PeopleCard deal={deal} />
        </div>
        <DealActivities deal={deal} />
      </div>
    </DealSheetFrame>
  );
}

/** Where the Deal is in the Pipeline: color, name and a check for done Stages, never color alone. */
function StageStepper({ stage: reached }: { stage: DealStage }) {
  // A Won Deal is past every open Stage. A Lost one doesn't keep how far it got.
  const current = isOpenStage(reached) ? OPEN_STAGES.indexOf(reached) : reached === "Won" ? OPEN_STAGES.length : -1;
  return (
    <div>
      <ol className="grid grid-cols-5 gap-1.5" aria-label="Stage progress">
        {OPEN_STAGES.map((stage, index) => {
          const done = index < current;
          const isCurrent = index === current;
          return (
            <li key={stage} aria-current={isCurrent ? "step" : undefined}>
              <div className="h-1.5 rounded-full" style={{ background: done || isCurrent ? STAGE_COLOR[stage] : "var(--border)" }} />
              <div className={`sr-only mt-1.5 items-center gap-1 text-[12px] sm:not-sr-only sm:mt-1.5 sm:flex ${isCurrent ? "font-semibold" : done ? "font-medium" : "text-muted-foreground"}`}>
                {done && <Check className="size-3.5 shrink-0 text-won" aria-label="done" />}
                {stage}
              </div>
            </li>
          );
        })}
      </ol>
      {/* Five names don't fit under the bars on a phone, so they go in a line. A Lost Deal has none done. */}
      <p className="mt-1.5 text-[12px] sm:hidden" aria-hidden>
        {isOpenStage(reached) && (
          <b>
            {reached}, Stage {current + 1} of {OPEN_STAGES.length}.{" "}
          </b>
        )}
        {current > 0 && <span className="text-muted-foreground">Done: {OPEN_STAGES.slice(0, current).join(", ")}.</span>}
        {current < 0 && <span className="text-muted-foreground">No Stages marked done.</span>}
      </p>
    </div>
  );
}

function LostBanner({ reason, on }: { reason: LostReason; on: string | null }) {
  return (
    <section aria-labelledby="lost-heading" className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
      <CircleX className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden />
      <div>
        <h3 id="lost-heading" className="text-[15px] font-semibold text-destructive">
          Lost: {reason}
        </h3>
        {on && <p className="text-[13px] text-muted-foreground">On {longDay(on)}. To reopen it, pick an open Stage.</p>}
      </div>
    </section>
  );
}

const RENEWAL_HEADING = { open: "Renews this Retainer", Won: "Renewed this Retainer", Lost: "Did not renew this Retainer" };

/** What winning the Deal started, or the Retainer a Renewal is about. */
function RetainerCard({ deal, retainer }: { deal: DealDetail; retainer: Retainer }) {
  const heading = deal.kind === "New business" ? "Retainer" : RENEWAL_HEADING[isOpenStage(deal.stage) ? "open" : deal.stage];
  return (
    <section
      aria-labelledby="retainer-heading"
      className={`rounded-xl border p-4 ${deal.stage === "Won" ? "border-won/30 bg-won/5" : "border-border bg-card"}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="retainer-heading" className="flex items-center gap-1.5 text-[13px] font-semibold text-muted-foreground">
          <Repeat className="size-4" aria-hidden /> {heading}
        </h3>
        <RetainerStateChip state={retainer.state} />
      </div>
      <p className="mt-1 text-[17px] font-semibold tabular-nums">{usd(retainer.monthlyFee)} a month</p>
      <p className="text-[13px] text-muted-foreground">
        {deal.kind === "Renewal" && `${retainer.deal.title}, `}
        {longDay(retainer.startDate)} to {longDay(retainer.endDate)}
      </p>
    </section>
  );
}

function NextStepCard({ deal, today, actions }: { deal: DealDetail; today: string; actions: AiActionsLeft }) {
  const next = deal.nextStep;
  return (
    <section aria-labelledby="next-step-heading" className="rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="next-step-heading" className="text-[13px] font-semibold text-muted-foreground">
          Next step
        </h3>
        <NextStepButton dealId={deal.id} nextStep={next?.text ?? ""} due={next?.due ?? null} />
      </div>
      {next ? (
        <>
          <p className="mt-1 text-[17px] font-semibold">{next.text}</p>
          <p className={`mt-1 flex items-center gap-1 text-[13px] font-semibold ${next.overdue ? "text-destructive" : "text-muted-foreground"}`}>
            <CalendarClock className="size-4" aria-hidden />
            {/* A closed Deal's Next step isn't overdue, so it just says its day. */}
            {isOpenStage(deal.stage) || !next.due ? dueLabel(next.due, today) : `Due ${longDay(next.due)}`}
          </p>
        </>
      ) : (
        <p className="mt-1 text-[14px] text-muted-foreground">No Next step yet. Every Deal should have one clear action.</p>
      )}
      {/* A draft is about this Deal at this Company, so it goes if either changes. */}
      {isOpenStage(deal.stage) && <FollowUp key={`${deal.id} ${deal.company.id}`} dealId={deal.id} actions={actions} />}
    </section>
  );
}

function PeopleCard({ deal }: { deal: DealDetail }) {
  return (
    <section aria-labelledby="people-heading" className="rounded-xl border border-border bg-card p-4">
      <h3 id="people-heading" className="flex items-center gap-1.5 text-[13px] font-semibold text-muted-foreground">
        <Users className="size-4" aria-hidden /> People
      </h3>
      {deal.contacts.length ? (
        <ul className="mt-2 grid grid-cols-1 gap-2.5">
          {deal.contacts.map((contact) => (
            <li key={contact.id} className="text-[14px] leading-tight">
              <b>{contact.name}</b>
              {contact.jobTitle && <span className="block text-[12px] text-muted-foreground">{contact.jobTitle}</span>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-[14px] text-muted-foreground">No Contacts at {deal.company.name} yet.</p>
      )}
      <p className="mt-3 text-[13px] text-muted-foreground">
        Owner: <span className="font-semibold text-foreground">{fullName(deal.owner)}</span>
      </p>
    </section>
  );
}

function DealActivities({ deal }: { deal: DealDetail }) {
  return (
    <section aria-labelledby="deal-activity-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="deal-activity-heading" className="flex items-center gap-1.5 text-[15px] font-semibold">
          <MessageSquareText className="size-4" aria-hidden /> Activity ({deal.activities.length})
        </h3>
        <LogActivityButton
          companyId={deal.company.id}
          dealId={deal.id}
          contacts={deal.contacts.map(({ id, name }) => ({ id, name }))}
        />
      </div>
      {deal.activities.length === 0 ? (
        <p className="mt-2 text-[14px] text-muted-foreground">No Activity on this Deal yet.</p>
      ) : (
        <ol className="mt-2 space-y-3">
          {deal.activities.map((activity) => {
            const Icon = ACTIVITY_KIND_ICON[activity.kind];
            return (
              <li key={activity.id} className="flex gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted" aria-hidden>
                  <Icon className="size-4 text-muted-foreground" />
                </span>
                <div className="min-w-0 text-[14px]">
                  <p className="text-[12px] text-muted-foreground">
                    <b className="text-foreground">{activity.kind}</b> by {fullName(activity.author)}
                    {activity.contact && <> with {activity.contact.name}</>}, <RelativeTime iso={activity.occurredAt.toISOString()} />
                  </p>
                  <p className="leading-relaxed whitespace-pre-line">{activity.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
