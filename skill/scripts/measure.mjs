#!/usr/bin/env node
// Runs the measured checks on a page and prints the numbers as JSON. It only reads: the page is
// opened in a separate, temporary Chrome, and nothing is written except --shot.
// Needs Node 22 or later and Chrome or Chromium. No packages.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { distance, oklch } from "./color.mjs";
import { measurePage } from "./page.mjs";
import { recordMotion } from "./record.mjs";

const HELP = `measure.mjs <url | file.html | spill:S-1/ab-2> [options]

  --width N --height N   window size (default 1280 x 800)
  --dark                 use the dark color scheme
  --scope CSS            measure only inside this element
  --click CSS            click this first, to reach a state
  --type CSS=text        type into this first; --click and --type repeat, in order
  --record               watch what each --click moves, and play the clicks again with
                         reduced motion
  --wait MS              extra time before measuring (default 300)
  --style FILE           JSON with the project's own values: spacing, sizes, weights, families,
                         radii, heights, secondary, maxMs, rows, labels. Missing keys keep
                         the house values
  --shot FILE.png        also save a screenshot
  --full                 include every hit (default: the first 12 per check)`;

const args = process.argv.slice(2);
const opt = { width: 1280, height: 800, wait: 300, click: [] };
let target;
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--help" || a === "-h") { console.log(HELP); process.exit(0); }
  else if (a === "--dark" || a === "--full" || a === "--record") opt[a.slice(2)] = true;
  else if (a === "--click" || a === "--type") opt.click.push([a.slice(2), args[++i] ?? ""]);
  else if (["--width", "--height", "--wait"].includes(a)) opt[a.slice(2)] = Number(args[++i]);
  else if (["--scope", "--style", "--shot"].includes(a)) opt[a.slice(2)] = args[++i];
  else if (a.startsWith("--")) fail(`Unknown option ${a}\n\n${HELP}`);
  else target = a;
}
if (!target) fail(HELP);
function fail(msg) { console.error(msg); process.exit(1); }

// The house values (references/taste.md). --style replaces any of them.
const HOUSE = {
  spacing: [0, 1, 2, 4, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 64],
  sizes: [11, 12, 13, 14, 15, 24],
  weights: [400, 500, 600],
  families: 2,
  radii: [0, 4, 6, 8, 12, 16],
  heights: [[24, 28], [32, 36]],
  secondary: { light: ["#8a8a93"], dark: ["#71717a"] },
  maxMs: 200,
  rows: "lines", // or "any": the project separates rows in its own way
  labels: "beside", // or "above", in long forms
};
const style = opt.style ? JSON.parse(readFileSync(opt.style, "utf8")) : {};
const unknown = Object.keys(style).filter((k) => !(k in HOUSE));
if (unknown.length) fail(`Unknown in ${opt.style}: ${unknown.join(", ")}. Use ${Object.keys(HOUSE).join(", ")}.`);
const cfg = { ...HOUSE, ...style, scope: opt.scope ?? null };
if (Array.isArray(cfg.secondary)) cfg.secondary = { light: cfg.secondary, dark: cfg.secondary };

const temp = mkdtempSync(join(tmpdir(), "measure-"));
let chrome;
const cleanup = () => {
  chrome?.kill("SIGKILL");
  try { rmSync(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch {}
};
process.on("exit", cleanup);
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => process.exit(1));

function toUrl(t) {
  const spill = t.match(/^spill:(S-\d+)\/(ab-\d+)$/);
  if (spill) {
    const r = spawnSync("spill", ["code"], { input: `print(spill.design.read("${spill[1]}", "${spill[2]}"));`, encoding: "utf8" });
    if (r.status !== 0) fail(`Could not read ${t}: ${r.stderr || r.error?.message}`);
    const html = r.stdout.slice(r.stdout.indexOf("<"));
    const file = join(temp, "design.html");
    writeFileSync(file, `<!doctype html><meta charset="utf-8"><title>${t}</title><style>body{margin:0}</style>${html}`);
    return pathToFileURL(file).href;
  }
  if (/^https?:|^file:/.test(t)) return t;
  if (!existsSync(t)) fail(`No such file: ${t}`);
  return pathToFileURL(resolve(t)).href;
}

function findChrome() {
  const paths = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
  ];
  return paths.find((p) => p && existsSync(p)) ?? fail("Chrome or Chromium not found. Set CHROME_PATH.");
}

