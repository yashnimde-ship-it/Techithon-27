/** What the camera or the volunteer read: a /pass/<token> link, a bare token, or a typed code (TEC-0042, or a teammate TEC-0042-2, D-042). */
export function parsePass(raw: string): { token?: string; code?: string } | null {
  const s = raw.trim();
  const fromUrl = s.match(/\/pass\/([a-f0-9]{32})(?:[/?#]|$)/i);
  if (fromUrl) return { token: fromUrl[1].toLowerCase() };
  if (/^[a-f0-9]{32}$/i.test(s)) return { token: s.toLowerCase() };
  const code = s.toUpperCase().replace(/\s/g, "").match(/^TEC-?(\d{1,6})(?:-(\d{1,2}))?$/);
  if (code) return { code: `TEC-${code[1].padStart(4, "0")}${code[2] ? `-${Number(code[2])}` : ""}` };
  return null;
}
