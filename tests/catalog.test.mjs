// The catalog keeps its promises: every check has every field, IDs are unique and indexed,
// and every taste entry is enforced by at least one check.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const dir = new URL("../skill/references/", import.meta.url);
const read = (f) => readFileSync(new URL(f, dir), "utf8");
const files = readdirSync(dir).filter((f) => /^checks-.*\.md$/.test(f));
const checks = files.flatMap((f) =>
  read(f).split(/\n(?=## )/).slice(1).map((text) => ({ file: f, id: text.match(/^## (\S+)/)[1], text })));

test("every check has every field", () => {
  for (const c of checks) {
    assert.match(c.id, /^[A-Z]{3}-\d+$/, c.id);
    assert.match(c.text, /\n\*\*(must|should)\*\* · (measured|judged) · enforces .+ · from .+\n/, c.id);
    for (const field of ["Rule", "Does not apply", "Verify", "Pass", "Fail", "Fix"])
      assert.match(c.text, new RegExp(`\\n- \\*\\*${field}:\\*\\* \\S`), `${c.id} has no ${field}`);
  }
});

test("IDs are unique and match the index", () => {
  const ids = checks.map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const c of checks) {
    const [, level, kind] = c.text.match(/\*\*(must|should)\*\* · (measured|judged)/);
    const row = read("checks.md").match(new RegExp(`\\| ${c.id} \\| (.+) \\| (\\w+) \\| (\\w+) \\|`));
    assert.ok(row, `${c.id} is not in the index`);
    assert.deepEqual([row[2], row[3]], [level, kind], c.id);
  }
});

test("every taste entry is enforced, and every link points at a real entry", () => {
  const entries = [...read("taste.md").matchAll(/^## (T-\d+)/gm)].map((m) => m[1]);
  const enforced = new Set(checks.flatMap((c) => c.text.match(/enforces (.+?) ·/)[1].split(", ")));
  for (const e of entries) assert.ok(enforced.has(e), `${e} has no check`);
  for (const e of enforced) assert.ok(e === "baseline" || entries.includes(e), `${e} does not exist`);
});

test("measured checks and the script agree", () => {
  const script = ["measure", "page"].map((f) => readFileSync(new URL(`../skill/scripts/${f}.mjs`, import.meta.url), "utf8")).join("");
  for (const c of checks.filter((c) => c.text.includes("· measured ·")))
    assert.ok(script.includes(`"${c.id}"`), `${c.id} is not in the script`);
});