async function connect() {
  const profile = join(temp, "profile");
  chrome = spawn(findChrome(), ["--headless=new", "--allow-file-access-from-files", "--remote-debugging-port=0", `--user-data-dir=${profile}`,
    "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
  const portFile = join(profile, "DevToolsActivePort");
  let port;
  for (let i = 0; i < 150 && !port; i++) {
    if (existsSync(portFile)) port = readFileSync(portFile, "utf8").split("\n")[0];
    if (!port) await sleep(100);
  }
  if (!port) fail("Chrome did not start.");
  const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page");
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error("Could not connect to Chrome.")); });
  let id = 0;
  const waiting = new Map(), events = new Map();
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id) {
      const w = waiting.get(d.id);
      waiting.delete(d.id);
      d.error ? w.no(new Error(d.error.message)) : w.ok(d.result);
    } else { events.get(d.method)?.(d.params); events.delete(d.method); }
  };
  return {
    send: (method, params = {}) => new Promise((ok, no) => { waiting.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params })); }),
    once: (method, ms) => new Promise((ok) => { events.set(method, () => ok(true)); setTimeout(() => ok(false), ms); }),
    close: () => ws.close(),
  };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const page = await connect();
const run = async (expression, byValue = true) => {
  const r = await page.send("Runtime.evaluate", { expression, returnByValue: byValue, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return byValue ? r.result.value : r.result;
};
const media = (reduced) => page.send("Emulation.setEmulatedMedia", { features: [
  { name: "prefers-color-scheme", value: opt.dark ? "dark" : "light" },
  { name: "prefers-reduced-motion", value: reduced ? "reduce" : "no-preference" },
] });

for (const d of ["Page", "DOM", "CSS", "Runtime"]) await page.send(`${d}.enable`);
await page.send("Emulation.setDeviceMetricsOverride", { width: opt.width, height: opt.height, deviceScaleFactor: 1, mobile: false });
await media(false);
const url = toUrl(target);
const loaded = page.once("Page.loadEventFired", 20000);
const nav = await page.send("Page.navigate", { url });
if (nav.errorText) fail(`Could not open ${url}: ${nav.errorText}`);
if (!(await loaded)) console.error("The page did not finish loading in 20 seconds; measuring what is there.");
await run("document.fonts.ready.then(() => 1)");
await sleep(opt.wait);
const motion = [];
async function steps(records) {
for (const [how, value] of opt.click) {
  const cut = value.lastIndexOf("="), css = how === "type" ? value.slice(0, cut) : value;
  if (how === "click" && opt.record) {
    const r = await run(`(${recordMotion})(${JSON.stringify(css)})`);
    if (!r) fail(`--click found nothing: ${css}`);
    records.push({ after: `click ${css}`, ...r });
    await sleep(opt.wait);
    continue;
  }
  if (!(await run(`(() => { const e = document.querySelector(${JSON.stringify(css)}); e?.${how === "type" ? "focus" : "click"}(); return !!e; })()`))) fail(`--${how} found nothing: ${css}`);
  if (how === "type") await page.send("Input.insertText", { text: value.slice(cut + 1) });
  await sleep(opt.wait);
}
}
await steps(motion);
if (opt.scope && !(await run(`!!document.querySelector(${JSON.stringify(opt.scope)})`))) fail(`--scope found nothing: ${opt.scope}`);

const call = (extra) => run(`(${measurePage})(${JSON.stringify({ ...cfg, ...extra })})`);
const out = await call({});

if (opt.shot) {
  const s = await page.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true });
  writeFileSync(opt.shot, Buffer.from(s.data, "base64"));
}

