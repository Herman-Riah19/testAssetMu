"use client"

import { useApiService } from "@/services/useApiService"
import { useEffect, useState } from "react"

interface ApiResponse {
  message: string
}

function isApiResponse(value: unknown): value is ApiResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "message" in value &&
    typeof value.message === "string"
  )
}

export default function Page() {
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { hello } = useApiService();

  useEffect(() => {
    async function loadMessage() {
      try {
        const response = await hello()

        if (!response.ok) {
          throw new Error(`L'API a répondu avec le statut ${response.status}.`)
        }

        const data: unknown = await response.json()
        if (!isApiResponse(data)) {
          throw new Error("La réponse de l'API est invalide.")
        }

        setMessage(data.message)
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Impossible de contacter l'API."
        )
      }
    }

    void loadMessage()
  }, [])

  return (
    <main className="flex min-h-svh items-center justify-center">
      <section className="flex max-w-lg flex-col items-center gap-4 text-center">
        <h1 className="text-2xl font-bold">Connexion front-end / API</h1>
        {message ? (
          <p role="status">{message}</p>
        ) : error ? (
          <p role="alert" className="text-destructive">
            Erreur : {error}
          </p>
        ) : (
          <p role="status">Chargement des données de l’API…</p>
        )}
      </section>
    </main>
  )
}
