import assert from "node:assert/strict";
import test from "node:test";
import { parseContributions } from "../src/lib/github-contributions.ts";

test("calendar dates are sorted chronologically rather than GitHub's weekday row order", () => {
  const html = `
    <td data-date="2026-11-15" id="day-2" data-level="4"></td>
    <tool-tip for="day-2">1,234 contributions on November 15th.</tool-tip>
    <td data-level='0' id='day-1' data-date='2026-11-14'></td>
    <tool-tip for='day-1'>No contributions on November 14th.</tool-tip>
    <td id="day-0" data-date="2026-11-13" data-level="1"></td>
    <tool-tip for="day-0">1 contribution on November 13th.</tool-tip>
    <td class="empty"></td>`;
  assert.deepEqual(parseContributions(html), [
    { date: "2026-11-13", count: 1, level: 1 },
    { date: "2026-11-14", count: 0, level: 0 },
    { date: "2026-11-15", count: 1234, level: 4 },
  ]);
});

test("missing or changed upstream calendar markup fails rather than fabricating activity", () => {
  const valid = '<td id="day" data-date="2026-11-15" data-level="2"></td><tool-tip for="day">3 contributions on November 15th.</tool-tip>';
  for (const html of ["<html>Sign in</html>", valid.replace('data-level="2"', 'data-level="9"'), valid.replace("2026-11-15", "2026-02-31"), valid.replace('for="day"', 'for="unknown"')]) {
    assert.throws(() => parseContributions(html));
  }
});
