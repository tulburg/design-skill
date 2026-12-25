// Wide tables and long forms: planted faults are found, the refactored ones pass, and a project keeps its style. Needs Chrome.
import test from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const measure = async (file, ...args) => JSON.parse((await promisify(execFile)(process.execPath, [at("../skill/scripts/measure.mjs"), at(file), ...args], { maxBuffer: 1e8 })).stdout);
const fails = (r) => Object.keys(r.results).filter((id) => r.results[id].status === "fail").sort();
const only = (r, kind) => fails(r).filter((id) => id.startsWith(kind));
const own = ["--style", at("fixtures/tables-forms-style.json")];

test("tables and forms", { concurrency: true }, async (t) => {
  await Promise.all([
    t.test("planted table faults are found", async () => assert.deepEqual(fails(await measure("../examples/parts/before.html")), ["FUN-4", "SPC-4", "TAB-1", "TAB-2", "TAB-3", "TYP-2", "TYP-4"])),
    t.test("planted form faults are found", async () => assert.deepEqual(fails(await measure("../examples/supplier/before.html")), ["FRM-1", "FRM-2", "FRM-3", "FRM-4"])),
    t.test("the refactored table passes", async () => {
      const r = await measure("../examples/parts/after.html");
      assert.deepEqual(fails(r), []);
      for (const id of ["TAB-1", "TAB-2", "TAB-3"]) assert.ok(r.pass.includes(id), `${id} was tested`);
    }),
    t.test("the refactored form passes, also with errors showing", async () => {
      const r = await measure("../examples/supplier/after.html", "--click", "#fm .primary");
      assert.deepEqual(fails(r), []);
      for (const id of ["FRM-1", "FRM-2", "FRM-3", "FRM-4"]) assert.ok(r.pass.includes(id), `${id} was tested`);
    }),
    t.test("a project keeps its own rows, and the other faults stay", async () => assert.deepEqual(only(await measure("../examples/parts/before.html", ...own), "TAB"), ["TAB-1", "TAB-3"])),
    t.test("a project keeps labels above, and the other faults stay", async () => assert.deepEqual(only(await measure("../examples/supplier/before.html", ...own), "FRM"), ["FRM-2", "FRM-3", "FRM-4"])),
  ]);
});
