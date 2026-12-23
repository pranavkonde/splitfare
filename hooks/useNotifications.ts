"use client";

import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usePrivy } from "@privy-io/react-auth";
import { apiClient } from "@/lib/api-client";
import { Notification } from "@/lib/validations";
import { resolvePrivyAccessToken } from "@/lib/privy-token";

export function useNotifications() {
  const { authenticated, ready, user, getAccessToken } = usePrivy();
  const accountId = ready && authenticated ? user?.id : undefined;
  const queryKey = ["notifications", accountId] as const;
  const queryClient = useQueryClient();

  const fetchNotifications = useCallback(async (): Promise<Notification[]> => {
    if (!accountId) return [];

    const token = await resolvePrivyAccessToken(getAccessToken);
    if (!token) return [];

    apiClient.setToken(token);
    return apiClient.notifications.list();
  }, [accountId, getAccessToken]);

  const notificationsQuery = useQuery<Notification[]>({
    queryKey,
    queryFn: fetchNotifications,
    enabled: Boolean(accountId),
    refetchInterval: accountId ? 30000 : false,
    refetchOnWindowFocus: false,
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (id: string) => {
      const token = await resolvePrivyAccessToken(getAccessToken);
      if (!token) return;

      apiClient.setToken(token);
      await apiClient.notifications.markAsRead(id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey, exact: true });
    },
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      const token = await resolvePrivyAccessToken(getAccessToken);
      if (!token) return;

      apiClient.setToken(token);
      await apiClient.notifications.markAllAsRead();
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey, exact: true });
    },
  });

  const notifications = accountId ? notificationsQuery.data ?? [] : [];
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return {
    notifications,
    unreadCount,
    isLoading: notificationsQuery.isLoading,
    error: notificationsQuery.error instanceof Error ? notificationsQuery.error.message : null,
    markAsRead: (id: string) => markAsReadMutation.mutateAsync(id),
    markAllAsRead: () => markAllAsReadMutation.mutateAsync(),
    refresh: () => notificationsQuery.refetch(),
  };
}
