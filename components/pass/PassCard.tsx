import { isValidPass, type PassData } from "@/lib/pass/types";

const inr = (n: number) => (n === 0 ? "Free" : `₹${n.toLocaleString("en-IN")}`);
const STATUS: Record<PassData["status"], { label: string; tone: string }> = {
  paid: { label: "Paid · valid", tone: "bg-mint" },
  partially_refunded: { label: "Valid (some events refunded)", tone: "bg-mint" },
  pending: { label: "Payment pending", tone: "bg-butter" },
  refund_processing: { label: "Refund in progress · not valid", tone: "bg-blush" },
  refunded: { label: "Refunded · not valid", tone: "bg-blush" },
  failed: { label: "Payment failed", tone: "bg-blush" },
  expired: { label: "Expired · not paid", tone: "bg-blush" },
};

/** Ticket-style pass: QR, code, holder, events. `qr` is an SVG string we generated from our own URL. */
export function PassCard({ pass, qr }: { pass: PassData; qr: string }) {
  const s = STATUS[pass.status];
  const valid = isValidPass(pass);
  return (
    <article className="overflow-hidden rounded-[2rem] border-2 border-ink bg-paper">
      {pass.demo && <p className="bg-pink px-4 py-2 text-center text-sm font-bold text-paper">Sample pass, not a real registration</p>}
      {pass.paidVia?.startsWith("TEST") && (
        <p className="bg-pink px-4 py-2 text-center text-sm font-bold text-paper">Test registration · no payment taken</p>
      )}
      <header className="bg-sun px-6 py-5">
        <p className="font-display text-3xl">
          Techithon<span className="text-pink">&apos;</span>27
        </p>
        <p className="mt-1 text-sm font-semibold">Atharva University, Mumbai</p>
      </header>

      <div className="flex flex-col items-center px-6 pt-6">
        <span className={`pill min-h-8 px-3 text-sm ${s.tone}`}>{s.label}</span>
        <div
          className={`mt-4 w-full max-w-64 rounded-[1.5rem] border-2 border-ink bg-white p-3 [&_svg]:block [&_svg]:h-auto [&_svg]:w-full ${valid ? "" : "opacity-30 grayscale"}`}
          role="img"
          aria-label={`QR code for pass ${pass.code}`}
          dangerouslySetInnerHTML={{ __html: qr }}
        />
        <p className="mt-3 font-mono text-xl font-bold tracking-[0.2em]">{pass.code}</p>
        {pass.pin && (
          <p className="mt-2 rounded-full bg-paper-dark px-4 py-1 text-sm">
            Door PIN <b className="font-mono tracking-[0.2em]">{pass.pin}</b>
            <span className="text-muted"> · only if the QR won&apos;t scan</span>
          </p>
        )}
        <p className="mt-1 text-center text-sm text-muted">
          {pass.teammateOf
            ? "Teammate pass: show it at your team event's venue. It works there once. Keep your PIN to yourself."
            : "Show this at each event venue, once per event. Screenshots work too. Keep your PIN to yourself."}
        </p>
      </div>

      <dl className="mx-6 mt-6 grid grid-cols-2 gap-3 border-t-2 border-ink/10 pt-4">
        <div>
          <dt className="mono-sm uppercase text-muted">Name</dt>
          <dd className="font-semibold">{pass.name}</dd>
        </div>
        <div className="text-right">
          <dt className="mono-sm uppercase text-muted">{pass.teammateOf ? "Captain" : "College"}</dt>
          <dd className="font-semibold">{pass.teammateOf ?? pass.college}</dd>
        </div>
      </dl>

      <section className="mx-6 mt-5 pb-6">
        <h2 className="mono-sm uppercase text-muted">Your events</h2>
        <ul className="mt-1">
          {pass.items.map((i) => (
            <li key={i.name} className={`flex justify-between gap-3 border-t border-ink/15 py-3 ${i.refunded ? "opacity-50" : ""}`}>
              <span>
                <span className={`font-bold ${i.refunded ? "line-through" : ""}`}>{i.name}</span>
                <span className="block text-sm text-muted">
                  {i.slot}
                  {i.team ? ` · Team ${i.team} (${i.players})` : ""}
                  {i.refunded ? " · refunded" : ""}
                </span>
              </span>
              {!pass.teammateOf && <span className="font-bold tabular-nums">{inr(i.amount)}</span>}
            </li>
          ))}
        </ul>
        {pass.teammateOf ? (
          <p className="border-t-2 border-dashed border-ink pt-3 text-lg font-black">
            Paid by {pass.teammateOf}
            {pass.paidVia && <span className="ml-1 text-sm font-normal text-muted">via {pass.paidVia}</span>}
          </p>
        ) : (
          <p className="flex justify-between border-t-2 border-dashed border-ink pt-3 text-lg font-black">
            <span>
              Paid{pass.paidVia && <span className="ml-1 text-sm font-normal text-muted">via {pass.paidVia}</span>}
            </span>
            <span className="tabular-nums">{inr(pass.total)}</span>
          </p>
        )}
      </section>
    </article>
  );
}
