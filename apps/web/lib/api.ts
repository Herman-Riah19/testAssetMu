import type { Assignee, Task, User } from "@/types/task"
import { isTaskPriority, isTaskStatus } from "@/lib/task-utils"

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001"

export const INVALID_RESPONSE =
  "La réponse de l'API est invalide. Vérifiez que le serveur est bien à jour."

export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status = 0) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function isAssignee(value: unknown): value is Assignee {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.email === "string" &&
    (typeof value.name === "string" || value.name === null)
  )
}

export function isUser(value: unknown): value is User {
  return (
    isAssignee(value) &&
    "createdAt" in value &&
    typeof value.createdAt === "string"
  )
}

export function isTask(value: unknown): value is Task {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.title === "string" &&
    (typeof value.description === "string" || value.description === null) &&
    isTaskStatus(value.status) &&
    isTaskPriority(value.priority) &&
    (typeof value.userId === "number" || value.userId === null) &&
    (value.user === null || isAssignee(value.user)) &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string"
  )
}

function readErrorMessage(body: unknown): string | null {
  if (!isRecord(body)) {
    return null
  }

  const { message } = body

  if (typeof message === "string") {
    return message
  }

  if (Array.isArray(message)) {
    const messages = message.filter(
      (item): item is string => typeof item === "string"
    )

    return messages.length > 0 ? messages.join(" ") : null
  }

  return null
}

/**
 * Shared fetch wrapper: resolves the body, normalises API errors and keeps
 * `ApiError`/`request` in one place for every service hook.
 */
export async function request(
  path: string,
  init?: RequestInit
): Promise<unknown> {
  const headers = new Headers(init?.headers)

  if (init?.body !== undefined) {
    headers.set("Content-Type", "application/json")
  }

  let response: Response

  try {
    response = await fetch(`${API_URL}${path}`, { ...init, headers })
  } catch {
    throw new ApiError(
      "Impossible de joindre l'API. Vérifiez que le serveur est démarré."
    )
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null)

    throw new ApiError(
      readErrorMessage(body) ??
        `L'API a répondu avec le statut ${response.status}.`,
      response.status
    )
  }

  if (response.status === 204) {
    return undefined
  }

  return response.json().catch(() => {
    throw new ApiError(INVALID_RESPONSE)
  })
}
