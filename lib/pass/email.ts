import "server-only";
import { passUrl, qrPng } from "./qr";
import type { Mail } from "./mailer";
import type { PassData } from "./types";

/**
 * The pass email. Table layout + inline styles because email apps ignore most CSS.
 * The QR is attached inline (cid) because Gmail blocks data: images.
 * Colours are the Fest Pop tokens; fonts fall back to Arial (email apps can't load Archivo).
 */
const C = { paper: "#fffbf2", paperDark: "#f4ede0", ink: "#17131c", muted: "#6f6877", sun: "#ffc93c", mint: "#3fd394", pink: "#ff2e8b" };
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const inr = (n: number) => (n === 0 ? "Free" : `₹${n.toLocaleString("en-IN")}`);

export async function passEmail(pass: PassData, origin: string): Promise<Mail> {
  const url = passUrl(origin, pass.token);
  const png = await qrPng(url);
  const first = pass.name.split(" ")[0];

  const rows = pass.items
    .map(
      (i) => `
      <tr>
        <td style="padding:12px 0;border-top:1px solid #17131c22;font:700 16px Arial,sans-serif;color:${C.ink}">
          ${esc(i.name)}
          <div style="font:400 13px Arial,sans-serif;color:${C.muted};margin-top:3px">
            ${esc(i.slot)} · ${i.mode === "Online" ? "Online" : esc(i.venue === "TBA" ? "Venue TBA" : i.venue)}${i.team ? ` · Team ${esc(i.team)} (${i.players})` : ""}
          </div>
        </td>
        <td align="right" style="padding:12px 0;border-top:1px solid #17131c22;font:700 15px Arial,sans-serif;color:${C.ink};white-space:nowrap">${pass.teammateOf ? "" : inr(i.amount)}</td>
      </tr>`,
    )
    .join("");

  const html = `<!doctype html>
<html><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:${C.paperDark}">
<div style="display:none;max-height:0;overflow:hidden">Your TECHITHON'27 pass ${esc(pass.code)}. Show the QR at each event venue.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.paperDark};padding:24px 12px">
<tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:${C.paper};border:2px solid ${C.ink};border-radius:28px;overflow:hidden">
    ${pass.demo ? `<tr><td style="background:${C.pink};color:#fff;font:700 13px Arial,sans-serif;text-align:center;padding:8px">TEST EMAIL · sample pass, not a real registration</td></tr>` : ""}
    <tr><td style="background:${C.sun};padding:24px 28px">
      <div style="font:900 30px Arial Black,Arial,sans-serif;letter-spacing:-1px;color:${C.ink}">TECHITHON<span style="color:${C.pink}">'</span>27</div>
      <div style="font:700 14px Arial,sans-serif;color:${C.ink};margin-top:4px">Atharva University, Mumbai</div>
    </td></tr>
    <tr><td style="padding:28px 28px 8px">
      <div style="font:900 26px Arial,sans-serif;color:${C.ink}">You're in, ${esc(first)}!</div>
      <div style="font:400 15px/1.5 Arial,sans-serif;color:${C.muted};margin-top:6px">${
        pass.teammateOf
          ? `${esc(pass.teammateOf)} registered you as a teammate. Show this QR at your team event's venue: it works there once, and only for the events below.`
          : "Campus entry is free. Show this QR at each event venue: it's scanned once per event you registered for."
      }</div>
    </td></tr>
    <tr><td align="center" style="padding:16px 28px">
      <table role="presentation" cellpadding="0" cellspacing="0" style="background:#fff;border:2px solid ${C.ink};border-radius:24px">
        <tr><td style="padding:16px"><img src="cid:pass-qr" width="220" height="220" alt="QR code for pass ${esc(pass.code)}" style="display:block;width:220px;height:220px"></td></tr>
        <tr><td align="center" style="padding:0 16px 14px;font:700 18px 'Courier New',monospace;letter-spacing:2px;color:${C.ink}">${esc(pass.code)}</td></tr>${
          pass.pin
            ? `
        <tr><td align="center" style="padding:0 16px 14px;font:400 13px Arial,sans-serif;color:${C.muted}">Door PIN <b style="font:700 15px 'Courier New',monospace;letter-spacing:2px;color:${C.ink}">${esc(pass.pin)}</b><br>Only needed if the QR won't scan. Keep it to yourself.</td></tr>`
            : ""
        }
      </table>
    </td></tr>
    <tr><td style="padding:8px 28px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        <tr><td style="font:700 12px Arial,sans-serif;letter-spacing:1px;color:${C.muted};padding-bottom:4px">NAME</td><td align="right" style="font:700 12px Arial,sans-serif;letter-spacing:1px;color:${C.muted};padding-bottom:4px">${pass.teammateOf ? "CAPTAIN" : "COLLEGE"}</td></tr>
        <tr><td style="font:700 15px Arial,sans-serif;color:${C.ink}">${esc(pass.name)}</td><td align="right" style="font:700 15px Arial,sans-serif;color:${C.ink}">${esc(pass.teammateOf ?? pass.college)}</td></tr>
      </table>
    </td></tr>
    <tr><td style="padding:16px 28px 0">
      <div style="font:700 12px Arial,sans-serif;letter-spacing:1px;color:${C.muted};padding-bottom:4px">YOUR EVENTS</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}
        <tr><td style="padding:14px 0;border-top:2px dashed ${C.ink};font:900 18px Arial,sans-serif;color:${C.ink}">${pass.teammateOf ? `Paid by ${esc(pass.teammateOf)}` : "Paid"}${pass.paidVia ? ` <span style="font:400 13px Arial,sans-serif;color:${C.muted}">via ${esc(pass.paidVia)}</span>` : ""}</td>
            <td align="right" style="padding:14px 0;border-top:2px dashed ${C.ink};font:900 18px Arial,sans-serif;color:${C.ink}">${pass.teammateOf ? "" : inr(pass.total)}</td></tr>
      </table>
    </td></tr>
    <tr><td align="center" style="padding:12px 28px 28px">
      <a href="${url}" style="display:inline-block;background:${C.ink};color:${C.paper};font:700 15px Arial,sans-serif;text-decoration:none;padding:14px 26px;border-radius:999px">Open my pass</a>
      <div style="font:400 13px/1.5 Arial,sans-serif;color:${C.muted};margin-top:14px">Teammates get their own pass by email. Lost this email? <a href="${esc(origin.replace(/\/$/, ""))}/register#resend" style="color:${C.ink}">Resend my pass</a> with your email address.</div>
    </td></tr>
  </table>
  <div style="font:400 12px Arial,sans-serif;color:${C.muted};margin-top:14px">TECHITHON'27 · Atharva University, Mumbai</div>
