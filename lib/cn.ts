/**
 * Tiny stand-in for clsx + tailwind-merge (so no extra install is needed): joins class names and lets a later
 * class replace an earlier one of the same kind (w-6 → w-10, items-center → items-end, text-[5px] vs text-white are different kinds).
 */
type In = string | false | null | undefined;
const SIZE = /^text-(\[[\d.]+(px|rem|em)\]|xs|sm|base|lg|xl|[2-9]xl)$/;
function kind(t: string): string {
  const base = t.includes(":") ? t.slice(0, t.lastIndexOf(":") + 1) : "";
  const c = t.slice(base.length);
  let k = "";
  if (SIZE.test(c)) k = "text-size";
  else if (c.startsWith("text-")) k = "text-color";
  else {
    const m = c.match(/^(-?)(w|h|min-w|min-h|max-w|max-h|items|justify|self|pt|pb|pl|pr|px|py|p|mt|mb|ml|mr|mx|my|m|bg|shadow|rounded|gap)-/);
    k = m ? m[2] : c;
  }
  return base + k;
}
export function cn(...inputs: In[]): string {
  const out: string[] = [];
  for (const s of inputs) {
    if (!s) continue;
    for (const t of s.split(/\s+/).filter(Boolean)) {
      const k = kind(t);
      // exact class names without a recognised prefix (e.g. "flex", "block") keep themselves as their own kind
      const i = out.findIndex((o) => kind(o) === k);
      if (i >= 0) out.splice(i, 1);
      out.push(t);
    }
  }
  return out.join(" ");
}
