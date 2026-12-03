"use client"

import { useEffect } from "react"

import { TaskBoard } from "@/components/board/task-board"
import { useTaskStore } from "@/stores/task-store"

export default function Page() {
  const fetchTasks = useTaskStore((state) => state.fetchTasks)
  const fetchUsers = useTaskStore((state) => state.fetchUsers)

  useEffect(() => {
    void fetchTasks()
    void fetchUsers()
  }, [fetchTasks, fetchUsers])

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <TaskBoard />
    </main>
  )
}