// COL-3 to COL-5: how the colors in use look to different eyes.
{
  const { text, border, marks } = out.colorsUsed, two = (n) => Math.round(n * 100) / 100;
  const pairs = (list) => list.flatMap((a, i) => list.slice(i + 1).map((b) => [a, b]));
  const meaning = new Map([...text.filter((c) => c.strong), ...marks].map((c) => [c.hex, c]));
  out.results["COL-3"] = { status: marks.length ? "list" : "none", hits: marks.map((m) => ({ where: m.where, found: `${m.hex} mark with no words${m.named ? " on screen, only a hidden name" : ""}`, beside: m.beside })) };
  const apart = pairs([...meaning.values()]).map(([a, b]) => ({ a, b, normal: distance(a.hex, b.hex), protan: distance(a.hex, b.hex, "protan"), deutan: distance(a.hex, b.hex, "deutan") })).filter((p) => p.normal >= 0.03);
  const close = apart.filter((p) => Math.min(p.normal, p.protan, p.deutan) < 0.1);
  out.results["COL-4"] = { status: !apart.length ? "none" : close.length ? "fail" : "pass", tested: apart.length, hits: close.map((p) => ({ where: `${p.a.where} and ${p.b.where}`, found: `${p.a.hex} and ${p.b.hex}: ${two(p.normal)} apart, ${two(Math.min(p.protan, p.deutan))} with red-green color blindness; needs 0.1` })) };
  const same = [["text", text], ["border", border]].flatMap(([use, list]) => pairs(list).filter(([a, b]) => distance(a.hex, b.hex) < 0.03).map(([a, b]) => ({ where: `${a.where} and ${b.where}`, found: `${use} ${a.hex} (${a.count}) and ${b.hex} (${b.count}) are almost the same color` })));
  out.results["COL-5"] = { status: text.length + border.length < 2 ? "none" : same.length ? "fail" : "pass", tested: text.length + border.length, hits: same };
  out.page.colors = [...text].sort((a, b) => b.count - a.count).slice(0, 12).map((c) => { const { L, C, H } = oklch(c.hex); return `${c.hex} lightness ${two(L)}, strength ${two(C)}, hue ${Math.round(H)} (${c.count})`; });
}

// MOT-5: look again with reduced motion on.
await media(true);
await sleep(50);
out.results["MOT-5"] = (await call({ only: "MOT-5" })).results["MOT-5"];
await media(false);

// STA-1 to STA-3: put each kind of control into the state and compare its styles.
const count = await run(`(${measurePage})(${JSON.stringify({ ...cfg, only: "controls" })})`);
await page.send("DOM.getDocument", { depth: 0 });
await run("document.activeElement?.blur()"); // --type leaves the field focused
await run(`(() => { const s = document.createElement("style"); s.textContent = "*,*::before,*::after{transition:none!important;animation:none!important}"; document.head.append(s); })()`);
const states = { "STA-1": ["hover"], "STA-2": ["focus", "focus-visible"], "STA-3": ["hover", "active"] };
const hits = { "STA-1": [], "STA-2": [], "STA-3": [] };
const tested = { "STA-1": 0, "STA-2": 0, "STA-3": 0 };
for (let i = 0; i < count.length; i++) {
  const obj = await run(`window.__controls[${i}]`, false);
  const { nodeId } = await page.send("DOM.requestNode", { objectId: obj.objectId });
  if (!nodeId) continue;
  const look = () => run(`window.__look(${i})`);
  const rest = await look();
  let hover;
  for (const [id, forcedPseudoClasses] of Object.entries(states)) {
    if (id === "STA-3" && !count[i].button) continue;
    if (id === "STA-1" && count[i].field) continue;
    await page.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses });
    const now = await look();
    if (id === "STA-1") hover = now;
    tested[id]++;
    if (now === (id === "STA-3" ? hover ?? rest : rest)) hits[id].push({ where: count[i].where, found: `no change (${count[i].like} like it)` });
  }
  await page.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: [] });
}
for (const id of Object.keys(hits)) out.results[id] = { status: !tested[id] ? "none" : hits[id].length ? "fail" : "pass", tested: tested[id], hits: hits[id] };

