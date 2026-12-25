// A project keeps its look, and the faults are found whatever the look. Needs Chrome.
import test from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const measure = async (file, ...args) => JSON.parse((await promisify(execFile)(process.execPath, [at("../skill/scripts/measure.mjs"), at(file), ...args], { maxBuffer: 1e8 })).stdout);
const fails = (r) => Object.keys(r.results).filter((id) => r.results[id].status === "fail").sort();
const paper = ["--style", at("../examples/repairs/paper-style.json")], teal = ["--style", at("../examples/repairs/teal-style.json")];
const planted = ["FUN-3", "HIE-2", "HIE-3", "SPC-1", "SPC-2", "STA-2"];

test("styles", { concurrency: true }, async (t) => {
  await Promise.all([
    t.test("the planted faults are found in the house look", async () => assert.deepEqual(fails(await measure("fixtures/invoices-planted.html")), planted)),
    t.test("and in another look", async () => assert.deepEqual(fails(await measure("fixtures/invoices-planted-paper.html", "--style", at("fixtures/paper-style.json"))), planted)),
    t.test("a refactored screen passes in its own style", async () => assert.deepEqual(fails(await measure("../examples/repairs/paper-after.html", ...paper)), [])),
    t.test("and with only its own colors", async () => {
      const r = await measure("../examples/repairs/teal-after.html", ...teal);
      assert.deepEqual(fails(r), []);
      assert.deepEqual(r.page.values.project, ["secondary"]);
    }),
    t.test("an unknown style key is refused", () => assert.rejects(measure("fixtures/invoices-planted.html", "--style", at("fixtures/unknown-style.json")), /Unknown in/)),
  ]);
});
