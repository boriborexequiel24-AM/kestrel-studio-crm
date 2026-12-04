# Kestrel Studio CRM

## Overview
A portfolio and demo project by Zeki (Exequiel). A full CRM web app with AI built in,
that anyone can try. It's a standalone product for a fictional
marketing agency, separate from the Copperline demos (`../Lead Capture/`,
`../Real Work Systems/`, `../TBD/`).

**Why this project:** Zeki's portfolio already shows CRM sync and lead routing as
n8n/Make/Zapier workflows. This project shows something new: a complete, multi-screen
web app with real logins and AI features, written as code. Don't turn it into another
workflow demo.

## Decisions
- **Standalone CRM for a fictional marketing agency** (decided 2026-11-21). Not tied to
  Copperline. An agency's work is easy to picture: deals, proposals, retainers.
  Pipeline runs from prospect to signed retainer, with proposals, client accounts and renewals.
- **AI built in** (decided 2026-11-21). Normal CRM screens plus AI features, e.g. summarize a
  contact's history, draft follow-ups, score deals, answer questions about the pipeline.
- **Each visitor gets their own sandbox** (decided 2026-11-21). No sign-up: a visitor gets a
  private copy filled with sample data, can change anything, and it resets after 24 hours.
- **Same stack as the other demos** (decided 2026-11-21). Next.js + Tailwind on Vercel,
  Supabase for the database and auth, OpenAI for AI (keep the provider
  swappable).
- **v1 is sized for a 5-minute self-guided tour** (decided 2026-11-22). Anything that doesn't
  help a prospect's first look waits for v2.
- **Visitor plays one persona, Maya, Account Director** (decided 2026-11-22). Teammates appear
  only as owners of Deals and Activities. No roles or permissions in v1.
- **Core terms: Company, Contact, Deal, Proposal, Retainer, Activity** (decided 2026-11-22).
  Client and Prospect are a Company's status, derived from Retainers. See `GLOSSARY.md`.
- **Framed as a custom internal tool for one agency, not SaaS** (decided 2026-11-22). It shows
  one company's own tool with its name on it.
- **Agency: Kestrel Studio, a 12-person brand and performance agency** (decided 2026-11-22,
  pending a name clash check).
- **v1 AI features: summary, draft follow-up, ask the pipeline** (decided 2026-11-22). Deal
  scoring waits for v2: it needs batch runs and history to be trusted.
- **Nothing really sends** (decided 2026-11-22). Drafts can be edited and copied; "Log as sent"
  only records an Activity.
- **AI cap: about 30 AI actions per Sandbox per day, plus a demo-wide daily cap**
  (decided 2026-11-22). Keeps a public demo's cost bounded; same pattern as the other demos.
- **Entry: landing page with one "Open the demo" button, real session behind it, no login
  form** (decided 2026-11-22). Keeps "no sign-up" while still using real auth.
- **Desktop-first, usable on a phone** (decided 2026-11-22). Prospects review a CRM at a desk.
- **Keep the name Kestrel Studio** (decided 2026-11-22). No exact real match; easy to rename later.
- **Pipeline: New, Qualified, Discovery, Proposal sent, Negotiation, Won, Lost** (decided
  2026-11-22). Won means the Proposal was accepted and creates a Retainer.
- **A Company can hold several Retainers; each won Deal creates one** (decided 2026-11-22).
  Matches how agencies sell separate services.
- **Renewal is a kind of Deal, present in the sample data** (decided 2026-11-22). A 24-hour
  Sandbox is too short for automatic creation; Retainers ending within 60 days are flagged.
- **Proposal is a plain record with line items and a status** (decided 2026-11-22). No PDF or
  document builder in v1; Accepted moves the Deal to Won.
- **Sample data dates are relative to Sandbox creation** (decided 2026-11-22). The data always
  looks current, whenever someone visits.
- **Sample data size: ~40 Companies, 80 Contacts, 25 open Deals, 15 Retainers, ~300
  Activities, 4 Teammates** (decided 2026-11-22). Looks real, loads fast.