// With --record: what the clicks moved, and the same clicks again with reduced motion on.
if (opt.record && motion.length) {
  const all = (f) => motion.flatMap((m) => f(m).map((h) => ({ where: h.where, found: `${m.after}: ${h.found}` })));
  const add = (id, hits) => { const r = (out.results[id] ??= { hits: [] }); r.hits = [...(r.hits ?? []), ...hits]; r.tested = (r.tested ?? 0) + motion.length; r.status = r.hits.length ? "fail" : "pass"; };
  const easeIn = (v = "") => { const n = v.match(/cubic-bezier\(([^)]+)\)/)?.[1].split(",").map(Number); return v === "ease-in" || (!!n && n[0] >= 0.4 && n[1] <= 0.05 && n[2] >= 0.9); };
  const brief = (list) => { const m = new Map(); for (const h of list) m.has(h.found) ? m.get(h.found).count++ : m.set(h.found, { ...h, count: 1 }); return [...m.values()].map(({ count, ...h }) => ({ where: h.where, found: count > 1 ? `${h.found} (${count} like it)` : h.found })); };
  add("MOT-2", all((m) => brief(m.moved.filter((a) => a.by === "script" && !a.tint && (a.ms > cfg.maxMs + 20 || easeIn(a.ease))).map((a) => ({ where: a.where, found: `${a.what}: ${a.ms}ms${easeIn(a.ease) ? ", ease-in" : ""}, by script` })))));
  add("MOT-3", all((m) => m.layout.map((l) => ({ where: l.where, found: `layout changed on every frame for ${l.ms}ms` }))));
  add("MOT-7", all((m) => [...(m.settledAfter > 400 ? [{ where: "whole screen", found: `settled after ${m.settledAfter}ms, needs 400ms` }] : []), ...brief(m.blocked.map((b) => ({ where: b.where, found: "could not be pressed while things moved" })))]));
  add("MOT-8", all((m) => (m.starts.length > 3 && m.starts.at(-1) - m.starts[0] > 80 ? [{ where: "whole screen", found: `things start one after another, at ${m.starts.slice(0, 6).join(", ")}ms${m.starts.length > 6 ? " and on" : ""}` }] : [])));
  await media(true);
  const again = page.once("Page.loadEventFired", 20000), calm = [];
  await page.send("Page.navigate", { url: "about:blank" });
  await again;
  const back = page.once("Page.loadEventFired", 20000);
  await page.send("Page.navigate", { url });
  await back;
  await sleep(opt.wait);
  await steps(calm);
  const moves = (a) => !a.tint && /transform|translate|scale|rotate|height|width|margin|top|left|frame by frame/.test(a.what);
  add("MOT-5", calm.flatMap((m) => [...brief(m.moved.filter(moves).map((a) => ({ where: a.where, found: `${m.after}: ${a.what} still moves with reduced motion` }))), ...m.layout.map((l) => ({ where: l.where, found: `${m.after}: layout still moves with reduced motion` }))]));
  out.page.motion = motion.map((m) => ({ ...m, moved: brief(m.moved.map((a) => ({ where: a.where, found: `${a.what}: ${a.ms}ms, ${a.by}${a.tint ? ", tint" : ""}` }))) }));
}

// Stable order, and short unless --full: passes and checks with nothing to test are only named.
const pass = [], nothing = [], results = {};
for (const id of Object.keys(out.results).sort((a, b) => a.localeCompare(b, "en", { numeric: true }))) {
  const { hits: found = [], ...r } = out.results[id];
  if (r.status === "none") nothing.push(id);
  else if (!found.length && !r.unverified) pass.push(id);
  else results[id] = { ...r, hits: opt.full ? found : found.slice(0, 12), ...(!opt.full && found.length > 12 && { more: found.length - 12 }) };
}
out.page = { target, width: opt.width, height: opt.height, theme: opt.dark ? "dark" : "light", ...(opt.scope && { scope: opt.scope }), ...(opt.click.length && { after: opt.click.map((c) => c.join(" ")) }), values: { project: Object.keys(style), house: Object.keys(HOUSE).filter((k) => !(k in style)) }, ...out.page };
console.log(JSON.stringify({ page: out.page, results, pass, nothingToTest: nothing, inventory: out.inventory }, null, 1));
page.close();
process.exit(0);
