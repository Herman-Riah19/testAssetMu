import { DndContext } from "@dnd-kit/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { TaskCard } from "@/components/board/task-card"
import type { Task } from "@/types/task"

const task: Task = {
  id: 7,
  title: "Préparer la réunion",
  description: "Rassembler les chiffres du trimestre.",
  status: "TODO",
  priority: "HIGH",
  userId: 1,
  user: { id: 1, email: "ada@example.com", name: "Ada Lovelace" },
  createdAt: "2026-01-01T10:00:00.000Z",
  updatedAt: "2026-01-01T10:00:00.000Z",
}

afterEach(cleanup)

function renderCard(overrides: Partial<Task> = {}) {
  const onEdit = vi.fn()
  const onDelete = vi.fn()

  render(
    <DndContext>
      <TaskCard
        task={{ ...task, ...overrides }}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </DndContext>
  )

  return { onEdit, onDelete }
}

describe("TaskCard", () => {
  it("renders the task details, priority badge and assignee initials", () => {
    renderCard()

    expect(screen.getByText("Préparer la réunion")).toBeTruthy()
    expect(
      screen.getByText("Rassembler les chiffres du trimestre.")
    ).toBeTruthy()
    expect(screen.getByText("Haute")).toBeTruthy()
    expect(screen.getByText("Ada Lovelace")).toBeTruthy()
    expect(screen.getByText("AL")).toBeTruthy()
  })

  it("exposes a drag handle to move the task between columns", () => {
    renderCard()

    expect(
      screen.getByRole("button", {
        name: "Déplacer la tâche « Préparer la réunion »",
      })
    ).toBeTruthy()
  })

  it("triggers the edition and deletion callbacks", async () => {
    const user = userEvent.setup()
    const { onEdit, onDelete } = renderCard()

    await user.click(
      screen.getByRole("button", { name: "Modifier la tâche" })
    )
    expect(onEdit).toHaveBeenCalledTimes(1)

    await user.click(
      screen.getByRole("button", { name: "Supprimer la tâche" })
    )
    expect(onDelete).toHaveBeenCalledTimes(1)
  })
})
