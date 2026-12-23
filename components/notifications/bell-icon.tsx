"use client";

import { useRef, useState } from "react";
import { Bell } from "lucide-react";
import { useNotifications } from "@/hooks/useNotifications";
import { Badge } from "@/components/ui/badge";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { NotificationList } from "./notification-list";
import { Button } from "@/components/ui/button";

export function BellIcon() {
  const { unreadCount } = useNotifications();
  const trigger = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
        variant="ghost" 
        size="icon" 
        className="relative h-10 w-10"
        onClick={() => setIsOpen(true)}
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <Badge 
            variant="warning" 
            className="absolute -top-1 -right-1 h-5 min-w-[20px] flex items-center justify-center p-0 text-[10px] bg-rose-500 text-white"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </Badge>
        )}
      </Button>

      <BottomSheet
        title="Notifications"
        open={isOpen}
        onOpenChange={setIsOpen}
        onCloseFocus={() => trigger.current?.focus()}
      >
        <div className="max-h-[80vh] flex flex-col">
          <NotificationList />
        </div>
      </BottomSheet>
    </>
  );
}
