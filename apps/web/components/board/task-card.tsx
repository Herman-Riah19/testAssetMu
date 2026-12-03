"use client";

import { useDraggable } from "@dnd-kit/core";
import { GripVerticalIcon, PencilIcon, Trash2Icon } from "lucide-react";

import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import { Spinner } from "@workspace/ui/components/spinner";
import { cn } from "@workspace/ui/lib/utils";

import { PRIORITY_BADGE_VARIANTS, PRIORITY_LABELS } from "@/lib/task-utils";
import { UserAvatar } from "@/components/board/user-avatar";
import type { Task } from "@/types/task";

interface TaskCardProps {
  task: Task;
  isPending?: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

export function TaskCard({
  task,
  isPending = false,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: task.id,
    disabled: isPending,
  });

  return (
    <div
      ref={setNodeRef}
      style={
        transform
          ? {
              transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
            }
          : undefined
      }
      className={cn(isDragging && "relative opacity-60 overflow-hidden")}
    >
      <Card className="w-full gap-3 py-4" aria-busy={isPending}>
        <CardHeader className="px-4">
          <CardTitle className="text-base leading-snug">
            {task.title}
          </CardTitle>
          <CardDescription className="line-clamp-2">
            {task.description?.trim() || "Aucune description."}
          </CardDescription>
          <CardAction className="flex items-center gap-1">
            <Badge variant={PRIORITY_BADGE_VARIANTS[task.priority]}>
              {PRIORITY_LABELS[task.priority]}
            </Badge>
            <Button
              ref={setActivatorNodeRef}
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={`Déplacer la tâche « ${task.title} »`}
              title="Glisser pour changer de colonne"
              className="cursor-grab touch-none active:cursor-grabbing"
              disabled={isPending}
              {...attributes}
              {...listeners}
            >
              <GripVerticalIcon />
            </Button>
          </CardAction>
        </CardHeader>

        <CardContent className="flex items-center justify-between gap-2 px-4">
          <UserAvatar user={task.user} />

          <div className="flex shrink-0 items-center gap-0.5">
            {isPending ? <Spinner /> : null}
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Modifier la tâche"
              disabled={isPending}
              onClick={onEdit}
            >
              <PencilIcon />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Supprimer la tâche"
              disabled={isPending}
              onClick={onDelete}
            >
              <Trash2Icon />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
