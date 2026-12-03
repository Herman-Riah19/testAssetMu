import { expect, test, type Page } from "@playwright/test"

import type {
  CreateTaskInput,
  Task,
  UpdateTaskInput,
  User,
} from "../types/task"

const users: User[] = [
  {
    id: 1,
    email: "ada@example.com",
    name: "Ada Lovelace",
    createdAt: "2026-01-01T10:00:00.000Z",
  },
  {
    id: 2,
    email: "grace@example.com",
    name: "Grace Hopper",
    createdAt: "2026-01-01T10:00:00.000Z",
  },
]

function createInitialTasks(): Task[] {
  return [
    {
      id: 1,
      title: "Préparer le rapport",
      description: "Rassembler les chiffres du trimestre.",
      status: "TODO",
      priority: "HIGH",
      userId: 1,
      user: {
        id: 1,
        email: "ada@example.com",
        name: "Ada Lovelace",
      },
      createdAt: "2026-01-01T10:00:00.000Z",
      updatedAt: "2026-01-01T10:00:00.000Z",
    },
    {
      id: 2,
      title: "Corriger le formulaire",
      description: "Vérifier la validation côté client.",
      status: "IN_PROGRESS",
      priority: "MEDIUM",
      userId: null,
      user: null,
      createdAt: "2026-01-02T10:00:00.000Z",
      updatedAt: "2026-01-02T10:00:00.000Z",
    },
  ]
}

function getAssignee(userId: number | null): Task["user"] {
  const user = users.find((candidate) => candidate.id === userId)

  return user ? { id: user.id, email: user.email, name: user.name } : null
}

async function mockApi(page: Page) {
  const tasks = createInitialTasks()
  let nextTaskId = 3

  await page.route("**/users", async (route) => {
    await route.fulfill({
      contentType: "application/json",
      body: JSON.stringify(users),
    })
  })

  await page.route("**/tasks**", async (route) => {
    const request = route.request()
    const { pathname } = new URL(request.url())

    if (request.method() === "GET" && pathname === "/tasks") {
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify(tasks),
      })
      return
    }

    if (request.method() === "POST" && pathname === "/tasks") {
      const input = request.postDataJSON() as CreateTaskInput
      const userId = input.userId ?? null
      const now = new Date().toISOString()
      const created: Task = {
        id: nextTaskId++,
        title: input.title,
        description: input.description ?? null,
        status: input.status ?? "TODO",
        priority: input.priority ?? "MEDIUM",
        userId,
        user: getAssignee(userId),
        createdAt: now,
        updatedAt: now,
      }

      tasks.unshift(created)
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify(created),
      })
      return
    }

    const match = pathname.match(/^\/tasks\/(\d+)(\/status)?$/)
    if (!match) {
      await route.fulfill({ status: 404 })
      return
    }

    const taskId = Number(match[1])
    const taskIndex = tasks.findIndex((task) => task.id === taskId)
    const current = tasks[taskIndex]
    if (!current) {
      await route.fulfill({ status: 404 })
      return
    }

    if (request.method() === "PATCH") {
      const input = request.postDataJSON()
      const updatedAt = new Date().toISOString()
      let updated: Task

      if (match[2]) {
        updated = {
          ...current,
          status: (input as { status: Task["status"] }).status,
          updatedAt,
        }
      } else {
        const changes = input as UpdateTaskInput
        const userId =
          changes.userId === undefined ? current.userId : changes.userId
        updated = {
          ...current,
          ...changes,
          userId,
          user: getAssignee(userId),
          updatedAt,
        }
      }

      tasks[taskIndex] = updated
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify(updated),
      })
      return
    }

    if (request.method() === "DELETE") {
      tasks.splice(taskIndex, 1)
      await route.fulfill({ status: 204 })
      return
    }

    await route.fulfill({ status: 405 })
  })
}

function taskCard(page: Page, title: string) {
  return page
    .locator('[data-slot="card"]')
    .filter({ has: page.getByText(title, { exact: true }) })
}

test.beforeEach(async ({ page }) => {
  await mockApi(page)
})

test("affiche les tâches et permet de les filtrer", async ({ page }) => {
  await page.goto("/")

  await expect(
    page.getByRole("heading", { name: "Tableau des tâches" })
  ).toBeVisible()
  await expect(page.getByText("Préparer le rapport", { exact: true })).toBeVisible()
  await expect(
    page.getByText("Corriger le formulaire", { exact: true })
  ).toBeVisible()

  await page
    .getByRole("searchbox", { name: "Rechercher une tâche par titre" })
    .fill("formulaire")
  await expect(
    page.getByText("Corriger le formulaire", { exact: true })
  ).toBeVisible()
  await expect(
    page.getByText("Préparer le rapport", { exact: true })
  ).toHaveCount(0)

  await page.getByRole("button", { name: "Réinitialiser" }).click()
  await page
    .getByRole("combobox", { name: "Filtrer par personne assignée" })
    .click()
  await page.getByRole("option", { name: "Ada Lovelace" }).click()

  await expect(
    page.getByText("Préparer le rapport", { exact: true })
  ).toBeVisible()
  await expect(
    page.getByText("Corriger le formulaire", { exact: true })
  ).toHaveCount(0)
})

test("crée, modifie et supprime une tâche", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: "Nouvelle tâche" }).click()

  const createDialog = page.getByRole("dialog")
  await createDialog.getByLabel("Titre").fill("Préparer la démonstration")
  await createDialog
    .getByLabel("Description")
    .fill("Répéter le parcours principal.")
  await createDialog.getByRole("button", { name: "Créer la tâche" }).click()

  await expect(createDialog).toBeHidden()
  await expect(taskCard(page, "Préparer la démonstration")).toBeVisible()

  await taskCard(page, "Préparer la démonstration")
    .getByRole("button", { name: "Modifier la tâche" })
    .click()
  const editDialog = page.getByRole("dialog")
  await editDialog.getByLabel("Titre").fill("Préparer la démo finale")
  await editDialog.getByRole("button", { name: "Enregistrer" }).click()

  await expect(editDialog).toBeHidden()
  await expect(taskCard(page, "Préparer la démo finale")).toBeVisible()

  await taskCard(page, "Préparer la démo finale")
    .getByRole("button", { name: "Supprimer la tâche" })
    .click()
  const deleteDialog = page.getByRole("alertdialog")
  await expect(deleteDialog).toContainText("Préparer la démo finale")
  await deleteDialog.getByRole("button", { name: "Supprimer" }).click()

  await expect(taskCard(page, "Préparer la démo finale")).toHaveCount(0)
})
