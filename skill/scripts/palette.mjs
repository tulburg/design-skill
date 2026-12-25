#!/usr/bin/env node
// Builds a palette from one brand color, in light and dark, and prints the contrast of each pair.
// It only prints; it changes no file. Needs Node 22 or later. No packages.
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { contrast, distance, fromOklch, oklch } from "./color.mjs";

const HELP = `palette.mjs <brand color, such as #0f6674> [--css]

  Prints the palette and its contrasts as JSON, or as custom properties with --css.`;

// The status colors of the house (references/taste.md, T-9).
export const STATUS = {
  light: { needs: "#b45309", done: "#15803d", problem: "#b91c1c" },
  dark: { needs: "#fbbf24", done: "#4ade80", problem: "#f87171" },
};
// Lightness of each gray role, from the house grays.
const GRAYS = {
  light: { canvas: 0.973, card: 1, inset: 0.965, border: 0.92, text: 0.21, soft: 0.37, label: 0.545, desc: 0.636 },
  dark: { canvas: 0.18, card: 0.219, inset: 0.26, border: 0.295, text: 0.967, soft: 0.871, label: 0.712, desc: 0.56 },
};

// Moves a color's lightness, a little at a time, until it reaches a contrast on every background.
function reach(color, backgrounds, ratio, step) {
  const c = { ...color };
  while (backgrounds.some((b) => contrast(fromOklch(c), b) < ratio) && c.L > 0 && c.L < 1) c.L = Math.min(1, Math.max(0, c.L + step));
  return fromOklch(c);
}

export function palette(brand) {
  const b = oklch(brand), gray = b.C < 0.03; // a brand that is black, white or gray has no hue to share
  const tint = gray ? 0 : Math.min(0.014, b.C * 0.12);
  const out = {};
  for (const theme of ["light", "dark"]) {
    const dark = theme === "dark", away = dark ? 0.01 : -0.01;
    const p = {};
    for (const [role, L] of Object.entries(GRAYS[theme])) p[role] = fromOklch({ L, C: role === "card" && !dark ? 0 : ["canvas", "card", "inset"].includes(role) ? tint * 0.6 : tint, H: b.H });
    const surfaces = [p.canvas, p.card, p.inset];
    p.label = reach(oklch(p.label), [p.canvas, p.card], 4.5, away);
    p.desc = reach(oklch(p.desc), [p.canvas, p.card], 3, away);
    // The brand itself: untouched in light. In dark, lighter and calmer until it stands out from the card.
    p.brand = !dark ? fromOklch(b) : gray ? p.text : reach({ L: Math.max(b.L, 0.62), C: b.C * 0.9, H: b.H }, [p.card], 3, 0.01);
    const ink = fromOklch({ L: 0.21, C: tint, H: b.H });
    p.onBrand = [["#ffffff"], [ink], ["#000000"]].flat().find((c) => contrast(c, p.brand) >= 4.5);
    const own = oklch(p.brand), step = (own.L < 0.3 || p.onBrand !== "#ffffff") && own.L < 0.93 ? 0.045 : -0.045;
    p.brandHover = fromOklch({ ...own, L: own.L + step });
    p.brandPressed = fromOklch({ ...own, L: own.L + 2 * step });
    // The brand as text, links, focus and selection.
    p.brandText = reach(own, surfaces, 4.5, away);
    p.selected = fromOklch({ L: dark ? 0.32 : 0.94, C: Math.min(own.C, dark ? 0.05 : 0.03), H: own.H });
    Object.assign(p, STATUS[theme]);
    const pairs = [["text", "canvas", 4.5], ["soft", "card", 4.5], ["label", "card", 4.5], ["label", "canvas", 4.5], ["desc", "card", 3], ["desc", "canvas", 3], ["onBrand", "brand", 4.5], ["onBrand", "brandHover", 4.5], ["onBrand", "brandPressed", 4.5], ["brandText", "card", 4.5], ["brandText", "canvas", 4.5], ["text", "selected", 4.5], ["needs", "card", 4.5], ["done", "card", 4.5], ["problem", "card", 4.5]];
    const contrasts = pairs.map(([a, on, needs]) => ({ pair: `${a} on ${on}`, contrast: Math.round(contrast(p[a], p[on]) * 100) / 100, needs, ok: contrast(p[a], p[on]) >= needs - 0.005 }));
    const apart = Math.round((contrast(p.text, p.card) / contrast(p.desc, p.card)) * 10) / 10;
    contrasts.push({ pair: "title to description (HIE-3)", contrast: apart, needs: 3, ok: apart >= 3 });
    const notes = [];
    if (contrast(p.brand, p.card) < 3) notes.push("The brand color is faint on a card. Give brand buttons a border in brandText, or use them only with their label.");
    if (!gray) for (const s of ["needs", "done", "problem"]) if (distance(p.brandText, p[s]) < 0.1) notes.push(`The brand looks like "${s}" (${distance(p.brandText, p[s]).toFixed(2)} apart). Keep it to buttons and selection, and always write the status out.`);
    out[theme] = { colors: p, contrasts, notes };
  }
  return out;
}

export function css(p) {
  const block = (c, pad) => Object.entries(c).map(([k, v]) => `${pad}--${k.replace(/[A-Z]/g, (l) => `-${l.toLowerCase()}`)}: ${v};`).join("\n");
  return `:root {\n  color-scheme: light dark;\n${block(p.light.colors, "  ")}\n}\n@media (prefers-color-scheme: dark) {\n  :root {\n${block(p.dark.colors, "    ")}\n  }\n}`;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), color = args.find((a) => !a.startsWith("--"));
  if (!color || args.includes("--help")) { console.log(HELP); process.exit(color ? 0 : 1); }
  try {
    const p = palette(color);
    console.log(args.includes("--css") ? css(p) : JSON.stringify(p, null, 1));
  } catch (e) { console.error(e.message); process.exit(1); }
}
