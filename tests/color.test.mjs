// The color math matches known values, palettes are readable, and color faults are found. Needs Chrome.
import test from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { contrast, distance, fromOklch, oklch } from "../skill/scripts/color.mjs";
import { palette } from "../skill/scripts/palette.mjs";

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const measure = async (file) => JSON.parse((await promisify(execFile)(process.execPath, [at("../skill/scripts/measure.mjs"), at(file)], { maxBuffer: 1e8 })).stdout).results;

test("the math matches published values", () => {
  const red = oklch("#ff0000");
  assert.ok(Math.abs(red.L - 0.628) < 0.001 && Math.abs(red.C - 0.2577) < 0.001 && Math.abs(red.H - 29.23) < 0.1);
  assert.equal(contrast("#777777", "#ffffff").toFixed(2), "4.48");
  for (const c of ["#b45309", "#6366f1", "#15803d", "#ffffff", "#000000"]) assert.equal(fromOklch(oklch(c)), c);
  assert.ok(distance("#ff0000", "#008000", "deutan") < distance("#ff0000", "#008000"));
});

for (const brand of ["#0f6674", "#facc15", "#18181b", "#e11d48", "#7c3aed", "#a3e635", "#ffffff"])
  test(`a palette from ${brand} is readable in both themes`, () => {
    const p = palette(brand);
    for (const theme of ["light", "dark"]) assert.deepEqual(p[theme].contrasts.filter((c) => !c.ok), []);
    if (oklch(brand).C > 0.03) assert.equal(p.light.colors.brand, brand);
  });

test("color faults are found, and gone once fixed", async () => {
  const [bad, good] = await Promise.all([measure("fixtures/color-planted.html"), measure("fixtures/color-clean.html")]);
  assert.equal(bad["COL-3"].hits.length, 5);
  assert.equal(bad["COL-4"].status, "fail");
  assert.match(bad["COL-5"].hits[0].found, /#71717a.*#6f7278|#6f7278.*#71717a/);
  for (const id of ["COL-3", "COL-4", "COL-5"]) assert.equal(good[id], undefined, id);
});