- **v1 screens: Home, Pipeline, Deal, Companies, Company, Retainers, Ask the pipeline panel**
  (decided 2026-11-22). No Contact pages and no task module; Deals have a Next step.
- **Database: a `crm` schema in the shared Supabase project** (decided 2026-11-22). Both free
  projects are in use; follows the `public` / `leads` / `ops` pattern.
- **Sandboxes use anonymous sign-in plus RLS** (decided 2026-11-22). See
  `docs/adr/0001-sandboxes-via-anonymous-auth-and-rls.md`.
- **Hourly pg_cron job resets expired Sandboxes, not n8n** (decided 2026-11-22). The project
  shows code, not workflows, and nothing outside the app can break the reset.
- **"Start over" button resets a Sandbox but not its AI cap** (decided 2026-11-22).
- **AI calls run in the app's server code through one AI module, `gpt-5.4-mini`**
  (decided 2026-11-22). Plain HTTP to the Responses API; `AI_PROVIDER` keeps it swappable.
- **Ask the pipeline uses tool calling over fixed read-only lookups** (decided 2026-11-22).
  Honest about how it would work on a real client's data; answers link to records.
- **A Deal can have several Proposals, one Sent at a time; Declined does not lose the Deal**
  (decided 2026-11-22). Leaves room for a revised offer.
- **Dropping a Deal on Won needs a Sent Proposal; a confirm accepts it and starts the Retainer**
  (decided 2026-11-22). Keeps Won and Retainers consistent.
- **Lost needs a Lost reason from a short list** (decided 2026-11-22). Lets Ask the pipeline
  answer "why are we losing deals?"
- **A won Renewal extends the same Retainer** (decided 2026-11-22). New end date and fee, plus
  an Activity; no second Retainer.
- **Money is USD, shown as Monthly value** (decided 2026-11-22). Agencies talk in monthly fees;
  estimated until a Proposal is sent.
- **Visitor can edit Companies, Contacts, Deals, Proposals, Activities** (decided 2026-11-22).
  Retainers only come from winning a Deal (end date editable); Teammates and Persona are fixed.
- **AI summary runs on a button and is cached until new Activity** (decided 2026-11-22).
- **Draft follow-up: one button plus an optional one-line instruction** (decided 2026-11-22).
- **Ask the pipeline is read-only and its chat is not stored** (decided 2026-11-22).
- **One visitor request = one AI action; limits live in `.env`** (decided 2026-11-22).
  `DEMO_AI_ACTIONS_PER_SANDBOX_PER_DAY=30`, `DEMO_DAILY_AI_ACTION_CAP=1000` (placeholder until
  cost per action is measured), `DEMO_SANDBOXES_PER_IP_PER_DAY=5`.
- **One database function builds a Sandbox from the Template and shifts dates**
  (decided 2026-11-22). "Start over" reuses it; the Template lives in the repo as a SQL seed.
- **Next.js 16 (App Router), Tailwind v4, shadcn/ui** (decided 2026-11-22). Matches Automations;
  shadcn added because seven screens need tables, dialogs and panels.
- **Landing page: name, one line, three points, "Open the demo", "Built by Zeki" link**
  (decided 2026-11-22).
- **Settle the look with a `/prototype` of the Pipeline and Deal screens before `/to-spec`**
  (decided 2026-11-22). Visual choices are easier to judge by seeing them.
- **Rename the folder after the spec is written, not mid-session** (decided 2026-11-22).
- **Everything runs in the app, not n8n** (decided 2026-11-22). See
  `docs/adr/0002-everything-runs-in-the-app-not-n8n.md`.
- **Home shows Maya's own work with an "Everyone" toggle; pipeline value is agency-wide**
  (decided 2026-11-22). Feels like her desk, still shows the whole business.
