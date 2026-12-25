// Runs inside the page (measure.mjs sends its source to Chrome). Clicks an element and watches every
// frame until things have settled: what moved, how, for how long, and whether controls kept working.
export async function recordMotion(selector, limit = 3000) {
  const target = document.querySelector(selector);
  if (!target) return null;
  const round = (n) => Math.round(n);
  const label = (e) => { const c = [...e.classList][0], t = (e.innerText ?? "").trim().replace(/\s+/g, " ").slice(0, 30); return (e.id ? `#${e.id}` : e.tagName.toLowerCase() + (c ? `.${c}` : "")) + (t ? ` "${t}"` : ""); };
  const CONTROL = "button, a[href], input, select, textarea, [role=button], [role=tab]";
  const shown = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top < innerHeight && r.bottom > 0; };
  const works = (e) => { const s = getComputedStyle(e); return s.pointerEvents !== "none" && !e.matches(":disabled"); };
  const working = new Set([...document.querySelectorAll(CONTROL)].filter((e) => shown(e) && works(e) && e !== target));
  const tints = /^(background-?color|color|border.*color|box-?shadow|outline.*|fill|stroke)$/i;
  const name = (p) => p.replace(/[A-Z]/g, (l) => `-${l.toLowerCase()}`);
  // Properties that really change: a transform from none to none moves nothing.
  const changing = (keys) => [...new Set(keys.flatMap((k) => Object.keys(k)))].filter((k) => !["offset", "easing", "composite", "computedOffset"].includes(k) && new Set(keys.map((f) => f[k])).size > 1);
  const seen = new Map(), animations = new Map(), frames = [], blocked = new Map();
  const start = performance.now();
  let last = start, change = start;
  target.click();
  while (true) {
    await new Promise((ok) => requestAnimationFrame(ok));
    const now = performance.now(), t = now - start;
    frames.push(now - last);
    last = now;
    let busy = false;
    for (const a of document.getAnimations()) {
      const e = a.effect?.target, time = a.effect?.getComputedTiming();
      if (!e || !time || time.iterations === Infinity) continue;
      const props = a.transitionProperty ? [a.transitionProperty] : changing(a.effect.getKeyframes()).map(name);
      const soft = props.every((p) => tints.test(p));
      if (!animations.has(a)) {
        const s = getComputedStyle(e), key = a.effect.getKeyframes()[0]?.easing;
        animations.set(a, { e, where: label(e), props, soft, ms: round(Number(time.duration)), begins: t + Math.max(0, time.delay - (Number(a.currentTime) || 0)), ease: time.easing !== "linear" ? time.easing : key && key !== "linear" ? key : a.transitionProperty ? s.transitionTimingFunction : a.animationName ? s.animationTimingFunction : "linear", by: a.transitionProperty || a.animationName ? "style sheet" : "script" });
      }
      if (!soft && a.playState !== "finished") busy = true;
    }
    if (busy) change = now;
    // Layout and script-driven styles, read directly, because they are not in getAnimations().
    for (const e of [...document.body.querySelectorAll("*")].slice(0, 1500)) {
      if (!(e instanceof HTMLElement)) continue;
      const layout = `${e.offsetLeft},${e.offsetTop},${e.offsetWidth},${e.offsetHeight}`, inline = `${e.style.transform},${e.style.opacity}`;
      const s = seen.get(e);
      if (!s) { seen.set(e, { layout, inline, moves: 0, styles: 0, from: 0, to: 0 }); continue; }
      const a = s.layout !== layout, b = s.inline !== inline;
      if (a || b) { s.from ||= t; s.to = t; if (a) s.moves++; if (b) s.styles++; s.layout = layout; s.inline = inline; if (s.moves > 2 || s.styles > 2) change = now; }
    }
    // A list may be drawn again, so look at the controls that are there now.
    for (const e of [...document.querySelectorAll(CONTROL)].slice(0, 200)) if (!e.closest("[inert]") && shown(e) && !works(e) && (working.has(e) || getComputedStyle(e).pointerEvents === "none")) { const b = blocked.get(e) ?? { from: t, to: t }; b.to = t; blocked.set(e, b); }
    if (now - change > 250 || t > limit) break;
  }
  const list = [...animations.values()];
  const byScript = [...seen].filter(([, s]) => s.styles > 2).map(([e, s]) => ({ where: label(e), what: "transform or opacity, frame by frame", ms: round(s.to - s.from), by: "script" }));
  // Layout: name the elements that change size themselves, not everything they push.
  const layout = [...seen].filter(([, s]) => s.moves > 2).map(([e, s]) => ({ e, ms: round(s.to - s.from) }));
  const own = layout.filter(({ e }) => /height|width|margin|padding|top|left/.test(e.getAttribute("style") ?? "") || list.some((a) => a.e === e && a.props.some((p) => /height|width|margin|padding|top|left|all/.test(p))));
  const hard = list.filter((a) => !a.soft);
  const begins = [...new Set(hard.map((a) => Math.round(a.begins / 20) * 20))].sort((a, b) => a - b);
  const lost = [...blocked].filter(([e, b]) => e.isConnected && works(e) && b.to - b.from > 80);
  return {
    settledAfter: round(Math.max(0, change - start)),
    moved: [...list.map((a) => ({ where: a.where, what: a.props.join(", "), ms: a.ms, ease: a.ease, by: a.by, ...(a.soft && { tint: true }) })), ...byScript],
    layout: (own.length ? own : layout.slice(0, 3)).map(({ e, ms }) => ({ where: label(e), ms })),
    starts: begins.map(round),
    blocked: lost.map(([e, b]) => ({ where: label(e), ms: round(b.to - b.from) })),
    longestFrame: round(Math.max(...frames.slice(1), 0)),
  };
}
