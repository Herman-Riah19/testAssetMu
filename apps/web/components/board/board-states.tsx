import { Button } from "@workspace/ui/components/button"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@workspace/ui/components/alert"

export function BoardSkeleton() {
  return (
    <div
      className="grid gap-4 md:grid-cols-3"
      aria-hidden="true"
      data-testid="board-skeleton"
    >
      {[0, 1, 2].map((column) => (
        <div
          key={column}
          className="flex flex-col gap-3 rounded-xl border bg-muted/40 p-3"
        >
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      ))}
    </div>
  )
}

interface BoardErrorProps {
  message: string
  onRetry: () => void
  onDismiss: () => void
}

export function BoardError({ message, onRetry, onDismiss }: BoardErrorProps) {
  return (
    <Alert variant="destructive">
      <AlertTitle>Impossible de synchroniser le tableau</AlertTitle>
      <AlertDescription>
        <p>{message}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="outline" onClick={onRetry}>
            Réessayer
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={onDismiss}>
            Ignorer
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  )
}