- **Stage can change by dropdown or a "Move to..." menu, not only drag** (decided 2026-11-22).
  Works on phones and by keyboard; same Won and Lost rules.
- **No global search in v1; Companies list has a text filter** (decided 2026-11-22). Ask the
  pipeline covers finding things.
- **Every AI action is logged to one usage table** (decided 2026-11-22). Enforces both caps and
  measures real cost per action.
- **Required tests: Sandbox isolation and AI caps; a fake AI provider in tests**
  (decided 2026-11-22). The two failures that would hurt most in a public demo.
- **Public GitHub repo once v1 works; local until then** (decided 2026-11-22). The code is the
  point, so prospects should be able to read it.
- **Deploy on Vercel at a `.vercel.app` address** (decided 2026-11-22). Custom domain later.
- **Look: Variant H "Sales desk", flat Swiss minimalism, professional blue, Plus Jakarta Sans**
  (decided 2026-11-23). Shows the whole agency at a glance, a Deal opens beside the board so a
  tour never loses its place, and it passed the accessibility checks. Prototype on branch
  `prototype/pipeline-deal-look`; logo is still a placeholder.
- **Deal cards show the Next step text on one line** (decided 2026-11-23). The board is about
  what happens next.
- **Won and Lost stay off the board; an Open / Closed switch shows them in a table**
  (decided 2026-11-23). Keeps the grid about live work while still showing Lost reasons.
- **Below ~1060px the Pipeline shows one Stage at a time with Stage tabs** (decided 2026-11-23).
  The Owner x Stage grid doesn't fit a phone.
- **One test seam: the server-side CRM module, against a local Supabase in Docker, with a fake
  AI provider** (decided 2026-11-23). Tests real RLS and auth without touching the shared live
  project. No automated UI tests in v1.
- **v1 spec written** (2026-11-23): `.scratch/kestrel-crm-v1/spec.md`.
- **The Template is a reserved Sandbox row (`is_template`), not separate tables** (decided
  2026-11-24). Every table gets Template support for free; building is one copy per table.
- **Sandbox-owned tables key on `(sandbox_id, id)`, with foreign keys that include `sandbox_id`**
  (decided 2026-11-24). Copies keep the Template's ids, and no row can point into another Sandbox.
- **Keep Next.js Cache Components on; the CRM module waits for a real request (`connection()`)**
  (decided 2026-11-24). Frames prerender; per-visitor data streams in behind Suspense.
- **Tests read local keys from `supabase status`, never `.env`, and refuse a non-local URL**
  (decided 2026-11-24). A `.env` pointing at the live project can't leak into a test run.
- **"Built by Zeki" links to https://workwithzeki.vercel.app** (decided 2026-11-24). The new
  portfolio is live there; workwithbori.cloud still shows the old one.
- **Template Company names were web-checked; 9 clashing names replaced** (decided 2026-11-24).
  Public demo, so no real business should appear in it. Details in ticket 03's comment.
- **Companies text filter runs in the CRM module, not as a database pattern** (decided
  2026-11-24). About 40 rows per Sandbox, and visitor text never reaches query syntax.
- **Forms are dialogs over server actions; a failed save keeps what was typed** (decided
  2026-11-24). React resets forms after an action, so errors carry the submitted values back.
- **Start over and new Sandboxes shift dates to "now", not to when the Sandbox was created**
  (decided 2026-11-24, refines the 2026-11-22 entry on relative dates). A Sandbox that starts
  over looks as current as a new one.
- **Sandbox limit per network is a rolling 24 hours, capped at 50 inside the database**
  (decided 2026-11-24). Simple and fair; the cap stops a direct API caller lifting the limit.
- **Cleanup deletes only this app's users: expired Sandbox owners and users tagged
  `app: kestrel-crm`** (decided 2026-11-24). The Supabase project is shared with other demos.
- **The landing page's "your Sandbox was reset" notice comes from a cookie holding the expiry
  time** (decided 2026-11-24). A visitor returning the next day has no valid sign-in left to check.
