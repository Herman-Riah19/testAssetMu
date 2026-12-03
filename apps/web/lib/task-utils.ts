import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type Assignee,
  type TaskPriority,
  type TaskStatus,
} from "@/types/task"

export const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: "À faire",
  IN_PROGRESS: "En cours",
  DONE: "Terminé",
}

export const STATUS_ORDER: TaskStatus[] = ["TODO", "IN_PROGRESS", "DONE"]

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  LOW: "Basse",
  MEDIUM: "Moyenne",
  HIGH: "Haute",
}

export const PRIORITY_BADGE_VARIANTS: Record<
  TaskPriority,
  "outline" | "secondary" | "destructive"
> = {
  LOW: "outline",
  MEDIUM: "secondary",
  HIGH: "destructive",
}

export function isTaskStatus(value: unknown): value is TaskStatus {
  return (
    typeof value === "string" &&
    (TASK_STATUSES as readonly string[]).includes(value)
  )
}

export function isTaskPriority(value: unknown): value is TaskPriority {
  return (
    typeof value === "string" &&
    (TASK_PRIORITIES as readonly string[]).includes(value)
  )
}

export function getPreviousStatus(status: TaskStatus): TaskStatus | null {
  const index = STATUS_ORDER.indexOf(status)
  return index > 0 ? (STATUS_ORDER[index - 1] ?? null) : null
}

export function getNextStatus(status: TaskStatus): TaskStatus | null {
  const index = STATUS_ORDER.indexOf(status)

  if (index < 0 || index >= STATUS_ORDER.length - 1) {
    return null
  }

  return STATUS_ORDER[index + 1] ?? null
}

export function getAssigneeLabel(user: Assignee): string {
  return user.name?.trim() || user.email
}

export function getInitials(user: Assignee): string {
  const source = user.name?.trim() || user.email.split("@")[0] || "?"
  const words = source.split(/[\s._-]+/).filter(Boolean)
  const first = words[0]

  if (!first) {
    return "?"
  }

  if (words.length === 1) {
    return first.slice(0, 2).toUpperCase()
  }

  const last = words[words.length - 1] ?? first

  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase()
}
