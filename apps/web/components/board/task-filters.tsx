"use client"

import { SearchIcon, XIcon } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"

import { getAssigneeLabel } from "@/lib/task-utils"
import {
  selectHasActiveFilters,
  useTaskStore,
  type AssigneeFilter,
} from "@/stores/task-store"

function parseAssigneeFilter(value: string): AssigneeFilter {
  if (value === "all" || value === "unassigned") {
    return value
  }

  return Number(value)
}

export function TaskFilters() {
  const search = useTaskStore((state) => state.search)
  const assigneeFilter = useTaskStore((state) => state.assigneeFilter)
  const users = useTaskStore((state) => state.users)
  const hasActiveFilters = useTaskStore(selectHasActiveFilters)
  const setSearch = useTaskStore((state) => state.setSearch)
  const setAssigneeFilter = useTaskStore((state) => state.setAssigneeFilter)

  const selectedAssignee =
    assigneeFilter === "all" || assigneeFilter === "unassigned"
      ? assigneeFilter
      : String(assigneeFilter)

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="flex flex-1 flex-col gap-1.5">
        <Label htmlFor="task-search" className="sr-only">
          Rechercher une tâche par titre
        </Label>
        <div className="relative">
          <SearchIcon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id="task-search"
            type="search"
            value={search}
            maxLength={200}
            placeholder="Rechercher une tâche…"
            className="pl-9"
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Select
          value={selectedAssignee}
          onValueChange={(value) =>
            setAssigneeFilter(parseAssigneeFilter(value))
          }
        >
          <SelectTrigger
            className="w-full min-w-48 sm:w-56"
            aria-label="Filtrer par personne assignée"
          >
            <SelectValue placeholder="Toutes les personnes" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="all">Toutes les personnes</SelectItem>
              <SelectItem value="unassigned">Non assignées</SelectItem>
              {users.map((user) => (
                <SelectItem key={user.id} value={String(user.id)}>
                  {getAssigneeLabel(user)}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        {hasActiveFilters ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch("")
              setAssigneeFilter("all")
            }}
          >
            <XIcon data-icon="inline-start" />
            Réinitialiser
          </Button>
        ) : null}
      </div>
    </div>
  )
}
