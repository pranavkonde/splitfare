import { describe, it, expect } from "vitest";
import { expenseCursor, expensePageFilter } from "../lib/expense-pagination";
import { ExpenseFilterSchema } from "../lib/validations/expense";

const row = {
  id: "21d83919-d8f2-4176-80c4-a3f9f3c011e9",
  created_at: "2026-02-08T12:15:30.123456+00:00",
  total_amount: "12.50",
};

describe("expense pagination", () => {
  for (const sortBy of ["amount", "date"] as const) {
    for (const order of ["asc", "desc"] as const) {
      it(`uses a stable ID tie breaker for ${sortBy} ${order}`, () => {
        const cursor = expenseCursor(row, sortBy);
        const params = new URLSearchParams({ cursor });
        expect(ExpenseFilterSchema.parse({ sortBy, cursor: params.get("cursor") }).cursor).toBe(cursor);
        const op = order === "asc" ? "gt" : "lt";
        const key = sortBy === "amount" ? "total_amount" : "created_at";
        const value = row[key];
        expect(expensePageFilter(cursor, sortBy, order)).toBe(
          `${key}.${op}.${value},and(${key}.eq.${value},id.${op}.${row.id})`
        );
      });
    }
  }

  it("accepts a legacy timestamp only for date order", () => {
    expect(expensePageFilter(row.created_at, "date", "desc")).toBe("created_at.lt." + row.created_at);
    expect(ExpenseFilterSchema.safeParse({ sortBy: "amount", cursor: row.created_at }).success).toBe(false);
  });

  it("rejects malformed values before building filters", () => {
    for (const cursor of ["12|bad", "12.50|", "12.5,extra|" + row.id, "12|" + row.id + "|extra"]) {
      expect(() => expensePageFilter(cursor, "amount", "asc")).toThrow();
    }
  });
});
