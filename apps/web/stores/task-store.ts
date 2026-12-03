"use client"

import { create } from "zustand"

import { taskService } from "@/services/useTaskService"
import { userService } from "@/services/useUserService"
import type {
  CreateTaskInput,
  Task,
  TaskStatus,
  UpdateTaskInput,
  User,
} from "@/types/task"

export type AssigneeFilter = "all" | "unassigned" | number

export type TaskDialogState =
  | { mode: "create" }
  | { mode: "edit"; taskId: number }
  | null

export interface TaskStoreState {
  tasks: Task[]
  users: User[]
  search: string
  assigneeFilter: AssigneeFilter
  dialog: TaskDialogState
  isLoading: boolean
  pendingTaskIds: number[]
  error: string | null

  fetchTasks: () => Promise<void>
  fetchUsers: () => Promise<void>
  addTask: (input: CreateTaskInput) => Promise<boolean>
  updateTask: (id: number, input: UpdateTaskInput) => Promise<boolean>
  moveTask: (id: number, status: TaskStatus) => Promise<void>
  assignTask: (id: number, userId: number | null) => Promise<void>
  deleteTask: (id: number) => Promise<boolean>

  setSearch: (search: string) => void
  setAssigneeFilter: (filter: AssigneeFilter) => void
  openCreateDialog: () => void
  openEditDialog: (taskId: number) => void
  closeDialog: () => void
  clearError: () => void
}

function toErrorMessage(cause: unknown): string {
  if (cause instanceof Error && cause.message) {
    return cause.message
  }

  return "Une erreur inattendue est survenue."
}

function replaceTask(tasks: Task[], next: Task): Task[] {
  return tasks.map((task) => (task.id === next.id ? next : task))
}

export const useTaskStore = create<TaskStoreState>()((set, get) => ({
  tasks: [],
  users: [],
  search: "",
  assigneeFilter: "all",
  dialog: null,
  isLoading: false,
  pendingTaskIds: [],
  error: null,

  fetchTasks: async () => {
    if (get().isLoading) {
      return
    }

    set({ isLoading: true, error: null })

    try {
      const tasks = await taskService.getTasks()
      set({ tasks, isLoading: false })
    } catch (cause) {
      set({ error: toErrorMessage(cause), isLoading: false })
    }
  },

  fetchUsers: async () => {
    try {
      const users = await userService.getUsers()
      set({ users })
    } catch (cause) {
      set({ error: toErrorMessage(cause) })
    }
  },

  addTask: async (input) => {
    try {
      const created = await taskService.createTask(input)
      set((state) => ({
        tasks: [created, ...state.tasks],
        error: null,
        dialog: null,
      }))
      return true
    } catch (cause) {
      set({ error: toErrorMessage(cause) })
      return false
    }
  },

  updateTask: async (id, input) => {
    try {
      const updated = await taskService.updateTask(id, input)
      set((state) => ({
        tasks: replaceTask(state.tasks, updated),
        error: null,
        dialog: null,
      }))
      return true
    } catch (cause) {
      set({ error: toErrorMessage(cause) })
      return false
    }
  },

  moveTask: async (id, status) => {
    const { tasks, pendingTaskIds } = get()
    const previous = tasks.find((task) => task.id === id)

    if (!previous || previous.status === status || pendingTaskIds.includes(id)) {
      return
    }

    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === id ? { ...task, status } : task
      ),
      pendingTaskIds: [...state.pendingTaskIds, id],
      error: null,
    }))

    try {
      const saved = await taskService.moveTask(id, status)
      set((state) => ({ tasks: replaceTask(state.tasks, saved) }))
    } catch (cause) {
      set((state) => ({
        tasks: state.tasks.map((task) =>
          task.id === id ? previous : task
        ),
        error: toErrorMessage(cause),
      }))
    } finally {
      set((state) => ({
        pendingTaskIds: state.pendingTaskIds.filter(
          (pendingId) => pendingId !== id
        ),
      }))
    }
  },

  assignTask: async (id, userId) => {
    const { tasks } = get()
    const previous = tasks.find((task) => task.id === id)

    if (!previous || previous.userId === userId) {
      return
    }

    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === id ? { ...task, userId } : task
      ),
      error: null,
    }))

    try {
      const saved = await taskService.updateTask(id, { userId })
      set((state) => ({ tasks: replaceTask(state.tasks, saved) }))
    } catch (cause) {
      set((state) => ({
        tasks: state.tasks.map((task) =>
          task.id === id ? previous : task
        ),
        error: toErrorMessage(cause),
      }))
    }
  },

  deleteTask: async (id) => {
    const { pendingTaskIds } = get()

    if (pendingTaskIds.includes(id)) {
      return false
    }

    set((state) => ({
      pendingTaskIds: [...state.pendingTaskIds, id],
      error: null,
    }))

    try {
      await taskService.deleteTask(id)
      set((state) => ({
        tasks: state.tasks.filter((task) => task.id !== id),
      }))
      return true
    } catch (cause) {
      set({ error: toErrorMessage(cause) })
      return false
    } finally {
      set((state) => ({
        pendingTaskIds: state.pendingTaskIds.filter(
          (pendingId) => pendingId !== id
        ),
      }))
    }
  },

  setSearch: (search) => set({ search }),
  setAssigneeFilter: (assigneeFilter) => set({ assigneeFilter }),
  openCreateDialog: () => set({ dialog: { mode: "create" } }),
  openEditDialog: (taskId) => set({ dialog: { mode: "edit", taskId } }),
  closeDialog: () => set({ dialog: null }),
  clearError: () => set({ error: null }),
}))

function normalize(value: string): string {
  return value.trim().toLocaleLowerCase("fr")
}

/**
 * Filtered view derived from `tasks`, `search` and `assigneeFilter`.
 * Tasks are never duplicated in state: this selector computes the view.
 */
export function selectFilteredTasks(state: TaskStoreState): Task[] {
  const query = normalize(state.search)

  return state.tasks.filter((task) => {
    if (query && !normalize(task.title).includes(query)) {
      return false
    }

    if (state.assigneeFilter === "unassigned") {
      return task.userId === null
    }

    if (typeof state.assigneeFilter === "number") {
      return task.userId === state.assigneeFilter
    }

    return true
  })
}

export function selectColumnCounts(
  state: TaskStoreState
): Record<TaskStatus, number> {
  const counts: Record<TaskStatus, number> = {
    TODO: 0,
    IN_PROGRESS: 0,
    DONE: 0,
  }

  for (const task of selectFilteredTasks(state)) {
    counts[task.status] += 1
  }

  return counts
}

export function selectHasActiveFilters(state: TaskStoreState): boolean {
  return state.search.trim() !== "" || state.assigneeFilter !== "all"
}

export function selectTaskById(id: number) {
  return (state: TaskStoreState): Task | undefined =>
    state.tasks.find((task) => task.id === id)
}
