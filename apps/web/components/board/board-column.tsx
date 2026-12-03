"use client"

import { useDroppable } from "@dnd-kit/core"
import { InboxIcon } from "lucide-react"

import { Badge } from "@workspace/ui/components/badge"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@workspace/ui/components/empty"
import { cn } from "@workspace/ui/lib/utils"

import { STATUS_LABELS } from "@/lib/task-utils"
import { TaskCard } from "@/components/board/task-card"
import type { Task, TaskStatus } from "@/types/task"

interface BoardColumnProps {
  status: TaskStatus
  tasks: Task[]
  isFiltering: boolean
  pendingTaskIds: number[]
  onEdit: (taskId: number) => void
  onDelete: (task: Task) => void
}

export function BoardColumn({
  status,
  tasks,
  isFiltering,
  pendingTaskIds,
  onEdit,
  onDelete,
}: BoardColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status })
  const headingId = `column-${status}`

  return (
    <section
      ref={setNodeRef}
      aria-labelledby={headingId}
      className={cn(
        "flex min-w-0 flex-col gap-3 rounded-xl border bg-muted/40 p-3 transition-colors",
        isOver && "border-primary bg-primary/5 ring-2 ring-primary/30"
      )}
    >
      <header className="flex items-center justify-between gap-2 px-1">
        <h2 id={headingId} className="text-sm font-semibold">
          {STATUS_LABELS[status]}
        </h2>
        <Badge variant="secondary" aria-label={`${tasks.length} tâche(s)`}>
          {tasks.length}
        </Badge>
      </header>

      {tasks.length === 0 ? (
        <Empty className="border border-dashed bg-background/60 p-6">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <InboxIcon />
            </EmptyMedia>
            <EmptyTitle className="text-base">Aucune tâche</EmptyTitle>
            <EmptyDescription>
              {isFiltering
                ? "Aucune tâche ne correspond aux filtres."
                : "Déposez une tâche ici pour changer son statut."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="flex flex-col gap-3">
          {tasks.map((task) => (
            <li key={task.id}>
              <TaskCard
                task={task}
                isPending={pendingTaskIds.includes(task.id)}
                onEdit={() => onEdit(task.id)}
                onDelete={() => onDelete(task)}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
