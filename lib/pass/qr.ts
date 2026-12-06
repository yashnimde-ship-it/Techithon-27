import "server-only";
import QRCode from "qrcode";

/** The QR holds a link to the pass page; the door scanner reads the token from it. */
export const passUrl = (origin: string, token: string) => `${origin.replace(/\/$/, "")}/pass/${token}`;

const opts = { errorCorrectionLevel: "M" as const, margin: 1, color: { dark: "#17131c", light: "#ffffff" } };

export const qrPng = (text: string) => QRCode.toBuffer(text, { ...opts, type: "png", width: 480 });
export const qrSvg = (text: string) => QRCode.toString(text, { ...opts, type: "svg" });
