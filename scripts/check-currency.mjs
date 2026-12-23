import { test } from "node:test";
import assert from "node:assert/strict";
import { formatCurrencyInput, parseCurrency } from "../lib/currency.ts";

test("typing cents preserves the separator and intermediate zero", () => {
  let draft = "";
  for (const key of "12.05") draft = formatCurrencyInput(draft + key);
  assert.equal(draft, "$12.05");
  assert.equal(parseCurrency(draft), 12.05);
});

test("clearing the field and typing a leading decimal", () => {
  assert.equal(formatCurrencyInput("$"), "");
  assert.equal(formatCurrencyInput(".5"), "$0.5");
});

test("submitted amounts match the displayed precision", () => {
  const draft = formatCurrencyInput("1234.567");
  assert.equal(draft, "$1,234.56");
  assert.equal(parseCurrency(draft), 1234.56);
});
