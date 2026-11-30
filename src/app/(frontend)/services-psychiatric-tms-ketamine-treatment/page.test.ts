import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const page = readFileSync(new URL("./page.tsx", import.meta.url), "utf8");
const withdrawn = readFileSync(new URL("../ketamine-treatment-resistant-depression-nanaimo/page.tsx", import.meta.url), "utf8");
test("services retains TMS and assessment but withdraws drug promotions", () => {
  assert.match(page, /MEDIA\.tmsClinic/);
  assert.match(page, /id="coverage"/);
  assert.match(page, /Request an assessment/);
  assert.doesNotMatch(page, /id="ketamine"|KETAMINE_GROUPS|ketamineOrchidVial|Rapid-acting potential|Spravato|esketamine/i);
  assert.match(withdrawn, /notFound\(\)/);
});