</td></tr></table>
</body></html>`;

  const text = [
    `You're in, ${first}! Your TECHITHON'27 pass: ${pass.code}`,
    pass.demo ? "(TEST EMAIL: sample pass, not a real registration)" : "",
    "",
    pass.teammateOf ? `${pass.teammateOf} registered you as a teammate. This pass works once at your team event's venue.` : "",
    ...pass.items.map((i) => `- ${i.name} · ${i.slot}${i.team ? ` · Team ${i.team}` : ""}${pass.teammateOf ? "" : ` · ${inr(i.amount)}`}`),
    pass.teammateOf ? `Paid by ${pass.teammateOf}` : `Paid: ${inr(pass.total)}`,
    "",
    `Show your QR at each event venue (once per event): ${url}`,
    pass.pin ? `Door PIN (only if the QR won't scan, keep it to yourself): ${pass.pin}` : "",
    `Lost this email? Resend your pass: ${origin.replace(/\/$/, "")}/register#resend`,
  ].join("\n");

  return {
    to: pass.email,
    subject: `${pass.demo ? "[TEST] " : ""}Your TECHITHON'27 pass · ${pass.code}`,
    html,
    text,
    attachments: [{ filename: `${pass.code}-qr.png`, content: png, cid: "pass-qr", contentType: "image/png" }],
  };
}