- **Next step due dates are calendar days, judged by the visitor's own time zone** (decided
  2026-11-24). The browser sets a `tz` cookie; "Overdue" and "Due today" follow Maya's calendar.
- **Sample due dates are set from the visitor's own today, when a Sandbox is built or started
  over** (decided 2026-11-24). Their day can be one ahead of or behind UTC; the database holds the
  claimed day to within one. The `tz` cookie is set on every page, so the landing page has it.
- **A Deal's link is `/deals/[id]`, which renders the Pipeline with the Deal open in a Sheet**
  (decided 2026-11-24). Back, close and shared links all work without parallel routes.
- **Only a Draft Proposal can be edited; a Sent one is fixed and a Declined one is final** (decided
  2026-11-24). It's a real offer; a change means a new version.
- **Once a Proposal is sent, the Deal's Company is fixed** (decided 2026-11-24). The offer was made
  to that Company. Same rule as a Deal with Activities.
- **Monthly values and fees are whole dollars up to $10 million; terms are 1 to 60 months** (decided
  2026-11-24). A typo can't overflow the database.
- **Every `crm` function revokes PUBLIC execute itself** (decided 2026-11-24). Postgres grants it
  by default and a per-schema default privilege can't undo that; found in review of ticket 02.
- **Won is final: a Won Deal can't change Stage, be deleted or take another Proposal** (decided
  2026-11-24). Its Retainer keeps the Deal as its history. Deleting the Company deletes all of it.
- **Winning is one database function; visitors can't set Won or Accepted or add a Retainer directly**
  (decided 2026-11-24). Triggers hold it even against a direct API call.
- **The win confirm names a Proposal version, and any other is refused** (decided 2026-11-24). Won is
  final, so a stale tab must not accept an offer nobody looked at.
- **A Retainer runs through its end date, in the visitor's calendar; "Ends soon" is still active**
  (decided 2026-11-24). A Company is a Client through that last day.
- **Won this month goes by the visitor's own day and month (`closed_on`)** (decided 2026-11-24). One
  sample Deal of Maya's is always won today, so it's never empty.
- **Sample end dates come from the Proposal's term when a Sandbox is built** (decided 2026-11-24).
  Months differ in length, so shifting both dates drifted from the term.
- **A Proposal's monthly total is capped at $10 million too** (decided 2026-11-24). It becomes the
  Retainer's fee.
- **A Retainer keeps the Owner it was won with** (decided 2026-11-24). Only its end date can change.
- **Sample text never names a month, quarter, holiday or year** (decided 2026-11-24). Dates shift with
  the Sandbox but words don't; `tests/sample-text.test.ts` enforces it.
- **A Renewal starts from its Retainer, before that ends, and a Retainer has one open at a time**
  (decided 2026-11-24). New Deal makes New business; two open Renewals would count the work twice.
- **A won Renewal's new term follows the old end date (or starts today if that passed); the new fee
  applies at once** (decided 2026-11-24). The Retainer keeps its start date and Owner.
- **A Renewal's Company is fixed** (decided 2026-11-24). It's the Company whose Retainer it renews.
- **An end date edit is refused if the date changed since it was opened** (decided 2026-11-24). A
  stale tab must not undo a won Renewal. End dates can't be set past the year 2200.
- **The win confirm says "extend the Retainer" for a Renewal** (decided 2026-11-24). Same rules as
  other wins; "start" would be wrong.
- **A Lost Deal can be reopened to any open Stage after a confirm, or won if its Proposal is accepted**
  (decided 2026-11-24). It loses its Lost reason then; the Stage it was lost from isn't kept, so its
  stepper shows none done.
- **A Deal is Lost once, on the visitor's own day** (decided 2026-11-24). A second, stale move to Lost
  is refused, so the reason and day stay true.
- **A Lost Renewal can't be reopened or won while its Retainer has another open** (decided
  2026-11-24). Keeps one Renewal per Retainer.
