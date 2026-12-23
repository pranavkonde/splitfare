import { z } from "zod";

const timestamp = z.string().datetime({ offset: true });
const amount = z.string().regex(/^\d+(?:\.\d+)?$/);
const id = z.string().uuid();

export function validExpenseCursor(cursor: string, sortBy: "date" | "amount") {
  const parts = cursor.split("|");
  if (parts.length === 1) {
    // Older date cursors contained just the timestamp.
    return sortBy === "date" && timestamp.safeParse(cursor).success;
  }
  const value = sortBy === "date" ? timestamp : amount;
  return z.tuple([value, id]).safeParse(parts).success;
}

export function expenseCursor(
  row: { created_at: string; total_amount: number | string; id: string },
  sortBy: "date" | "amount"
) {
  const value = sortBy === "date" ? row.created_at : row.total_amount;
  return [value, row.id].join("|");
}

export function expensePageFilter(
  cursor: string,
  sortBy: "date" | "amount",
  order: "asc" | "desc"
) {
  if (!validExpenseCursor(cursor, sortBy)) throw new Error("Invalid expense cursor");
  const [value, rowId] = cursor.split("|");
  const column = sortBy === "date" ? "created_at" : "total_amount";
  const op = order === "asc" ? "gt" : "lt";
  const beyond = [column, op, value].join(".");
  if (!rowId) return beyond;
  return beyond + ",and(" + column + ".eq." + value + ",id." + op + "." + rowId + ")";
}
