"use client"

import { ApiError, INVALID_RESPONSE, isTask, request } from "@/lib/api"
import type {
  CreateTaskInput,
  Task,
  TaskStatus,
  UpdateTaskInput,
} from "@/types/task"

async function getTasks(): Promise<Task[]> {
  const body = await request("/tasks")

  if (!Array.isArray(body) || !body.every(isTask)) {
    throw new ApiError(INVALID_RESPONSE)
  }

  return body
}

async function createTask(input: CreateTaskInput): Promise<Task> {
  const body = await request("/tasks", {
    method: "POST",
    body: JSON.stringify(input),
  })

  if (!isTask(body)) {
    throw new ApiError(INVALID_RESPONSE)
  }

  return body
}

async function updateTask(
  id: number,
  input: UpdateTaskInput
): Promise<Task> {
  const body = await request(`/tasks/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  })

  if (!isTask(body)) {
    throw new ApiError(INVALID_RESPONSE)
  }

  return body
}

async function moveTask(id: number, status: TaskStatus): Promise<Task> {
  const body = await request(`/tasks/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  })

  if (!isTask(body)) {
    throw new ApiError(INVALID_RESPONSE)
  }

  return body
}

async function deleteTask(id: number): Promise<void> {
  await request(`/tasks/${id}`, { method: "DELETE" })
}

/**
 * Plain service object consumed by the Zustand store (which lives outside
 * React). Components can use `useTaskService()` like `useApiService()`.
 */
export const taskService = {
  getTasks,
  createTask,
  updateTask,
  moveTask,
  deleteTask,
}

export function useTaskService() {
  return taskService
}