- **Next steps on closed Deals never count as overdue** (decided 2026-11-24). Nothing is waiting.
- **The Open / Closed choice lives in the link, like Mine / Everyone** (decided 2026-11-24). It
  survives opening a Deal and coming back.
- **Sample Activities that explain a loss sit two days before it** (decided 2026-11-24). Moments shift
  by the hour and days by the day, so the same day could end up in the wrong order.
- **The phone Pipeline starts below 1120px (`desk` breakpoint), and Sheets are full width there**
  (decided 2026-11-24, refines the ~1060px entry). The grid needs 1040px plus gutters and a scrollbar.
- **The grid and the Stage list are both rendered and CSS shows one; the picked Stage lives in the
  link** (decided 2026-11-24). No flash on load, and opening a Deal and closing it keeps your place.
- **On phones a one-line bar with the Deal's title sticks instead of the full Sheet header** (decided
  2026-11-24). The header would fill a third of the screen. It sticks from 640px up.
- **Form fields are 16px text on phones, 14px above** (decided 2026-11-24). iOS zooms the page in on
  anything smaller.
- **"Open the demo" and Start over land on Home** (decided 2026-11-24). The tour starts where Maya's
  day does.
- **Home's attention list has overdue Next steps first, longest first, then missing ones; a Next step
  without a due date isn't listed** (decided 2026-11-24). It has an action, and no date to miss.
- **Home's Retainers link to their Company** (decided 2026-11-24). It shows the Retainer and its Renewal.
- **Two sample Deals have no Next step, one of them Maya's** (decided 2026-11-24). The attention list
  shows both kinds.
- **An AI action is counted before the provider is called, so a failed one still counts** (decided
  2026-11-24). Otherwise a failing provider could be called without limit.
- **AI usage rows outlive their Sandbox, with the Sandbox id cleared** (decided 2026-11-24). The
  demo-wide limit must still count them, and cost per action has to stay measurable.
- **The database holds its own ceilings: 50 AI actions per Sandbox and 10,000 a day** (decided
  2026-11-24). The app passes the limits from `.env`; someone calling the API directly with the anon
  key could reach these, but never the provider.
- **The AI limit per Sandbox covers its whole 24 hours; the demo-wide one is per UTC day** (decided
  2026-11-24). Start over keeps the count.
- **A summary is out of date once the Company's Activities differ from the ones it covers** (decided
  2026-11-24). New, edited or deleted; compared by a fingerprint, so a backdated Activity counts too.
- **A summary is exactly three lines; a cut-off or shorter answer isn't saved** (decided 2026-11-24).
- **What reaches the provider is capped: 12,000 characters in, 800 tokens out** (decided 2026-11-24).
  Visitors can paste anything into their Sandbox.
- **OpenAI is asked not to store anything (`store: false`)** (decided 2026-11-24). Prices for the cost
  log are in `lib/ai/openai.ts`; a model not listed there logs no cost.
- **The Summary card is on the Deal Sheet too** (decided 2026-11-24). The spec's look section has it.
- **A follow-up goes to the Contact in the Deal's latest Activity that names one, or else the
  Company's first Contact** (decided 2026-11-24). Contacts have no "main" flag. It's always from Maya.
- **Follow-ups are for open Deals only** (decided 2026-11-24). A closed Deal has no Next step to move.
- **A draft lives only in the page until it's logged** (decided 2026-11-24). Closing the Deal loses it.
- **A draft uses the Deal's last 5 Activities and up to 200 characters of instruction** (decided
  2026-11-24). Keeps its cost down; Log as sent costs no AI action.
- **Logging a draft whose Contact has gone records it without the Contact** (decided 2026-11-24). The
  email was still sent; a refusal would be a dead end.
- **One question may take up to 4 calls to the AI and 12 lookups, 30,000 characters in all** (decided
  2026-11-24). It counts as one AI action, so its cost has to be held some other way.
- **The AI names records by short names ("D1"), and the app puts in the real name and link** (decided
  2026-11-24). It can't invent a record, and long ids cost tokens.
