"use client"

import { useId, useState, type FormEvent } from "react"

import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { Spinner } from "@workspace/ui/components/spinner"
import { Textarea } from "@workspace/ui/components/textarea"

import {
  PRIORITY_LABELS,
  getAssigneeLabel,
  isTaskPriority,
} from "@/lib/task-utils"
import { useTaskStore } from "@/stores/task-store"
import type { Task, TaskPriority } from "@/types/task"

const MAX_TITLE_LENGTH = 200
const MAX_DESCRIPTION_LENGTH = 2000

interface TaskFormProps {
  mode: "create" | "edit"
  task?: Task
}

interface FormErrors {
  title?: string
  description?: string
}

function TaskForm({ mode, task }: TaskFormProps) {
  const users = useTaskStore((state) => state.users)
  const addTask = useTaskStore((state) => state.addTask)
  const updateTask = useTaskStore((state) => state.updateTask)

  const titleId = useId()
  const descriptionId = useId()
  const priorityId = useId()
  const assigneeId = useId()

  const [title, setTitle] = useState(task?.title ?? "")
  const [description, setDescription] = useState(task?.description ?? "")
  const [priority, setPriority] = useState<TaskPriority>(
    task?.priority ?? "MEDIUM"
  )
  const [assignee, setAssignee] = useState(
    task?.userId != null ? String(task.userId) : "unassigned"
  )
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const isEdit = mode === "edit" && task !== undefined

  function validate(): boolean {
    const nextErrors: FormErrors = {}
    const trimmedTitle = title.trim()

    if (!trimmedTitle) {
      nextErrors.title = "Le titre est obligatoire."
    } else if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      nextErrors.title = `Le titre ne peut pas dépasser ${MAX_TITLE_LENGTH} caractères.`
    }

    if (description.length > MAX_DESCRIPTION_LENGTH) {
      nextErrors.description = `La description ne peut pas dépasser ${MAX_DESCRIPTION_LENGTH} caractères.`
    }

    setErrors(nextErrors)

    return Object.keys(nextErrors).length === 0
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!validate()) {
      return
    }

    setIsSubmitting(true)
    setSubmitError(null)

    const input = {
      title: title.trim(),
      description: description.trim() || null,
      priority,
      userId: assignee === "unassigned" ? null : Number(assignee),
    }

    const succeeded = isEdit
      ? await updateTask(task.id, input)
      : await addTask(input)

    setIsSubmitting(false)

    if (!succeeded) {
      setSubmitError(
        useTaskStore.getState().error ??
          "L'enregistrement a échoué. Réessayez."
      )
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>
          {isEdit ? "Modifier la tâche" : "Nouvelle tâche"}
        </DialogTitle>
        <DialogDescription>
          {isEdit
            ? "Ajustez les informations puis enregistrez vos changements."
            : "Décrivez la tâche et choisissez à qui l'assigner."}
        </DialogDescription>
      </DialogHeader>

      <FieldGroup className="gap-4">
        <Field data-invalid={errors.title ? true : undefined}>
          <FieldLabel htmlFor={titleId}>Titre</FieldLabel>
          <Input
            id={titleId}
            value={title}
            maxLength={MAX_TITLE_LENGTH}
            placeholder="Ex. Préparer la réunion de lancement"
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? `${titleId}-error` : undefined}
            onChange={(event) => setTitle(event.target.value)}
            autoFocus
          />
          {errors.title ? (
            <FieldError id={`${titleId}-error`}>{errors.title}</FieldError>
          ) : (
            <FieldDescription>
              Obligatoire, {MAX_TITLE_LENGTH} caractères maximum.
            </FieldDescription>
          )}
        </Field>

        <Field data-invalid={errors.description ? true : undefined}>
          <FieldLabel htmlFor={descriptionId}>Description</FieldLabel>
          <Textarea
            id={descriptionId}
            value={description}
            rows={4}
            maxLength={MAX_DESCRIPTION_LENGTH}
            placeholder="Détails, critères d'acceptation, contexte…"
            aria-invalid={errors.description ? true : undefined}
            aria-describedby={
              errors.description ? `${descriptionId}-error` : undefined
            }
            onChange={(event) => setDescription(event.target.value)}
          />
          {errors.description ? (
            <FieldError id={`${descriptionId}-error`}>
              {errors.description}
            </FieldError>
          ) : (
            <FieldDescription>
              {MAX_DESCRIPTION_LENGTH} caractères maximum.
            </FieldDescription>
          )}
        </Field>

        <Field>
          <FieldLabel htmlFor={priorityId}>Priorité</FieldLabel>
          <Select
            value={priority}
            onValueChange={(value) => {
              if (isTaskPriority(value)) {
                setPriority(value)
              }
            }}
          >
            <SelectTrigger id={priorityId} className="w-full">
              <SelectValue placeholder="Choisir une priorité" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {(["LOW", "MEDIUM", "HIGH"] as const).map((value) => (
                  <SelectItem key={value} value={value}>
                    {PRIORITY_LABELS[value]}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <FieldLabel htmlFor={assigneeId}>Personne assignée</FieldLabel>
          <Select value={assignee} onValueChange={setAssignee}>
            <SelectTrigger id={assigneeId} className="w-full">
              <SelectValue placeholder="Choisir une personne" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="unassigned">Non assignée</SelectItem>
                {users.map((user) => (
                  <SelectItem key={user.id} value={String(user.id)}>
                    {getAssigneeLabel(user)}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
      </FieldGroup>

      {submitError ? (
        <FieldError>{submitError}</FieldError>
      ) : null}

      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline">
            Annuler
          </Button>
        </DialogClose>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <Spinner /> : null}
          {isSubmitting
            ? "Enregistrement…"
            : isEdit
              ? "Enregistrer"
              : "Créer la tâche"}
        </Button>
      </DialogFooter>
    </form>
  )
}

export function TaskFormDialog() {
  const dialog = useTaskStore((state) => state.dialog)
  const closeDialog = useTaskStore((state) => state.closeDialog)
  const task = useTaskStore((state) => {
    if (!state.dialog || state.dialog.mode !== "edit") {
      return undefined
    }

    const taskId = state.dialog.taskId
    return state.tasks.find((candidate) => candidate.id === taskId)
  })

  if (!dialog) {
    return null
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          closeDialog()
        }
      }}
    >
      <DialogContent>
        <TaskForm
          mode={dialog.mode}
          task={dialog.mode === "edit" ? task : undefined}
        />
      </DialogContent>
    </Dialog>
  )
}
