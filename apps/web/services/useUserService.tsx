"use client"

import { ApiError, INVALID_RESPONSE, isUser, request } from "@/lib/api"
import type { User } from "@/types/task"

async function getUsers(): Promise<User[]> {
  const body = await request("/users")

  if (!Array.isArray(body) || !body.every(isUser)) {
    throw new ApiError(INVALID_RESPONSE)
  }

  return body
}

/**
 * Plain service object consumed by the Zustand store (which lives outside
 * React). Components can use `useUserService()` just like `useApiService()`.
 */
export const userService = {
  getUsers,
}

export function useUserService() {
  return userService
}