- **Ask the pipeline gets the last 4 answered questions, each answer up to 1,500 characters** (decided
  2026-11-24). Enough for "and the last one?".
- **The chat lives in the app frame: it survives moving around, and goes on reload, Start over, a new
  Sandbox or Clear chat** (decided 2026-11-24). It's stored nowhere.
- **A Deal's Sheet has its own "Ask the pipeline" button** (decided 2026-11-24). It covers the top bar.
- **Start over locks the Sandbox but gives way to a save in progress, and retries** (decided
  2026-11-24). A plain lock deadlocked with saves that had already locked a Deal.
- **The live database is set up by pasting one generated SQL file into the SQL Editor** (decided
  2026-11-24). There's no CLI access to the shared project; it's one transaction, undone if anything
  outside `crm` would change.
- **The service key isn't set on Vercel** (decided 2026-11-24). No request code uses it.
- **The GitHub repo starts private and goes public once the live tour passes** (decided 2026-11-24,
  refines the 2026-11-22 entry). Vercel needs a repo before the tour can run.
- **The live demo uses Supabase's publishable key** (decided 2026-11-24). The old anon key is being
  dropped by the end of 2026. The variable keeps its name, `SUPABASE_ANON_KEY`.
- **Live anonymous sign-ins: 300 an hour, CAPTCHA off** (decided 2026-11-24). They all come from
  Vercel's servers, which can't answer a CAPTCHA; each network is limited by this app.
- **The live daily AI cap starts at 100** (decided 2026-11-24). Until real cost per action is measured.
- **The live daily AI cap is 300** (decided 2026-11-24). Measured: about
  $0.0026 a question, $0.001 or less for a summary or draft, so about $0.70 for a full day.
- **Vercel functions run in Seoul (`icn1`), next to the database** (decided 2026-11-24). In
  Washington, the default, a page took 1.2 to 2 seconds; here 0.3 to 0.75.
- **Vercel Authentication leaves the production address open** (decided 2026-11-24). Otherwise every
  visitor is asked to sign in to Vercel.
- **Ask the pipeline's lookups take exact days, and the prompt gives this, next and last month's** (decided
  2026-11-24). With a number of days, "next month" became 31 days and missed a Retainer. No days means
  no limit: told to give some, it answered "why are we losing Deals?" for last month only.
- **A linked record's name is shown once** (decided 2026-11-24). The real model also writes it beside
  the link.
- **Look: "Ink and teal"** (decided 2026-12-04, replaces Variant H "Sales desk"). Warm off-white paper,
  near-black ink, one deep teal accent, amber only for things running out; Geist with Geist Mono for
  labels and figures. A blue link on every name read as noise; record names are now ink, teal on hover.
- **Stage colors are one ramp from stone to deep teal** (decided 2026-12-04). They read in Stage order;
  the name is always beside the color.
- **From 1536px (`wide`) the nav is a left sidebar with Ask, the Sandbox line and Maya; below that the
  top bar stays** (decided 2026-12-04). At 1440 a sidebar squeezed the Owner x Stage grid's cards.
- **The Sandbox line moves to the sidebar from `wide` up** (decided 2026-12-04). It repeated under every
  title; below `wide` it stays under the title.
- **The landing page is static HTML from the design-taste kit, served by `app/route.ts`** (decided
  2026-12-04, replaces the three-point landing). `app/landing.html` is the page; the kit's runtime is
  copied into `public/assets/`, the app screenshots it shows are in `public/landing/`. React would
  fight the kit's scripts during hydration, so the route reads the file and swaps only the line under
  the hero's button (and the button words for a live Sandbox). Its button is "Try the demo", a form
  POST to `app/demo/open/route.ts`, which opens the Sandbox and lands on Home.

