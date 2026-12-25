let O = [{"id": "WO-2291", "what": "Boiler pressure drops overnight", "at": "Mill House", "who": "Dara Quinn", "due": "Today", "s": "approve", "note": "Expansion vessel has lost its charge. Replacing it takes half a day, with no heating from 9:00 to 13:00.", "cost": 1840},
  {"id": "WO-2290", "what": "Lift B stops between floors", "at": "Canal Court", "who": "Yusuf Kaya", "due": "Yesterday", "s": "late", "note": "The engineer is on site and waiting for access to the motor room.", "cost": 0},
  {"id": "WO-2288", "what": "Replace fire door closer, floor 3", "at": "Mill House", "who": "Dara Quinn", "due": "27 Dec", "s": "progress", "note": "The new closer is in the store room.", "cost": 0},
  {"id": "WO-2286", "what": "Smoke alarm chirps, flat 3", "at": "Station Works", "who": "Sam Okoro", "due": "27 Dec", "s": "progress", "note": "Battery changed once already. Bring a new unit.", "cost": 0},
  {"id": "WO-2285", "what": "Car park light flickers", "at": "Canal Court", "who": "Yusuf Kaya", "due": "28 Dec", "s": "progress", "note": "Second light from the ramp.", "cost": 0},
  {"id": "WO-2280", "what": "Radiator cold in office 4", "at": "Station Works", "who": "Dara Quinn", "due": "29 Dec", "s": "approve", "note": "The valve is stuck. A new one and an hour of work.", "cost": 145},
  {"id": "WO-2275", "what": "Reseal shower, flat 7", "at": "Orchard Row", "who": "Sam Okoro", "due": "30 Dec", "s": "progress", "note": "The tenant is home after 16:00.", "cost": 0},
  {"id": "WO-2272", "what": "Broken window, bike store", "at": "Canal Court", "who": "Yusuf Kaya", "due": "2 Jan", "s": "approve", "note": "Safety glass, cut to size.", "cost": 320},
  {"id": "WO-2283", "what": "Repaint stairwell, ground to 2", "at": "Mill House", "who": "Lena Vogt", "due": "4 Jan", "s": "progress", "note": "White, same as last time.", "cost": 0},
  {"id": "WO-2269", "what": "Door code for new cleaner", "at": "Orchard Row", "who": "Lena Vogt", "due": "5 Jan", "s": "progress", "note": "Starts on the 6th.", "cost": 0},
  {"id": "WO-2287", "what": "Annual gas safety check", "at": "Orchard Row", "who": "Lena Vogt", "due": "22 Dec", "s": "done", "note": "Passed. The certificate is in the building file.", "cost": 0},
  {"id": "WO-2281", "what": "Entry phone has no sound", "at": "Canal Court", "who": "Sam Okoro", "due": "21 Dec", "s": "done", "note": "Replaced the speaker.", "cost": 0},
  {"id": "WO-2279", "what": "Gutter blocked above entrance", "at": "Orchard Row", "who": "Yusuf Kaya", "due": "20 Dec", "s": "done", "note": "Cleared. Check again in autumn.", "cost": 0},
  {"id": "WO-2274", "what": "Emergency lights test", "at": "Station Works", "who": "Dara Quinn", "due": "19 Dec", "s": "done", "note": "All 24 lights stayed on for three hours.", "cost": 0}];
