import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"

import { getAssigneeLabel, getInitials } from "@/lib/task-utils"
import type { Assignee } from "@/types/task"

interface UserAvatarProps {
  user: Assignee | null
}

export function UserAvatar({ user }: UserAvatarProps) {
  if (!user) {
    return (
      <span className="truncate text-sm text-muted-foreground">
        Non assignée
      </span>
    )
  }

  return (
    <div className="flex min-w-0 items-center gap-2">
      <Avatar className="size-7">
        <AvatarFallback className="text-xs">
          {getInitials(user)}
        </AvatarFallback>
      </Avatar>
      <span className="truncate text-sm text-muted-foreground">
        {getAssigneeLabel(user)}
      </span>
    </div>
  )
}