## Open questions
- A proper logo mark (the prototype's is a placeholder).
- Renaming the local folder, still `Big Test`.

## Live
- **Address:** https://kestrel-studio-crm.vercel.app (Vercel project `kestrel-studio-crm`, team
  "Work with Zeki"; GitHub repo `boriborexequiel24-AM/kestrel-studio-crm`).
- **Database:** `crm` in the shared Supabase project (Seoul, `ap-northeast-2`).
- **Deploying the app:** a push to `main` deploys it. Environment variables and the function region are
  in Vercel and only apply after a redeploy.
  `OPENAI_API_KEY` is a Secret there; a local `.env` never reaches it.
- **Changing the database:** run the new migration file in the Supabase SQL Editor, in name order and
  before the code that needs it is pushed. Run `supabase/live/verify.sql` and `npm run live:check` after.
  `setup.sql` was for the first time only.
- **Costs and limits:** `supabase/live/cost.sql` shows the real cost per AI action.

## Tech stack
- **App:** Next.js 16.4 (App Router, Turbopack, Cache Components), React 19, Tailwind v4,
  shadcn/ui (Radix), lucide icons. Deployed on Vercel.
- **Database and auth:** Supabase (`@supabase/ssr`), local stack via Supabase CLI 3.3 in Docker.
- **AI:** OpenAI API behind `lib/ai` (fake provider for tests and local dev).
- **Tests:** Vitest 5 against the local Supabase stack.
- Next.js 16 differs from older versions: read `AGENTS.md` and `node_modules/next/dist/docs/`.

## Structure
- `app/` : routes. `route.ts` serves the landing page (`app/landing.html`), `demo/open/route.ts`
  opens a Sandbox; `(app)/` holds the signed-in screens and the app frame layout; `actions.ts` has
  Start over.
- `components/app/` : app frame (top bar, nav, logo, page header). `components/ui/` : shadcn.
- `lib/crm/` : the CRM module, the one seam for data (`index.ts`), and `server.ts` to get it in
  a request (`getCrm`, `requireLiveSandbox`).
- `lib/ai/` : AI provider interface, OpenAI and fake adapters, `AI_PROVIDER` switch. Limits are in
  `lib/crm/ai.ts`, prompts in `lib/crm/prompts.ts`.
- `lib/supabase/` : the visitor's cookie-based Supabase client.
- `lib/database.types.ts` : generated from the local database (`npm run db:types`).
- `proxy.ts` : refreshes the Supabase session on each request.
- `supabase/migrations/` : the `crm` schema. `supabase/seeds/template.sql` : the Template.
- `tests/` : CRM module tests; `tests/support/` has the visitor helpers.

## Commands
- `npm run db:start` / `npm run db:stop` : local Supabase stack (Docker Desktop must be running).
- `npm run db:reset` : rebuild the local database from migrations and the Template seed.
- `npm run db:types` : regenerate `lib/database.types.ts` after a migration.
- `npm run dev` : app on http://localhost:3000 (needs `.env`, see `.env.example`).
- `npm test` : all tests (needs the local stack running). `npx vitest run tests/<file>` for one.
- `npm run typecheck`, `npm run lint`, `npm run build`.
- `npm run live:sql` : writes `supabase/live/setup.sql` for a first go-live. `preflight.sql`, `verify.sql`
  and `cost.sql` next to it only read. `npm run live:check` : checks the live project with the public
  key in `.env.live` (opens two Sandboxes there).
- Local `supabase/config.toml` keeps analytics off: on Windows it needs Docker's daemon on
  unencrypted TCP.

## Conventions
- Only fake sample data. Never commit secrets; use `.env` and `.env.example`.
- Write every decision in the Decisions section with a date and a one-line reason.
- Never use em dashes in anything written for this project.

## Agent skills

### Issue tracker

Local markdown: specs and tickets live as files under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default roles (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`), recorded on a `Status:` line in each ticket. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Notes
- Platform: Windows 11 (PowerShell / Git Bash).
- Git repo initialized 2026-11-22 (branch `main`). Remote `origin` is on GitHub.