// The app itself, shared by both pages. Each page sets `motion`, which decides how a change is shown.
const $ = (i) => document.getElementById(i), esc = (t) => String(t).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const S = { approve: ["Needs approval", "late"], late: ["Overdue", "bad"], progress: ["In progress", "soft2"], done: ["Done", "ok"] };
const F = { all: ["All orders", () => true], approve: ["Needs you", (o) => o.s === "approve"], late: ["Overdue", (o) => o.s === "late"], done: ["Done", (o) => o.s === "done"] };
let f = "all", sel = O[0].id, before = null, next = 2292;
const list = () => O.filter((o) => F[f][1](o) && `${o.id} ${o.what} ${o.at} ${o.who}`.toLowerCase().includes($("q").value.trim().toLowerCase())).sort((a, b) => (a.s === "done") - (b.s === "done"));
const rowHTML = (o) => `<button class="row${o.s === "done" ? " past" : ""}" data-id="${o.id}" ${o.id === sel ? 'aria-current="true"' : ""} onclick="pick('${o.id}')"><span class="mono sub cut">${o.id}</span><span class="what cut" title="${esc(o.what)}">${esc(o.what)}</span><span class="sub cut">${esc(o.at)}</span><span class="due">${o.due}</span><span class="${S[o.s][1]} st">${S[o.s][0]}</span></button>`;
function draw() {
  $("nav").innerHTML = Object.entries(F).map(([k, [t, has]]) => `<button class="side" aria-pressed="${k === f}" onclick="show('${k}')"><span>${t}</span><span class="label">${O.filter(has).length}</span></button>`).join("");
  const l = list();
  $("rows").innerHTML = l.map((o) => `<li>${rowHTML(o)}</li>`).join("") || `<li class="none"><p>${$("q").value.trim() ? `No order matches "${esc($("q").value.trim())}".` : "No orders here."}</p><button class="btn" onclick="clearAll()">Show all orders</button></li>`;
  detail();
}
function detail() {
  const o = O.find((x) => x.id === sel);
  $("d").innerHTML = !o ? "<p>Select an order to see its details.</p>" : `<div class="top"><h2>${esc(o.what)}</h2><button class="btn" onclick="remove()">Remove</button></div>
    <dl><dt>Status</dt><dd class="${S[o.s][1]}">${S[o.s][0]}</dd><dt>Building</dt><dd>${esc(o.at)}</dd><dt>Assigned to</dt><dd>${o.who}</dd><dt>Due</dt><dd>${o.due}</dd>${o.cost ? `<dt>Quote</dt><dd>$${o.cost.toLocaleString("en")}</dd>` : ""}</dl>
    ${o.note ? `<p class="body">${esc(o.note)}</p>` : ""}${o.s === "done" ? "" : `<div class="line">${o.s === "approve" ? `<button class="btn primary" id="go" onclick="approve(this)">Approve quote</button>` : `<button class="btn primary" id="go" onclick="finish()">Mark as done</button>`}</div>`}`;
}
const say = (t, old) => { before = old; $("dt").textContent = t; motion.open($("done"), true); };
const now = () => ({ O: structuredClone(O), sel });
function pick(id) { sel = id; document.querySelectorAll(".row").forEach((r) => r.dataset.id === id ? r.setAttribute("aria-current", "true") : r.removeAttribute("aria-current")); detail(); }
function show(k) { f = k; motion.filter(draw); document.querySelector('.side[aria-pressed="true"]').focus(); }
function clearAll() { f = "all"; $("q").value = ""; draw(); $("q").focus(); }
function finish() { const o = O.find((x) => x.id === sel), old = now(), i = list().indexOf(o); motion.list(() => { o.s = "done"; const l = list().filter((x) => x.s !== "done"); sel = (l[Math.min(i, l.length - 1)] ?? o).id; draw(); }); say(`${o.what}: done.`, old); $("go")?.focus({ preventScroll: true }); }
function remove() { const o = O.find((x) => x.id === sel), old = now(), i = list().indexOf(o); motion.list(() => { O = O.filter((x) => x !== o); const l = list(); sel = (l[Math.min(i, l.length - 1)] ?? {}).id; draw(); }); say(`${o.what}: removed.`, old); $("un").focus({ preventScroll: true }); }
function approve(b) {
  const id = sel, o = O.find((x) => x.id === id);
  if (b.getAttribute("aria-busy")) return;
  b.setAttribute("aria-busy", "true");
  const t = setTimeout(() => { if (b.isConnected) b.innerHTML = '<span class="spin"></span>Sending approval'; }, 400);
  setTimeout(() => { clearTimeout(t); const old = now(); o.s = "progress"; motion.change(id, draw); say(`${o.what}: quote approved.`, { ...old, sel: id }); }, 1100); // stands in for a request
}
$("un").onclick = () => { motion.list(() => { ({ O, sel } = before); draw(); }); motion.open($("done"), false); };
$("q").oninput = draw;
$("nw").onclick = () => { const on = $("fm").hidden; motion.open($("fm"), on); if (on) $("w").focus({ preventScroll: true }); };
$("cx").onclick = () => { motion.open($("fm"), false); $("nw").focus(); };
$("w").oninput = () => { $("er").hidden = true; $("w").removeAttribute("aria-invalid"); };
$("fm").onsubmit = (e) => {
  e.preventDefault();
  const what = $("w").value.trim();
  if (!what) { $("er").hidden = false; $("w").setAttribute("aria-invalid", "true"); return $("w").focus(); }
  const old = now(), id = `WO-${next++}`;
  f = "all"; $("q").value = "";
  motion.list(() => { O.unshift({ id, what, at: $("bu").value, who: "Dara Quinn", due: "8 Jan", s: "progress", note: "", cost: 0 }); sel = id; draw(); });
  $("fm").reset(); motion.open($("fm"), false); say(`${what}: added.`, old); $("nw").focus({ preventScroll: true });
};
