import { describe, expect, it, vi } from "vitest";
import { useNotifications } from "../hooks/useNotifications";

const state = vi.hoisted(() => ({
  session: { authenticated: true, ready: true, user: { id: "alice" } },
  query: vi.fn(),
  mutation: vi.fn(),
  invalidateQueries: vi.fn(),
}));

vi.mock("react", () => ({ useCallback: (fn: unknown) => fn }));
vi.mock("@privy-io/react-auth", () => ({ usePrivy: () => state.session }));
vi.mock("@/lib/api-client", () => ({ apiClient: {} }));
vi.mock("@/lib/privy-token", () => ({ resolvePrivyAccessToken: vi.fn() }));
vi.mock("@tanstack/react-query", () => ({
  useQuery: state.query,
  useMutation: state.mutation,
  useQueryClient: () => ({ invalidateQueries: state.invalidateQueries }),
}));

describe("notification account changes", () => {
  it("isolates cached results and mutation invalidations by account", () => {
    state.query.mockReturnValue({ data: [{ is_read: false }] });
    useNotifications();
    state.session.user.id = "bob";
    useNotifications();
    expect(state.query.mock.calls[0][0].queryKey).toEqual(["notifications", "alice"]);
    expect(state.query.mock.calls[1][0].queryKey).toEqual(["notifications", "bob"]);
    state.mutation.mock.calls[0][0].onSuccess();
    expect(state.invalidateQueries).toHaveBeenCalledWith({
      queryKey: ["notifications", "alice"], exact: true,
    });
  });

  it("hides cached items while the session is loading", () => {
    state.session.ready = false;
    state.query.mockReturnValue({ data: [{ is_read: false }] });
    expect(useNotifications().unreadCount).toBe(0);
    expect(state.query).toHaveBeenLastCalledWith(expect.objectContaining({ enabled: false }));
  });
});
