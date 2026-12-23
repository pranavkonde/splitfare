import { expect, it, vi } from "vitest";
import { useExpenses } from "../hooks/useExpenses";
import { useMedia } from "../hooks/useMedia";

const state = vi.hoisted(() => ({
  session: { ready: true, authenticated: true, user: { id: "a" } },
  query: vi.fn(),
}));
vi.mock("@privy-io/react-auth", () => ({ usePrivy: () => state.session }));
vi.mock("@tanstack/react-query", () => ({ useInfiniteQuery: state.query }));

function options(id: string, ready = true, limit = 20) {
  state.session.user.id = id;
  state.session.ready = ready;
  state.query.mockClear();
  useExpenses({ groupId: "group" });
  useMedia({ groupId: "group", limit });
  return state.query.mock.calls.map(([query]) => query);
}

it("isolates both group lists across account switches", () => {
  const first = options("a");
  const second = options("b");
  for (const index of [0, 1]) {
    expect(first[index].queryKey).not.toEqual(second[index].queryKey);
    expect(first[index].queryKey.slice(0, 2)).toEqual(second[index].queryKey.slice(0, 2));
  }
});

it("waits for the session before loading either list", () => {
  for (const query of options("a", false)) expect(query.enabled).toBe(false);
});

it("distinguishes media page sizes", () => {
  expect(options("a")[1].queryKey).not.toEqual(options("a", true, 10)[1].queryKey);
});
