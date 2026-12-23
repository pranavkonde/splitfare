import { test } from "node:test";
import assert from "node:assert/strict";
import { calculatePercentageSplit, validateExactSplit } from "../lib/splits.ts";

test("exact splits reject negative offsets even when the total matches", () => {
  assert.equal(validateExactSplit(10, [
    { userId: "a", amount: 11 },
    { userId: "b", amount: -1 },
  ]), false);
  assert.equal(validateExactSplit(10, [
    { userId: "a", amount: 10 },
    { userId: "b", amount: 0 },
  ]), true);
});

for (const percentage of [49.9995, 50.0005]) {
  test(`percentage total of ${50 + percentage}% preserves every cent`, () => {
    const result = calculatePercentageSplit(100000, [
      { userId: "a", percentage: 50 },
      { userId: "b", percentage },
      { userId: "c", percentage: 0 },
    ]);
    const cents = result.map(({ amount }) => Math.round(amount * 100));
    assert.equal(cents[0] + cents[1], 10000000);
    assert.equal(cents[2], 0);
  });
}
