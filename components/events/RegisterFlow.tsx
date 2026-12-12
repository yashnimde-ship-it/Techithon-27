"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { PassReview, StepBar } from "./PassReview";
import { ResendPass } from "./ResendPass";
import { bySlug, clashes } from "@/lib/events/catalog";
import { cart, cartTotal, lineTotal, rupees, useCart } from "@/lib/events/cart";
import { clearDraft, setDraft, useDraft } from "@/lib/events/draft";
import { YEARS, checkDetails, checkTeams, cleanPhone, teamLines, type Draft, type Errors, type Member } from "@/lib/events/validate";

const TITLES = ["Your pass", "Your details", "Your team", "Pay"];

/** /register: pick → details → team (only if a team event is in the pass) → pay. */
export function RegisterFlow() {
  const lines = useCart();
  const draft = useDraft();
  const [step, setStep] = useState(0);
  const teams = teamLines(lines);
  const hasClash = lines.some((l) => lines.some((o) => clashes(bySlug(l.slug)!, bySlug(o.slug)!)));

  // Browser back/forward moves between steps
  useEffect(() => {
    const onPop = (e: PopStateEvent) => setStep(typeof e.state?.step === "number" ? e.state.step : 0);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  const go = (n: number) => {
    setStep(n);
    window.history.pushState({ step: n }, "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Never sit on a later step with an empty pass (e.g. after removing everything)
  const at = lines.length ? step : 0;
  const detailsOk = Object.keys(checkDetails(draft)).length === 0;
  const teamsOk = Object.keys(checkTeams(draft, lines)).length === 0;
  const reachable = (n: number) =>
    n === 0 || (lines.length > 0 && !hasClash && (n === 1 || (detailsOk && (n === 2 ? teams.length > 0 : teamsOk))));

  return (
    <main className="mx-auto max-w-[72rem] px-4 pb-24 pt-24 sm:px-8 sm:pt-28">
      <StepBar at={at} skipTeam={teams.length === 0} onPick={(n) => reachable(n) && go(n)} canGo={reachable} />
      <h1 className="font-display mt-6 text-[clamp(2.75rem,8vw,6rem)]">{TITLES[at]}</h1>

      {at === 0 && <PassReview onNext={hasClash ? undefined : () => go(1)} />}
      {at === 1 && <Details draft={draft} onBack={() => go(0)} onNext={() => go(teams.length ? 2 : 3)} />}
      {at === 2 && <Teams draft={draft} onBack={() => go(1)} onNext={() => go(3)} />}
      {at === 3 && <Pay draft={draft} onBack={() => go(teams.length ? 2 : 1)} onEdit={go} />}
      {at === 0 && <ResendPass />}
    </main>
  );
}

/* ── Step 2: details ─────────────────────────────────────────────────────────── */

function Details({ draft, onBack, onNext }: { draft: Draft; onBack: () => void; onNext: () => void }) {
  const [tried, setTried] = useState(false);
  const errors = tried ? checkDetails(draft) : {};
  return (
    <form
      noValidate
      className="mt-8 grid max-w-2xl gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        const errs = checkDetails(draft);
        if (Object.keys(errs).length) {
          document.getElementById(`f-${Object.keys(errs)[0]}`)?.focus();
          return;
        }
        setDraft({ phone: cleanPhone(draft.phone), name: draft.name.trim(), email: draft.email.trim().toLowerCase() });
        onNext();
      }}
    >
      <Field id="name" label="Full name" error={errors.name}>
        <input id="f-name" autoComplete="name" maxLength={80} value={draft.name} onChange={(e) => setDraft({ name: e.target.value })} className="field" placeholder="Riya Patil" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="email" label="Email" hint="Your QR pass is sent here" error={errors.email}>
          <input id="f-email" type="email" inputMode="email" autoComplete="email" maxLength={120} value={draft.email} onChange={(e) => setDraft({ email: e.target.value })} className="field" placeholder="riya@gmail.com" />
        </Field>
        <Field id="phone" label="Mobile number" hint="For event-day updates" error={errors.phone}>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-muted">+91</span>
            <input id="f-phone" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={14} value={draft.phone} onChange={(e) => setDraft({ phone: e.target.value })} className="field pl-13" placeholder="98765 43210" />
          </div>
        </Field>
      </div>
      <Field id="college" label="College" error={errors.college}>
        <input id="f-college" autoComplete="organization" maxLength={120} value={draft.college} onChange={(e) => setDraft({ college: e.target.value })} className="field" placeholder="Your college name" />
        {draft.college !== "Atharva University" && (
          <button type="button" onClick={() => setDraft({ college: "Atharva University" })} className="pill mt-2 min-h-8 bg-butter px-3 text-sm">
            I&apos;m from Atharva University
          </button>
        )}
      </Field>
      <Field id="year" label="Year" error={errors.year}>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby="l-year">
          {YEARS.map((y, i) => (
            <button
              key={y}
              id={i === 0 ? "f-year" : undefined}
              type="button"
              role="radio"
              aria-checked={draft.year === y}
              onClick={() => setDraft({ year: y })}
              className="pill min-h-10 border-2 border-ink bg-paper px-3.5 text-sm aria-checked:bg-ink aria-checked:text-paper"
            >
              {y}
            </button>
          ))}
        </div>
      </Field>
      <Nav onBack={onBack} next="Continue" />
    </form>
  );
}

/* ── Step 3: team ────────────────────────────────────────────────────────────── */

function Teams({ draft, onBack, onNext }: { draft: Draft; onBack: () => void; onNext: () => void }) {
  const lines = useCart();
  const [tried, setTried] = useState(false);
  const errors: Errors = tried ? checkTeams(draft, lines) : {};

  const update = (slug: string, fn: (t: { team: string; members: Member[] }) => { team: string; members: Member[] }) =>
    setDraft((d) => ({ teams: { ...d.teams, [slug]: fn(d.teams[slug] ?? { team: "", members: [] }) } }));

  return (
    <form
      noValidate
      className="mt-8 grid max-w-3xl gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (Object.keys(checkTeams(draft, lines)).length) return;
        onNext();
      }}
    >
      <p className="max-w-xl text-muted">
        You&apos;re the captain and pay once for the team. Add each teammate&apos;s name, email and mobile: they get their own QR
        pass by email after you pay, valid at their team event.
      </p>
      {teamLines(lines).map(({ event, option }) => {
        const t = draft.teams[event.slug] ?? { team: "", members: [] };
        const slots = option.players.max - 1;
        const rows: Member[] = Array.from({ length: Math.max(t.members.length, option.players.min - 1, 1) }, (_, i) => t.members[i] ?? { name: "", email: "", phone: "" });
        return (
          <fieldset key={event.slug} className="min-w-0 rounded-[2rem] border-2 border-ink p-5 sm:p-6">
            <legend className="px-2 font-condensed text-3xl">{event.name}</legend>
            <p className="mono-sm -mt-1 uppercase text-muted">
              {option.label} · {rupees(option.price)} for the whole team
            </p>
            <Field id={`${event.slug}.team`} label="Team name" error={errors[`${event.slug}.team`]} className="mt-4">
              <input id={`f-${event.slug}.team`} maxLength={60} value={t.team} onChange={(e) => update(event.slug, (x) => ({ ...x, team: e.target.value }))} className="field" placeholder="Null Pointers" />
            </Field>

            <div className="mt-4 space-y-3">
              <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-0.5 rounded-[1.25rem] bg-mint/40 px-4 py-3 text-sm">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-paper">1</span>
                <span className="min-w-0 flex-1 truncate font-semibold">{draft.name || "You"} · captain</span>
                <span className="truncate text-muted">{draft.email}</span>
              </div>
              {rows.map((m, i) => (
                <div key={i} className="grid grid-cols-[2rem_1fr] items-start gap-3">
                  <span className="mt-1.5 grid size-8 place-items-center rounded-full bg-paper-dark text-sm font-bold">{i + 2}</span>
                  <div className="grid gap-2 sm:grid-cols-[1fr_1fr_11rem]">
                    <Field id={`${event.slug}.${i}.name`} label={`Player ${i + 2} name`} srLabel error={errors[`${event.slug}.${i}.name`]}>
                      <input value={m.name} maxLength={80} placeholder={`Player ${i + 2} name${i + 1 < option.players.min ? "" : " (optional)"}`} className="field" onChange={(e) => update(event.slug, (x) => ({ ...x, members: setAt(rows, i, { ...m, name: e.target.value }) }))} />
                    </Field>
                    <Field id={`${event.slug}.${i}.email`} label={`Player ${i + 2} email`} srLabel error={errors[`${event.slug}.${i}.email`]}>
                      <input value={m.email} type="email" inputMode="email" maxLength={120} placeholder="Their email" className="field" onChange={(e) => update(event.slug, (x) => ({ ...x, members: setAt(rows, i, { ...m, email: e.target.value }) }))} />
                    </Field>
                    <Field id={`${event.slug}.${i}.phone`} label={`Player ${i + 2} mobile`} srLabel error={errors[`${event.slug}.${i}.phone`]}>
                      <input value={m.phone ?? ""} type="tel" inputMode="numeric" autoComplete="off" maxLength={14} placeholder="Their mobile" className="field" onChange={(e) => update(event.slug, (x) => ({ ...x, members: setAt(rows, i, { ...m, phone: e.target.value }) }))} />
                    </Field>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {rows.length < slots && (
                <button type="button" onClick={() => update(event.slug, (x) => ({ ...x, members: [...rows, { name: "", email: "", phone: "" }] }))} className="pill min-h-9 border-2 border-ink bg-paper px-3 text-sm">
                  + Add player
                </button>
              )}
              {rows.length > Math.max(option.players.min - 1, 1) && (
                <button type="button" onClick={() => update(event.slug, (x) => ({ ...x, members: rows.slice(0, -1) }))} className="pill min-h-9 bg-transparent px-2 text-sm underline underline-offset-4">
                  Remove last
                </button>
              )}
              <span className="mono-sm text-muted">
                {option.players.min}–{option.players.max} players incl. you
              </span>
            </div>
            {errors[`${event.slug}.members`] && <p role="alert" className="mt-2 text-sm font-semibold text-cherry">{errors[`${event.slug}.members`]}</p>}
          </fieldset>
        );
      })}
      <Nav onBack={onBack} next="Continue" />
    </form>
  );
}

const setAt = <T,>(arr: T[], i: number, v: T) => arr.map((x, j) => (j === i ? v : x));

/* ── Step 4: pay ─────────────────────────────────────────────────────────────── */

function Pay({ draft, onBack, onEdit }: { draft: Draft; onBack: () => void; onEdit: (n: number) => void }) {
  const lines = useCart();
  const [state, setState] = useState<{ busy: boolean; msg?: string; tone?: "info" | "error"; testMode?: boolean }>({ busy: false });
  const router = useRouter();
  const total = cartTotal(lines);

  const pay = async (test = false) => {
    if (!draft.agreed) {
      setState({ busy: false, msg: "Tick the box to accept the event rules and refund policy.", tone: "error" });
      return;
    }
    setState((s) => ({ busy: true, testMode: s.testMode }));
    const r = await fetch("/api/register/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ lines, draft, test }),
    }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    if (!r) return setState({ busy: false, msg: "No connection. Check your internet and try again.", tone: "error" });
    if (r.ok && d.token) {
      // Registered: open the real pass page, then forget the cart and form on this device
      sessionStorage.setItem("techithon27:emailed", d.emailed ? "1" : String(d.emailError ?? "0"));
      router.push(`/pass/${d.token}?new=1`);
      cart.clear();
      clearDraft();
      return;
    }
    if (r.status === 503 && !test) return setState({ busy: false, msg: d.error, tone: "info", testMode: Boolean(d.testMode) });
    if (!r.ok) return setState((s) => ({ busy: false, msg: d.error ?? "Something went wrong. Try again.", tone: "error", testMode: s.testMode }));
    setState({ busy: false, msg: "Opening payment…", tone: "info" }); // Razorpay checkout hooks in here (Day 5a)
  };

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-4">
        <Summary title="Your details" onEdit={() => onEdit(1)}>
          <p className="font-semibold">{draft.name}</p>
          <p className="text-sm text-muted">
            {draft.email} · +91 {cleanPhone(draft.phone)}
          </p>
          <p className="text-sm text-muted">
            {draft.college} · {draft.year}
          </p>
        </Summary>
        <Summary title="Events" onEdit={() => onEdit(0)}>
          <ul className="space-y-2">
            {lines.map((l) => {
              const e = bySlug(l.slug)!;
              const t = draft.teams[l.slug];
              const players = t ? 1 + t.members.filter((m) => m.name.trim()).length : 1;
              return (
                <li key={l.slug} className="flex justify-between gap-3">
                  <span>
                    <span className="font-semibold">{e.name}</span>
                    <span className="block text-sm text-muted">
                      {t?.team ? `${t.team} · ${players} players` : "Solo"} · Day {e.day}
                    </span>
                  </span>
                  <span className="font-bold tabular-nums">{rupees(lineTotal(l))}</span>
                </li>
              );
            })}
          </ul>
        </Summary>
      </div>

      <aside className="h-fit rounded-[2rem] bg-sun p-5 lg:sticky lg:top-24">
        <p className="mono-sm uppercase">To pay</p>
        <p className="mt-1 text-5xl font-black tabular-nums">{rupees(total)}</p>
        <p className="mt-2 text-sm">UPI, cards and netbanking via Razorpay. Your seat is held for 15 minutes while you pay.</p>
        <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-[1.25rem] bg-paper/70 p-3 text-sm">
          <input type="checkbox" checked={draft.agreed} onChange={(e) => setDraft({ agreed: e.target.checked })} className="mt-0.5 size-5 accent-[var(--ink)]" />
          <span>
            I accept the event rules and the refund policy: refunds only if an event is cancelled, back to the original payment
            method in 5–10 working days.
          </span>
        </label>
        <button type="button" onClick={() => pay()} disabled={state.busy} className="split split--ink split--lg mt-4 w-full">
          <span className="flex-1 justify-center">{state.busy ? "Checking…" : total === 0 ? "Confirm registration" : `Pay ${rupees(total)}`}</span>
          <span aria-hidden="true">→</span>
        </button>
        {state.msg && (
          <p role={state.tone === "error" ? "alert" : "status"} className={`mt-3 rounded-[1.25rem] p-3 text-sm font-semibold ${state.tone === "error" ? "bg-blush text-cherry" : "bg-paper"}`}>
            {state.msg}
          </p>
        )}
        {state.testMode && (
          <div className="mt-3 rounded-[1.25rem] border-2 border-dashed border-ink p-3">
            <p className="text-sm font-bold">Test mode is on</p>
            <p className="mt-1 text-xs">Saves a real registration marked TEST, emails the QR pass to {draft.email || "you"} and opens it. No money is taken.</p>
            <button type="button" onClick={() => pay(true)} disabled={state.busy} className="pill mt-2 min-h-10 w-full bg-ink text-paper">
              {state.busy ? "Registering…" : "Register without paying (test)"}
            </button>
          </div>
        )}
        <button type="button" onClick={onBack} className="pill mt-3 bg-transparent px-0 text-sm underline underline-offset-4">
          ← Back
        </button>
      </aside>
    </div>
  );
}

/* ── Bits ───────────────────────────────────────────────────────────────────── */

function Field({
  id,
  label,
  hint,
  error,
  srLabel,
  className = "",
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  srLabel?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label id={`l-${id}`} htmlFor={`f-${id}`} className={srLabel ? "sr-only" : "mb-1.5 flex items-baseline justify-between gap-3"}>
        <span className="mono-label">{label}</span>
        {hint && !srLabel && <span className="text-xs text-muted">{hint}</span>}
      </label>
      <div className={error ? "[&_.field]:border-cherry" : ""}>{children}</div>
      {error && (
        <p role="alert" className="mt-1.5 text-sm font-semibold text-cherry">
          {error}
        </p>
      )}
    </div>
  );
}

function Nav({ onBack, next }: { onBack: () => void; next: string }) {
  return (
    <div className="mt-2 flex items-center justify-between gap-3 border-t-2 border-ink/10 pt-5">
      <button type="button" onClick={onBack} className="pill border-2 border-ink bg-paper">
        ← Back
      </button>
      <button type="submit" className="split split--ink split--lg">
        <span>{next}</span>
        <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}

function Summary({ title, onEdit, children }: { title: string; onEdit: () => void; children: ReactNode }) {
  return (
    <section className="rounded-[2rem] border-2 border-ink p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="mono-sm uppercase text-muted">{title}</h2>
        <button type="button" onClick={onEdit} className="text-sm font-semibold underline underline-offset-4">
          Edit
        </button>
      </div>
      {children}
    </section>
  );
}

