import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  selectFilteredTasks,
  useTaskStore,
} from "@/stores/task-store"
import type { Task, User } from "@/types/task"

function createTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 1,
    title: "Préparer la réunion",
    description: "Rassembler les chiffres du trimestre.",
    status: "TODO",
    priority: "MEDIUM",
    userId: 1,
    user: { id: 1, email: "ada@example.com", name: "Ada Lovelace" },
    createdAt: "2026-01-01T10:00:00.000Z",
    updatedAt: "2026-01-01T10:00:00.000Z",
    ...overrides,
  }
}

const users: User[] = [
  {
    id: 1,
    email: "ada@example.com",
    name: "Ada Lovelace",
    createdAt: "2026-01-01T09:00:00.000Z",
  },
  {
    id: 2,
    email: "grace@example.com",
    name: "Grace Hopper",
    createdAt: "2026-01-01T09:00:00.000Z",
  },
]

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response
}

beforeEach(() => {
  useTaskStore.setState(useTaskStore.getInitialState(), true)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe("task store", () => {
  it("loads tasks and users from the API", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse([createTask()]))
      .mockResolvedValueOnce(jsonResponse(users))

    vi.stubGlobal("fetch", fetchMock)

    await useTaskStore.getState().fetchTasks()
    await useTaskStore.getState().fetchUsers()

    expect(useTaskStore.getState().tasks).toHaveLength(1)
    expect(useTaskStore.getState().users).toEqual(users)
    expect(useTaskStore.getState().isLoading).toBe(false)
    expect(useTaskStore.getState().error).toBeNull()
  })

  it("moves a task optimistically and rolls back when the API fails", async () => {
    useTaskStore.setState({ tasks: [createTask()] })

    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ message: "Échec du déplacement" }, 500))
    vi.stubGlobal("fetch", fetchMock)

    const request = useTaskStore.getState().moveTask(1, "IN_PROGRESS")

    // The interface updates before the request resolves.
    expect(useTaskStore.getState().tasks[0]?.status).toBe("IN_PROGRESS")

    await request

    // ...and reverts to the previous column on failure.
    expect(useTaskStore.getState().tasks[0]?.status).toBe("TODO")
    expect(useTaskStore.getState().error).toBe("Échec du déplacement")
    expect(useTaskStore.getState().pendingTaskIds).toEqual([])
  })

  it("keeps the server version of a task after a successful move", async () => {
    useTaskStore.setState({ tasks: [createTask()] })

    const moved = createTask({
      status: "DONE",
      updatedAt: "2026-01-02T10:00:00.000Z",
    })
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(moved)))

    await useTaskStore.getState().moveTask(1, "DONE")

    expect(useTaskStore.getState().tasks[0]).toEqual(moved)
    expect(useTaskStore.getState().error).toBeNull()
  })

  it("derives filtered tasks from the search and assignee filters", () => {
    useTaskStore.setState({
      tasks: [
        createTask({ id: 1, title: "Rapport trimestriel", userId: 1 }),
        createTask({
          id: 2,
          title: "Corriger le bug",
          userId: 2,
          user: { id: 2, email: "grace@example.com", name: "Grace Hopper" },
        }),
        createTask({
          id: 3,
          title: "Mettre à jour le rapport",
          userId: null,
          user: null,
        }),
      ],
      search: "rapport",
    })

    const filteredByTitle = selectFilteredTasks(useTaskStore.getState())
    expect(filteredByTitle.map((task) => task.id)).toEqual([1, 3])

    useTaskStore.setState({ search: "", assigneeFilter: 2 })
    const filteredByAssignee = selectFilteredTasks(useTaskStore.getState())
    expect(filteredByAssignee.map((task) => task.id)).toEqual([2])

    useTaskStore.setState({ assigneeFilter: "unassigned" })
    const filteredUnassigned = selectFilteredTasks(useTaskStore.getState())
    expect(filteredUnassigned.map((task) => task.id)).toEqual([3])
  })
})
