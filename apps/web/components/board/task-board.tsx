"use client"

import { useState } from "react"
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  rectIntersection,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core"
import { PlusIcon } from "lucide-react"
import { useShallow } from "zustand/react/shallow"

import { Button } from "@workspace/ui/components/button"

import { BoardColumn } from "@/components/board/board-column"
import { BoardError, BoardSkeleton } from "@/components/board/board-states"
import { DeleteTaskDialog } from "@/components/board/delete-task-dialog"
import { TaskFilters } from "@/components/board/task-filters"
import { TaskFormDialog } from "@/components/board/task-form-dialog"
import { STATUS_ORDER, isTaskStatus } from "@/lib/task-utils"
import {
  selectColumnCounts,
  selectFilteredTasks,
  selectHasActiveFilters,
  useTaskStore,
} from "@/stores/task-store"
import type { Task } from "@/types/task"

export function TaskBoard() {
  const tasks = useTaskStore(useShallow(selectFilteredTasks))
  const counts = useTaskStore(useShallow(selectColumnCounts))
  const isFiltering = useTaskStore(selectHasActiveFilters)
  const isLoading = useTaskStore((state) => state.isLoading)
  const error = useTaskStore((state) => state.error)
  const pendingTaskIds = useTaskStore((state) => state.pendingTaskIds)

  const openCreateDialog = useTaskStore((state) => state.openCreateDialog)
  const openEditDialog = useTaskStore((state) => state.openEditDialog)
  const clearError = useTaskStore((state) => state.clearError)
  const fetchTasks = useTaskStore((state) => state.fetchTasks)
  const fetchUsers = useTaskStore((state) => state.fetchUsers)
  const moveTask = useTaskStore((state) => state.moveTask)
  const deleteTask = useTaskStore((state) => state.deleteTask)

  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor)
  )

  const isDeleting =
    deleteTarget !== null && pendingTaskIds.includes(deleteTarget.id)
  const showLoading = isLoading && tasks.length === 0

  function retry() {
    void fetchTasks()
    void fetchUsers()
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event

    if (!over) {
      return
    }

    const taskId = Number(active.id)

    if (!Number.isInteger(taskId) || !isTaskStatus(over.id)) {
      return
    }

    void moveTask(taskId, over.id)
  }

  async function confirmDelete(task: Task) {
    const succeeded = await deleteTask(task.id)

    if (succeeded) {
      setDeleteTarget(null)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Tableau des tâches
          </h1>
          <p className="text-sm text-muted-foreground">
            Organisez les tâches de l&apos;équipe et glissez une carte pour
            changer son statut.
          </p>
        </div>
        <Button type="button" onClick={openCreateDialog}>
          <PlusIcon data-icon="inline-start" />
          Nouvelle tâche
        </Button>
      </header>

      <TaskFilters />

      {error ? (
        <BoardError message={error} onRetry={retry} onDismiss={clearError} />
      ) : null}

      {showLoading ? (
        <div role="status" aria-live="polite">
          <span className="sr-only">Chargement des tâches…</span>
          <BoardSkeleton />
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={rectIntersection}
          onDragEnd={handleDragEnd}
        >
          <div className="grid items-start gap-4 md:grid-cols-3">
            {STATUS_ORDER.map((status) => (
              <BoardColumn
                key={status}
                status={status}
                tasks={tasks.filter((task) => task.status === status)}
                isFiltering={isFiltering}
                pendingTaskIds={pendingTaskIds}
                onEdit={openEditDialog}
                onDelete={setDeleteTarget}
              />
            ))}
          </div>
        </DndContext>
      )}

      <p className="text-sm text-muted-foreground">
        {tasks.length} tâche{tasks.length > 1 ? "s" : ""} affichée
        {tasks.length > 1 ? "s" : ""}
        {isFiltering ? " avec les filtres actifs" : ""} · {counts.TODO} à faire,{" "}
        {counts.IN_PROGRESS} en cours, {counts.DONE} terminée
        {counts.DONE > 1 ? "s" : ""}
      </p>

      <TaskFormDialog />
      <DeleteTaskDialog
        task={deleteTarget}
        isPending={isDeleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={(task) => {
          void confirmDelete(task)
        }}
      />
    </div>
  )
}
