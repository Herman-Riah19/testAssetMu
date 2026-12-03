"use client"

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001"

export function useApiService() {
  const hello = async (): Promise<Response> => {
    return fetch(`${API_URL}/api/hello`)
  }

  return {
    hello,
  }
}
