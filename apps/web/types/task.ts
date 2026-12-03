export const TASK_STATUSES = ["TODO", "IN_PROGRESS", "DONE"] as const
export type TaskStatus = (typeof TASK_STATUSES)[number]

export const TASK_PRIORITIES = ["LOW", "MEDIUM", "HIGH"] as const
export type TaskPriority = (typeof TASK_PRIORITIES)[number]

/** Shape returned by `GET /users`. */
export interface User {
  id: number
  email: string
  name: string | null
  createdAt: string
}

/** User nested inside a task (`GET /tasks`). */
export type Assignee = Pick<User, "id" | "email" | "name">

export interface Task {
  id: number
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  userId: number | null
  user: Assignee | null
  createdAt: string
  updatedAt: string
}

export interface CreateTaskInput {
  title: string
  description?: string | null
  status?: TaskStatus
  priority?: TaskPriority
  userId?: number | null
}

export interface UpdateTaskInput {
  title?: string
  description?: string | null
  status?: TaskStatus
  priority?: TaskPriority
  userId?: number | null
}
