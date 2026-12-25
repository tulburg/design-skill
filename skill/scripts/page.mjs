// Runs inside the page (measure.mjs sends its source to Chrome), so it can use nothing from outside
// its own body. It reads the page and changes nothing the user would see.
export function measurePage(cfg) {
  const root = cfg.scope ? document.querySelector(cfg.scope) : document.body;
  const round = (n) => Math.round(n * 10) / 10;
  const px = (v) => parseFloat(v) || 0;
  const styles = new Map();
  const css = (e) => styles.get(e) ?? (styles.set(e, getComputedStyle(e)), styles.get(e));
  const rects = new Map();
  const rect = (e) => rects.get(e) ?? (rects.set(e, e.getBoundingClientRect()), rects.get(e));

  const visible = (e) => {
    const r = rect(e);
    if (r.width < 1 || r.height < 1) return false;
    for (let p = e; p && p !== document.documentElement; p = p.parentElement)
      if (css(p).opacity === "0" || css(p).display === "none") return false;
    return css(e).visibility === "visible";
  };
  const all = [root, ...root.querySelectorAll("*")].filter((e) => e instanceof HTMLElement || e instanceof SVGSVGElement).filter(visible);
  const els = all.filter((e) => e instanceof HTMLElement);

  // Color, as Chrome paints it, whatever notation the page uses.
  const ctx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const colors = new Map();
  const rgba = (c) => {
    if (!colors.has(c)) {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = "#000";
      ctx.fillStyle = c;
      ctx.fillRect(0, 0, 1, 1);
      const d = ctx.getImageData(0, 0, 1, 1).data;
      colors.set(c, [d[0], d[1], d[2], d[3] / 255]);
    }
    return colors.get(c);
  };
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const behind = (e) => {
    const layers = [];
    for (let p = e; p; p = p.parentElement) {
      const s = css(p);
      if (s.backgroundImage.includes("url(") || s.backgroundImage.includes("gradient(")) return null;
      const c = rgba(s.backgroundColor);
      if (c[3] > 0) layers.push(c);
      if (c[3] === 1) break;
    }
    const base = rgba(matchMedia("(prefers-color-scheme: dark)").matches && css(document.documentElement).colorScheme.includes("dark") ? "#121212" : "#ffffff");
    return layers.reverse().reduce((b, a) => over(a, b), base);
  };
  const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const hex = (c) => "#" + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  const chroma = (c) => Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2]);
  const textColor = (e, bg) => {
    const c = [...rgba(css(e).color)];
    for (let p = e; p; p = p.parentElement) c[3] *= px(css(p).opacity);
    return over(c, bg);
  };

  // Names for elements.
  const utility = (c) => /[-:[\]/.]\d|\[|:|^(flex|grid|block|inline|hidden|relative|absolute|fixed|sticky|static|truncate|uppercase|italic|border|rounded|shadow|transition|container|group|peer)(-|$)|^(m|p|w|h|gap|text|bg|font|items|justify|space|min|max|z|top|left|right|bottom|overflow|leading|tracking|opacity|cursor|self|col|row|size)[a-z]?-/.test(c);
  const names = (e) => [...e.classList].filter((c) => !utility(c));
  const where = (e) => {
    const step = (x) => {
      if (x.id) return `#${x.id}`;
      const n = names(x)[0], tag = x.tagName.toLowerCase();
      const same = x.parentElement ? [...x.parentElement.children].filter((s) => s.tagName === x.tagName && (!n || s.classList.contains(n))) : [x];
      return tag + (n ? `.${n}` : "") + (same.length > 1 ? `:${same.indexOf(x) + 1}` : "");
    };
    const path = [];
    for (let p = e; p && p !== document.body && path.length < 3; p = p.parentElement) { path.unshift(step(p)); if (p.id) break; }
    const t = (e.innerText ?? "").trim().replace(/\s+/g, " ").slice(0, 30);
    return (path.join(" > ") || "body") + (t ? ` "${t}"` : "");
  };
  const sizeName = /^(xs|sm|small|lg|large|xl|mini|compact|icon|tiny|big)$|-(xs|sm|small|lg|large|xl|icon)$/;
  // The same component: same named class, or the same tag under the same parent.
  const ids = new Map();
  const parentId = (p) => ids.get(p) ?? (ids.set(p, ids.size), ids.get(p));
  const kind = (e) => {
    const n = names(e);
    return n.length ? `${e.tagName}.${n[0]}.${n.filter((c) => sizeName.test(c)).join(".")}` : `${e.tagName}@${parentId(e.parentElement)}`;
  };

  // What is on the page.
  const ownText = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join(" ").replace(/\s+/g, " ").trim();
  const texts = els.filter((e) => ownText(e) && !["SCRIPT", "STYLE", "NOSCRIPT", "OPTION", "TITLE"].includes(e.tagName));
  const CONTROL = "button, a[href], input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=menuitem], [role=switch], [role=checkbox], [role=link], [role=option]";
  const controls = els.filter((e) => e.matches(CONTROL));
  const off = (e) => e.matches(":disabled, [aria-disabled=true]") || !!e.closest(":disabled, [aria-disabled=true]");
  const isButton = (e) => e.matches("button, [role=button], input[type=submit], input[type=button]") || (e.matches("a[href]") && isBox(e));
  const isField = (e) => e.matches("select, textarea, input:not([type=checkbox], [type=radio], [type=range], [type=submit], [type=button], [type=file], [type=color])");
  const borders = (s) => ["Top", "Right", "Bottom", "Left"].filter((k) => px(s[`border${k}Width`]) > 0 && s[`border${k}Style`] !== "none" && rgba(s[`border${k}Color`])[3] > 0).length;
  const boxes = new Map();
  function isBox(e) {
    if (!boxes.has(e)) {
      const s = css(e), bg = rgba(s.backgroundColor);
      boxes.set(e, borders(s) === 4 || (bg[3] > 0.02 && e !== document.body) || s.boxShadow !== "none");
    }
    return boxes.get(e);
  }
  const flows = (e) => !["absolute", "fixed"].includes(css(e).position) && css(e).display !== "contents";
  const kids = (e) => [...e.children].filter((c) => all.includes(c) && flows(c));

  if (cfg.only === "controls") {
    const seen = new Map();
    for (const e of controls.filter((e) => !off(e))) {
      if (e.matches("[aria-selected=true], [aria-current]:not([aria-current=false])") && controls.some((o) => o !== e && kind(o) === kind(e))) continue;
      const s = css(e), k = [kind(e), s.backgroundColor, s.borderColor, s.color].join("|");
      seen.has(k) ? seen.get(k).like++ : seen.set(k, { e, like: 1 });
    }
    const list = [...seen.values()].slice(0, 60);
    window.__controls = list.map((x) => x.e);
    window.__look = (i) => {
      const keys = ["backgroundColor", "color", "borderTopColor", "borderBottomColor", "boxShadow", "outlineStyle", "outlineWidth", "outlineColor", "opacity", "transform", "scale", "translate", "filter", "textDecorationLine", "backgroundImage", "visibility"];
      const one = (e, pseudo) => { const s = getComputedStyle(e, pseudo); return keys.map((k) => (k.startsWith("outline") && s.outlineStyle === "none" ? "" : s[k])).join(";"); };
      const e = window.__controls[i], wrap = isField(e) && e.parentElement ? [e.parentElement] : [];
      return [...wrap, e, ...[...e.querySelectorAll("*")].slice(0, 20)].map((x) => one(x) + one(x, "::before") + one(x, "::after")).join("|");
    };
    return list.map(({ e, like }) => ({ where: where(e), like, button: isButton(e), field: isField(e) }));
  }

  const results = {};
  const put = (id, tested, hits, extra) => { results[id] = { status: !tested ? "none" : hits.length ? "fail" : "pass", tested, hits, ...extra }; };
  // Groups the same finding, so a value used 40 times is one line.
  const grouped = (list) => {
    const m = new Map();
    for (const { e, found } of list) m.has(found) ? m.get(found).count++ : m.set(found, { found, count: 1, where: where(e) });
    return [...m.values()].sort((a, b) => b.count - a.count || (a.found < b.found ? -1 : 1));
  };

  // Rules in the page's own style sheets, for motion.
  const sheets = (() => {
    const rules = [], keyframes = new Map();
    let blocked = 0;
    const walk = (list) => { for (const r of list) { if (r instanceof CSSKeyframesRule) keyframes.set(r.name, r); else { rules.push(r); if (r.cssRules?.length) walk(r.cssRules); } } };
    for (const s of document.styleSheets) { try { walk(s.cssRules); } catch { blocked++; } }
    return { rules, keyframes, blocked };
  })();
  const LAYOUT = /^(all|width|height|min-width|max-width|min-height|max-height|top|left|right|bottom|inset.*|margin.*|padding.*|font-size|line-height)$/;
  const split = (v) => v.split(/,\s*(?![^(]*\))/);
  const ms = (v) => (v.endsWith("ms") ? parseFloat(v) : parseFloat(v) * 1000);
  const moves = [];
  for (const e of all) {
    for (const pseudo of [undefined, "::before", "::after"]) {
      const s = pseudo ? getComputedStyle(e, pseudo) : css(e);
      if (pseudo && s.content === "none") continue;
      const dur = split(s.transitionDuration), ease = split(s.transitionTimingFunction);
      split(s.transitionProperty).forEach((p, i) => { const d = ms(dur[i % dur.length]); if (d > 0 && p !== "none") moves.push({ e, type: "transition", props: [p], d, ease: ease[i % ease.length], loop: false }); });
      if (s.animationName !== "none") {
        const ad = split(s.animationDuration), ae = split(s.animationTimingFunction), ac = split(s.animationIterationCount);
        split(s.animationName).forEach((n, i) => {
          const k = sheets.keyframes.get(n), d = ms(ad[i % ad.length]);
          if (!(d > 0)) return;
          const props = k ? [...new Set([...k.cssRules].flatMap((r) => [...r.style]))] : [];
          moves.push({ e, type: `animation ${n}`, props, d, ease: ae[i % ae.length], loop: ac[i % ac.length] === "infinite" });
        });
      }
    }
  }
  if (cfg.only === "MOT-5") {
    const bad = moves.filter((m) => m.d > 1 && (m.loop || m.props.some((p) => LAYOUT.test(p) || /^(transform|scale|translate|rotate)$/.test(p))));
    put("MOT-5", moves.length || 1, grouped(bad.map((m) => ({ e: m.e, found: `${m.type} still ${m.loop ? "loops" : `moves ${m.props.join(", ")}`} with reduced motion` }))));
    return { results };
  }

  // SPC-1
  {
    const hits = [], list = els.filter((e) => isBox(e) && (e.children.length || ownText(e)) && !e.matches("select, tr, td, th"));
    for (const e of list) {
      const s = css(e), c = kids(e), block = c.length && !ownText(e) && ["block", "flex", "flow-root"].includes(s.display) && !(s.display === "flex" && s.flexDirection.startsWith("row"));
      const l = px(s.paddingLeft), r = px(s.paddingRight);
      const t = px(s.paddingTop) + (block ? Math.max(0, px(css(c[0]).marginTop)) : 0), b = px(s.paddingBottom) + (block ? Math.max(0, px(css(c.at(-1)).marginBottom)) : 0);
      const slack = e.matches(CONTROL) && e.querySelector("svg, img, kbd") ? 4 : 0.5;
      if (Math.abs(l - r) > slack) hits.push({ e, found: `left ${round(l)}, right ${round(r)}` });
      if (Math.abs(t - b) > slack) hits.push({ e, found: `top ${round(t)}, bottom ${round(b)}` });
    }
    // An empty item still takes a gap, which shows as uneven space.
    for (const p of els) {
      const s = css(p), gap = s.flexDirection.startsWith("row") && s.display.includes("flex") ? px(s.columnGap) : px(s.rowGap);
      if (!/flex|grid/.test(s.display) || !gap) continue;
      for (const c of p.children) if (flows(c) && css(c).display !== "none" && !c.textContent.trim() && (rect(c).height < 1 || rect(c).width < 1) && !c.matches("script, style, template, input[type=hidden]")) hits.push({ e: p, found: `an empty ${c.tagName.toLowerCase()} adds ${gap}px` });
    }
    put("SPC-1", list.length, hits.map(({ e, found }) => ({ where: where(e), found })));
  }
  // SPC-2
  {
    const hits = [];
    let tested = 0;
    for (const p of els) {
      const c = kids(p);
      for (let i = 0; i < c.length; ) {
        let j = i + 1;
        const same = (x) => x.tagName === c[i].tagName && (names(x)[0] ?? "") === (names(c[i])[0] ?? "");
        while (j < c.length && same(c[j])) j++;
        const run = c.slice(i, j);
        i = j;
        if (run.length < 3 || run.some((x) => css(x).display === "inline")) continue;
        const r = run.map(rect), column = r.every((x) => Math.abs(x.left - r[0].left) < 1), row = r.every((x) => Math.abs((x.top + x.bottom) / 2 - (r[0].top + r[0].bottom) / 2) < 1);
        if (!column && !row) continue;
        tested++;
        const gaps = r.slice(1).map((x, k) => round(column ? x.top - r[k].bottom : x.left - r[k].right));
        if (Math.max(...gaps) - Math.min(...gaps) > 1) hits.push({ where: where(p), found: `gaps ${gaps.slice(0, 12).join(", ")}` });
      }
    }
    put("SPC-2", tested, hits);
  }
  // SPC-3
  {
    const groups = new Map();
    for (const e of els.filter((e) => isBox(e) && !e.matches("td, th, tr"))) { const k = kind(e); groups.has(k) ? groups.get(k).push(e) : groups.set(k, [e]); }
    const hits = [];
    let tested = 0;
    for (const g of groups.values()) {
      if (g.length < 2) continue;
      tested++;
      for (const [label, get] of [["padding", (s) => s.padding], ["corner", (s) => s.borderRadius], ["height", (s, e) => (e.matches(CONTROL) ? `${round(rect(e).height)}px` : "")]]) {
        const n = new Map();
        for (const e of g) { const v = get(css(e), e); n.set(v, (n.get(v) ?? 0) + 1); }
        if (n.size > 1) hits.push({ where: where(g[0]), found: `${label}: ${[...n].sort((a, b) => b[1] - a[1]).map(([v, c]) => `${v} (${c})`).join(", ")}` });
      }
    }
    put("SPC-3", tested, hits);
  }
  // SPC-4
  {
    const list = [];
    for (const e of els) {
      const s = css(e), m = e.computedStyleMap();
      for (const k of ["padding-top", "padding-right", "padding-bottom", "padding-left", "margin-top", "margin-right", "margin-bottom", "margin-left", "row-gap", "column-gap"]) {
        if (k.startsWith("margin") && String(m.get(k)) === "auto") continue;
        const v = round(px(s.getPropertyValue(k)));
        if (v > 0 && !cfg.spacing.includes(v)) list.push({ e, found: `${k.split("-")[0].replace(/row|column/, "gap")} ${v}px` });
      }
    }
    put("SPC-4", els.length, grouped(list));
  }

  // HIE-2: filled buttons, counted inside the nearest card, dialog or form.
  const hidden = (e) => e.matches("[aria-pressed=true], [aria-selected=true], [role=tab], [role=switch], [aria-current]");
  const filled = controls.filter((e) => isButton(e) && !off(e) && !hidden(e) && (ownText(e) || e.innerText?.trim())).filter((e) => {
    const own = rgba(css(e).backgroundColor), bg = e.parentElement && behind(e.parentElement);
    if (css(e).backgroundImage.includes("gradient(")) return true;
    return bg && own[3] > 0.5 && (contrast(over(own, bg), bg) >= 3 || chroma(over(own, bg)) > 120); // a bright brand color, such as yellow, is filled too
  });
  {
    const regions = new Map();
    for (const e of filled) {
      let p = e.parentElement;
      while (p && p !== root && !(p.matches("dialog, [role=dialog], form") || (isBox(p) && rect(p).width > rect(e).width + 40 && rect(p).height > rect(e).height + 24))) p = p.parentElement;
      p ??= root;
      regions.has(p) ? regions.get(p).push(e) : regions.set(p, [e]);
    }
    const hits = [...regions].filter(([, b]) => b.length > 1).map(([p, b]) => ({ where: where(p), found: `${b.length} filled buttons: ${b.map((e) => `"${e.innerText.trim()}"`).join(", ")}` }));
    const label = new Map();
    for (const e of filled) label.set(e.innerText.trim(), (label.get(e.innerText.trim()) ?? 0) + 1);
    for (const [t, n] of label) if (n > 2) hits.push({ where: "whole screen", found: `"${t}" is filled ${n} times` });
    if (!hits.length && filled.length > 1) hits.push({ where: "whole screen", found: `${filled.length} filled buttons in different areas: ${filled.map((e) => `"${e.innerText.trim()}"`).join(", ")}`, review: "Fails if they show in the same view and compete." });
    put("HIE-2", filled.length, hits);
  }
  // HIE-3
  {
    const hits = [];
    let tested = 0;
    for (const t of texts) {
      const s = css(t);
      if (!(px(s.fontWeight) >= 600 || /^H[1-6]$/.test(t.tagName)) || t.closest("button, a, th, label")) continue;
      const next = t.nextElementSibling;
      const d = next && texts.find((x) => next === x || (next.contains(x) && !next.matches(CONTROL)));
      if (!d || d.closest("button, a, label") || !visible(d)) continue;
      const gap = rect(d).top - rect(t).bottom;
      if (gap < -2 || gap > 12 || px(css(d).fontSize) > px(s.fontSize) || px(css(d).fontWeight) >= 600 || ownText(d).length > 140) continue;
      const bg = behind(t), bd = behind(d);
      if (!bg || !bd) continue;
      tested++;
      const a = contrast(textColor(t, bg), bg), b = contrast(textColor(d, bd), bd);
      if (a / b < 3) hits.push({ where: where(t), found: `title ${hex(textColor(t, bg))}, description ${hex(textColor(d, bd))} "${ownText(d).slice(0, 30)}", ${round(a / b)} times apart` });
    }
    put("HIE-3", tested, hits);
  }

  // Type
  const typed = texts.concat(controls.filter((e) => isField(e) && !texts.includes(e)));
  put("TYP-1", typed.length, grouped(typed.filter((e) => !cfg.sizes.includes(round(px(css(e).fontSize)))).map((e) => ({ e, found: `${round(px(css(e).fontSize))}px` }))));
  put("TYP-2", typed.length, grouped(typed.filter((e) => px(css(e).fontWeight) > Math.max(...cfg.weights)).map((e) => ({ e, found: `weight ${css(e).fontWeight}` }))));
  put("TYP-3", texts.length, texts.filter((e) => {
    if (e.closest("kbd, code")) return false;
    const s = css(e), t = ownText(e), letters = t.replace(/[^\p{L}]/gu, "");
    const caps = letters.length > 1 && (s.textTransform === "uppercase" ? letters.length > 3 : letters.length > 5 && t === t.toUpperCase() && t !== t.toLowerCase() && !/\d/.test(t));
    return caps || (px(s.letterSpacing) >= 0.04 * px(s.fontSize) && px(s.fontSize) <= 14 && letters.length > 3);
  }).map((e) => ({ where: where(e), found: `${css(e).textTransform === "uppercase" ? "capitals" : ownText(e) === ownText(e).toUpperCase() ? "typed in capitals" : "wide letters"}, spacing ${css(e).letterSpacing}` })));
  {
    const hits = [];
    let tested = 0;
    for (const table of els.filter((e) => e.tagName === "TABLE")) {
      const rows = [...table.tBodies].flatMap((b) => [...b.rows]);
      for (let i = 0; rows.length > 2 && i < rows[0].cells.length; i++) {
        const cells = rows.map((r) => r.cells[i]).filter(Boolean);
        if (!cells.every((c) => /^[^\p{L}]*\d[^\p{L}]*$/u.test(c.innerText.trim()))) continue;
        tested++;
        const leaf = texts.find((t) => cells[0].contains(t)) ?? cells[0], s = css(leaf);
        if (!s.fontVariantNumeric.includes("tabular-nums") && !s.fontFeatureSettings.includes("tnum") && !/mono/i.test(s.fontFamily)) hits.push({ where: where(table), found: `column ${i + 1}: ${cells.slice(0, 2).map((c) => c.innerText.trim()).join(", ")} without tabular figures` });
      }
    }
    put("TYP-4", tested, hits);
  }
  {
    const fam = new Map();
    for (const e of typed) { const f = split(css(e).fontFamily)[0].replace(/["']/g, ""); fam.set(f, (fam.get(f) ?? 0) + 1); }
    const list = [...fam].sort((a, b) => b[1] - a[1]).map(([f, n]) => `${f} (${n})`);
    put("TYP-5", typed.length, fam.size > cfg.families ? [{ where: "whole screen", found: list.join(", ") }] : [], { uses: list });
  }

  // Surfaces
  const shadows = els.filter((e) => css(e).boxShadow !== "none").flatMap((e) => split(css(e).boxShadow).map((v) => {
    const color = v.match(/(rgba?|color|oklch|oklab|lab|lch|hsl)\([^)]*\)/)?.[0] ?? "rgb(0,0,0)";
    const [x, y, blur, spread] = v.replace(color, "").trim().split(/\s+/).map(px);
    return { e, x, y, blur, spread, inset: v.includes("inset"), c: rgba(color) };
  })).filter((s) => s.c[3] > 0.01);
  results["SUR-1"] = { status: "list", tested: els.length, hits: grouped(shadows.filter((s) => !s.inset && s.blur > 3).map((s) => ({ e: s.e, found: `${s.x} ${s.y} ${s.blur}px at ${Math.round(s.c[3] * 100)}%, position ${css(s.e).position}` }))) };
  const radius = (e) => { const s = css(e), v = s.borderTopLeftRadius, r = v.includes("%") ? (parseFloat(v) / 100) * rect(e).width : px(v); return { r: round(r), full: r >= Math.min(rect(e).width, rect(e).height) / 2 - 0.5 && r > 0 }; };
  const rounded = els.filter((e) => isBox(e) && radius(e).r > 0);
  put("SUR-3", rounded.length, grouped(rounded.filter((e) => !radius(e).full && !cfg.radii.includes(radius(e).r)).map((e) => ({ e, found: `${radius(e).r}px` }))));
  {
    const hits = [];
    let tested = 0;
    for (const e of rounded) {
      let p = e.parentElement;
      while (p && !(isBox(p) && els.includes(p))) p = p.parentElement;
      const a = radius(e);
      if (!p || a.full) continue;
      const b = radius(p);
      if (b.full || b.r === 0) continue;
      tested++;
      const inset = Math.min(rect(e).left - rect(p).left, rect(p).right - rect(e).right, Math.max(0, Math.min(rect(e).top - rect(p).top, rect(p).bottom - rect(e).bottom)));
      const want = Math.max(4, b.r - inset);
      if (a.r > b.r) hits.push({ e, found: `${a.r}px inside ${b.r}px` });
      else if (inset >= 1 && inset < b.r && a.r > want + 2) hits.push({ e, found: `${a.r}px, ${round(inset)}px inside a ${b.r}px corner; should be ${round(want)}px` });
    }
    put("SUR-4", tested, grouped(hits));
  }

  // Controls
  {
    const list = controls.filter((e) => (isButton(e) || isField(e)) && !e.matches("textarea") && texts.filter((t) => e.contains(t)).length < 3);
    put("CTL-1", list.length, grouped(list.filter((e) => { const h = rect(e).height; return !cfg.heights.some(([a, b]) => h >= a - 0.5 && h <= b + 0.5); }).map((e) => ({ e, found: `${round(rect(e).height)}px high` }))));
    const icons = all.filter((e) => e instanceof SVGSVGElement && rect(e).width <= 32 && !e.parentElement.closest("svg"));
    const size = new Map();
    for (const e of icons) { const k = `${round(rect(e).width)}px`; size.set(k, (size.get(k) ?? 0) + 1); }
    const uses = [...size].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} (${n})`);
    put("CTL-2", icons.length, size.size > 2 ? [{ where: "whole screen", found: `${size.size} icon sizes: ${uses.join(", ")}` }] : [], { uses });
  }

  // Decoration
  {
    const hits = [];
    for (const e of all) for (const pseudo of [undefined, "::before", "::after"]) {
      const s = pseudo ? getComputedStyle(e, pseudo) : css(e);
      if (pseudo && s.content === "none") continue;
      if (s.backgroundImage.includes("gradient(")) {
        const stops = (s.backgroundImage.match(/(rgba?|color|oklch|oklab|lab|lch|hsl)\([^)]*\)/g) ?? []).map(rgba);
        if (s.backgroundClip === "text" || s.webkitBackgroundClip === "text") hits.push({ e, found: "gradient text" });
        else if (stops.some((c) => c[3] > 0.02 && chroma(c) > 24)) hits.push({ e, found: `gradient ${[...new Set(stops.map(hex))].join(" to ")}` });
      }
      const blur = s.filter.match(/blur\(([\d.]+)px\)/)?.[1];
      if (blur > 16) hits.push({ e, found: `blurred by ${blur}px` });
    }
    for (const s of shadows) if (s.blur > 3 && chroma(s.c) > 40) hits.push({ e: s.e, found: `colored shadow ${hex(s.c)}, ${s.blur}px` });
    put("DEC-1", all.length, grouped(hits));
    const emoji = /\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F|\u2728/u;
    put("DEC-2", texts.length, texts.filter((e) => emoji.test(ownText(e))).map((e) => ({ where: where(e), found: ownText(e).match(emoji)[0] })));
  }

  // Motion
  const easeIn = (v) => { if (v === "ease-in") return true; const n = v.match(/cubic-bezier\(([^)]+)\)/)?.[1].split(",").map(Number); return !!n && n[0] >= 0.4 && n[1] <= 0.05 && n[2] >= 0.9; };
  const once = moves.filter((m) => !m.loop);
  put("MOT-2", once.length, grouped(once.filter((m) => m.d > cfg.maxMs || easeIn(m.ease)).map((m) => ({ e: m.e, found: `${m.type}${m.type === "transition" ? ` of ${m.props[0]}` : ""}: ${m.d}ms${easeIn(m.ease) ? ", ease-in" : ""}` }))));
  put("MOT-3", moves.length, grouped(moves.filter((m) => m.props.some((p) => LAYOUT.test(p))).map((m) => ({ e: m.e, found: `${m.type} of ${m.props.filter((p) => LAYOUT.test(p)).join(", ")}` }))));
  put("MOT-4", moves.length, grouped(moves.filter((m) => m.loop).map((m) => ({ e: m.e, found: `${m.type} never ends` }))));

  // Baseline
  {
    // Per theme: the house gray for dark is the label gray in light, and gets no exemption there.
    const second = (cfg.secondary[matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"] ?? []).map(rgba), near = (c) => second.some((s) => [0, 1, 2].every((i) => Math.abs(s[i] - c[i]) < 6));
    const hits = [], unknown = [];
    let tested = 0;
    for (const e of texts) {
      if (off(e) || e.closest("[aria-hidden=true]")) continue;
      const bg = behind(e);
      if (!bg) { unknown.push({ e, found: "on an image or gradient" }); continue; }
      tested++;
      const c = textColor(e, bg), r = contrast(c, bg), light = near(rgba(css(e).color)), min = light || px(css(e).fontSize) >= 24 ? 3 : 4.5;
      if (r < min - 0.05) hits.push({ e, found: `${hex(c)} on ${hex(bg)} is ${round(r)}:1, needs ${min}:1` });
    }
    put("FUN-1", tested, grouped(hits), unknown.length ? { unverified: grouped(unknown) } : {});
  }
  const target = (e) => (e.matches("input[type=checkbox], input[type=radio]") && e.closest("label") ? rect(e.closest("label")) : rect(e));
  const inline = (e) => e.matches("a") && css(e).display === "inline" && e.parentElement && ownText(e.parentElement).length > 0;
  put("FUN-2", controls.length, grouped(controls.filter((e) => !inline(e) && (target(e).width < 23.5 || target(e).height < 23.5)).map((e) => ({ e, found: `${round(target(e).width)} x ${round(target(e).height)}px` }))));
  const name = (e) => e.getAttribute("aria-label")?.trim() || (e.getAttribute("aria-labelledby") ?? "").split(/\s+/).map((i) => i && document.getElementById(i)?.textContent.trim()).join("") || [...(e.labels ?? [])].map((l) => l.textContent.trim()).join("") || e.title?.trim() || (!isField(e) && (e.innerText?.trim() || e.value)) || e.querySelector("img[alt]:not([alt='']), svg title, svg[aria-label]");
  put("FUN-3", controls.length, controls.filter((e) => !name(e)).map((e) => ({ where: where(e), found: isField(e) ? `field with no label${e.placeholder ? ` (placeholder "${e.placeholder}" does not count)` : ""}` : "no name" })));
  {
    const focusable = `${CONTROL}, [tabindex]:not([tabindex="-1"]), [contenteditable=true], label`;
    const list = els.filter((e) => (e.hasAttribute("onclick") || css(e).cursor === "pointer") && !e.closest(focusable) && !e.matches(focusable));
    put("FUN-4", controls.length + list.length, list.filter((e) => !list.includes(e.parentElement)).map((e) => ({ where: where(e), found: "looks clickable, cannot take focus" })).concat(controls.filter((e) => e.tabIndex < 0 && !off(e) && !e.matches("[role=tab], [role=option], [role=menuitem]")).map((e) => ({ where: where(e), found: "removed from the tab order" }))));
  }
  {
    const hits = [], doc = document.documentElement;
    if (doc.scrollWidth > innerWidth + 1) hits.push({ where: "whole page", found: `${doc.scrollWidth}px wide in a ${innerWidth}px window` });
    for (const e of texts) {
      const s = css(e);
      if (!/hidden|clip/.test(s.overflowX + s.overflowY)) continue;
      if (e.scrollWidth > e.clientWidth + 1 && s.textOverflow !== "ellipsis") hits.push({ where: where(e), found: `text is ${e.scrollWidth - e.clientWidth}px too wide` });
      else if (e.scrollHeight > e.clientHeight + 3 && s.webkitLineClamp === "none") hits.push({ where: where(e), found: `text is ${e.scrollHeight - e.clientHeight}px too tall` });
    }
    for (const e of texts) { // text that runs out of the button, field or row it sits in
      const c = controls.find((c) => c !== e && c.contains(e));
      if (!c || isField(c) || /hidden|clip/.test(css(e).overflowX)) continue;
      const r = document.createRange(); r.selectNodeContents(e);
      const t = r.getBoundingClientRect(), b = c.getBoundingClientRect();
      const out = Math.max(b.top - t.top, t.bottom - b.bottom, b.left - t.left, t.right - b.right);
      if (out > 1) hits.push({ where: where(e), found: `text runs ${round(out)}px out of its ${c.tagName.toLowerCase()}` });
    }
    put("FUN-5", texts.length, hits);
  }

  // Tables of five columns or more: rows are alike, side by side, with the same number of cells.
  {
    const hits = { "TAB-1": [], "TAB-2": [], "TAB-3": [] };
    let tested = 0;
    const cellsOf = (e) => { const c = kids(e); return c.length === 1 && c[0].children.length ? cellsOf(c[0]) : c; };
    const across = (c) => c.length >= 5 && c.every((x, i) => !i || (rect(x).left > rect(c[i - 1]).left && rect(x).top < rect(c[i - 1]).bottom));
    const span = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
    const number = /^[-+(]?\s*[$\u20ac\u00a3]?\s*\d[\d.,\s]*\s*%?\)?$/;
    for (const box of els) {
      const rows = kids(box).map((e) => ({ e, c: cellsOf(e) })).filter((r) => across(r.c));
      if (rows.length < 3 || rows.length < kids(box).length * 0.6) continue;
      const n = rows[1].c.length, body = rows.filter((r) => r.c.length === n && !r.c.some((x) => x.matches("th[scope=col], [role=columnheader]")));
      if (body.length < 3) continue;
      tested++;
      const before = box.tagName === "TBODY" ? box.parentElement.tHead?.rows[0] : box.previousElementSibling;
      const head = rows.find((r) => !body.includes(r))?.c ?? (before && kids(before).length === n ? kids(before) : null);
      for (let i = 0; i < n; i++) {
        const cells = body.map((r) => r.c[i]).filter((x) => x.innerText.trim()), text = cells.map((x) => x.innerText.trim());
        if (cells.length < 3) continue;
        const spans = cells.map(span), rights = spans.map((r) => r.right), lefts = spans.map((r) => r.left), spread = (v) => Math.max(...v) - Math.min(...v);
        const title = head?.[i]?.innerText.trim() || `column ${i + 1}`, digits = text.every((t) => number.test(t));
        if (digits && spread(spans.map((r) => r.width)) > 2 && spread(rights) > 2) hits["TAB-1"].push({ where: where(box), found: `"${title}": numbers are not right-aligned` });
        else if (head?.[i]?.innerText.trim()) {
          const h = span(head[i]), right = spread(rights) <= 2 && spread(lefts) > 2;
          if (right ? Math.abs(h.right - rights[0]) > 3 : spread(lefts) <= 2 && Math.abs(h.left - lefts[0]) > 3) hits["TAB-1"].push({ where: where(box), found: `"${title}": the heading does not line up with its column` });
        }
      }
      const heights = [...new Set(body.map((r) => Math.round(rect(r.e).height)))].sort((a, b) => a - b);
      if (heights.at(-1) - heights[0] > 1) hits["TAB-2"].push({ where: where(box), found: `row heights ${heights.join(", ")}` });
      const line = (e, side) => [e, ...kids(e)].some((x) => px(css(x)[`border${side}Width`]) > 0 && css(x)[`border${side}Style`] !== "none" && rgba(css(x)[`border${side}Color`])[3] > 0);
      if (cfg.rows === "lines" && !body.slice(1).every((r, i) => line(r.e, "Top") || line(body[i].e, "Bottom"))) hits["TAB-2"].push({ where: where(box), found: "no line between rows" });
      const looks = new Set(body[1].c.map((x) => texts.find((t) => x === t || x.contains(t))).filter(Boolean).map((t) => `${css(t).color} ${css(t).fontWeight}`));
      if (looks.size === 1) hits["TAB-3"].push({ where: where(box), found: "every column has the same color and weight" });
    }
    for (const id of Object.keys(hits)) put(id, tested, hits[id]);
  }
  // Forms of eight fields or more.
  {
    const hits = { "FRM-1": [], "FRM-2": [], "FRM-3": [], "FRM-4": [] };
    let tested = 0;
    for (const form of els.filter((e) => e.matches("form, [role=form]"))) {
      const fields = controls.filter((e) => isField(e) && form.contains(e));
      if (fields.length < 8) continue;
      tested++;
      const w = where(form), first = fields.map(rect);
      const above = fields.filter((e) => { const l = e.labels?.[0], t = l && rect(l); return t && t.height > 0 && !l.contains(e) && t.bottom <= rect(e).top + 2; });
      if (cfg.labels === "beside" && rect(form).width >= 480 && above.length > fields.length / 2) hits["FRM-1"].push({ where: w, found: `${above.length} of ${fields.length} labels are above their field` });
      const list = (v) => [...new Set(v.map(Math.round))].sort((a, b) => a - b).filter((x, i, a) => !i || x - a[i - 1] > 1);
      const lefts = list(first.map((r) => r.left)), widths = list(first.map((r) => r.width));
      if (lefts.length > 1) hits["FRM-2"].push({ where: w, found: `fields start at ${lefts.length} different edges` });
      if (widths.length > 1) hits["FRM-2"].push({ where: w, found: `field widths ${widths.join(", ")}` });
      const titles = els.filter((e) => form.contains(e) && e.matches("h2, h3, h4, h5, legend, [role=heading]")), after = (a, b) => a.compareDocumentPosition(b) & 4;
      const groups = titles.map((t, i) => fields.filter((e) => after(t, e) && !(titles[i + 1] && after(titles[i + 1], e))).length).filter((n) => n);
      if (groups.length < 2) hits["FRM-3"].push({ where: w, found: `${fields.length} fields in one run` });
      else if (Math.max(...groups) > 7) hits["FRM-3"].push({ where: w, found: `a group of ${Math.max(...groups)} fields` });
      const main = controls.find((e) => form.contains(e) && e.matches("button:not([type=button]):not([type=reset]), input[type=submit]"));
      if (main) {
        if (rect(main).top < Math.max(...first.map((r) => r.top))) hits["FRM-4"].push({ where: w, found: `"${(main.innerText || main.value).trim()}" is above the last field` });
        else if (![rect(form).left + px(css(form).paddingLeft) + px(css(form).borderLeftWidth), lefts[0]].some((x) => Math.abs(rect(main).left - x) < 2)) hits["FRM-4"].push({ where: w, found: `"${(main.innerText || main.value).trim()}" is not at the left edge` });
      }
    }
    for (const id of Object.keys(hits)) put(id, tested, hits[id]);
  }

  // Everything on screen, in reading order, for PUR-1.
  const inControl = (e) => { const c = e.parentElement?.closest(CONTROL); return c && controls.includes(c); };
  const inventory = all.filter((e) => e instanceof SVGSVGElement ? !inControl(e) && !e.parentElement.closest("svg") : controls.includes(e) || (texts.includes(e) && !inControl(e)) || e.tagName === "IMG").map((e, i) => {
    const type = e instanceof SVGSVGElement ? "icon" : e.tagName === "IMG" ? "image" : controls.includes(e) ? (isField(e) ? "field" : e.matches("a") ? "link" : "button") : "text";
    const text = type === "text" ? ownText(e) : (e.innerText?.trim() || e.getAttribute?.("aria-label") || e.placeholder || e.alt || "").replace(/\s+/g, " ");
    return `${i + 1}. ${type}: ${text.slice(0, 80) || "(no text)"}${type !== "text" && type !== "icon" && off(e) ? " (disabled)" : ""}`;
  });

  // What each style area uses and how often, most used first, to tell a deliberate style from strays.
  const tally = (list) => { const m = new Map(); for (const v of list) m.set(v, (m.get(v) ?? 0) + 1); return [...m].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([v, n]) => `${v} (${n})`); };
  const strong = (list) => list.map((c) => rgba(c)).filter((c) => c[3] > 0.3 && chroma(c) > 24).map(hex);
  const inUse = {
    families: tally(typed.map((e) => split(css(e).fontFamily)[0].replace(/["']/g, ""))),
    sizes: tally(typed.map((e) => `${round(px(css(e).fontSize))}px`)),
    weights: tally(typed.map((e) => css(e).fontWeight)),
    textColors: tally(typed.map((e) => hex(rgba(css(e).color)))),
    strongColors: tally([...strong(typed.map((e) => css(e).color)).map((c) => `text ${c}`), ...strong(els.map((e) => css(e).backgroundColor)).map((c) => `fill ${c}`)]),
    corners: tally(els.filter(isBox).map((e) => (radius(e).full ? "full" : `${radius(e).r}px`))),
    shadows: tally(shadows.map((s) => `${s.x} ${s.y} ${s.blur}px`)),
    spacing: tally(els.flatMap((e) => { const s = css(e); return [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft, s.rowGap, s.columnGap].map(px).filter((v) => v > 0).map((v) => `${round(v)}px`); })),
    controlHeights: tally(controls.filter((e) => isButton(e) || (isField(e) && !e.matches("textarea"))).map((e) => `${round(rect(e).height)}px`)),
    speeds: tally(once.map((m) => `${m.d}ms`)),
  };

  // Colors in use, and small colored marks with no words: measure.mjs compares them.
  const colorUse = (list) => { const m = new Map(); for (const [e, c] of list) if (c[3] > 0.6) m.has(hex(c)) ? m.get(hex(c)).count++ : m.set(hex(c), { hex: hex(c), count: 1, strong: chroma(c) > 40, where: where(e) }); return [...m.values()]; };
  const marks = els.filter((e) => { const r = rect(e), c = rgba(css(e).backgroundColor); return r.width <= 16 && r.height <= 16 && c[3] > 0.6 && chroma(c) > 40 && !e.matches(CONTROL) && !e.textContent.trim(); });
  const colorsUsed = {
    text: colorUse(texts.filter((e) => !off(e)).map((e) => [e, rgba(css(e).color)])),
    border: colorUse(els.filter((e) => borders(css(e))).map((e) => [e, rgba(css(e)[["Top", "Right", "Bottom", "Left"].map((k) => `border${k}Color`).find((k) => px(css(e)[k.replace("Color", "Width")]) > 0) ?? "borderTopColor"])])),
    marks: marks.map((e) => ({ hex: hex(rgba(css(e).backgroundColor)), named: !!(e.getAttribute("aria-label") || e.title), where: where(e), beside: (e.parentElement.innerText ?? "").trim().replace(/\s+/g, " ").slice(0, 60) })),
  };

  // Signs of the project's own design system.
  const vars = new Set(), text = sheets.rules.map((r) => r.style?.cssText ?? "").join(";");
  for (const r of sheets.rules) for (const p of r.style ?? []) if (p.startsWith("--")) vars.add(p);
  return {
    page: {
      title: document.title,
      systemSigns: { customProperties: vars.size, timesUsed: (text.match(/var\(--/g) ?? []).length, examples: [...vars].slice(0, 8) },
      inUse,
      ...(sheets.blocked && { notRead: `${sheets.blocked} style sheets from other sites` }),
      ...(document.querySelector("iframe") && { frames: "Content inside iframes was not measured" }),
    },
    results,
    inventory,
    colorsUsed,
  };
}
