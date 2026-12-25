// Motion is recorded from real clicks: planted faults are found, good motion passes, and still is fine. Needs Chrome.
import test from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const record = async (file, ...clicks) => JSON.parse((await promisify(execFile)(process.execPath, [at("../skill/scripts/measure.mjs"), at(file), ...clicks.flatMap((c) => ["--click", c]), "--record"], { maxBuffer: 1e8 })).stdout);
const fails = (r) => Object.keys(r.results).filter((id) => id.startsWith("MOT") && r.results[id].status === "fail");

test("planted motion faults are found", async () => {
  const r = await record("../examples/orders/before.html", "#d .top .btn", "#nw", "#cx");
  assert.deepEqual(fails(r), ["MOT-2", "MOT-3", "MOT-5", "MOT-7", "MOT-8"]);
  assert.match(JSON.stringify(r.results["MOT-7"]), /could not be pressed/);
  assert.ok(r.page.motion[2].settledAfter > r.page.motion[1].settledAfter, "closing is slower than opening");
});

test("good motion passes, with and without reduced motion", async () => {
  assert.deepEqual(fails(await record("../examples/orders/after.html", "#d .top .btn", "#un")), []);
  assert.deepEqual(fails(await record("../examples/orders/after.html", "#nw", "#cx", "#rows li:nth-child(3) button", "#go")), []);
});

test("a screen that stays still has no motion fail", async () => {
  assert.deepEqual(fails(await record("../examples/team/after.html", "#ms li:nth-child(2) button")), []);
});
