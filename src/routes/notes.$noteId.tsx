import { Link, createFileRoute } from '@tanstack/react-router'
import { useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'
import type { Id } from '../../convex/_generated/dataModel'

export const Route = createFileRoute('/notes/$noteId')({
  component: NoteDetailPage,
})

function NoteDetailPage() {
  const { noteId } = Route.useParams()
  const note = useQuery(api.notes.getById, {
    id: noteId as Id<'notes'>,
  })

  return (
    <main className="p-8 flex flex-col gap-8 max-w-lg mx-auto w-full">
      <Link
        to="/"
        className="text-blue-600 underline hover:no-underline w-fit text-sm"
      >
        Back
      </Link>
      {note === undefined ? (
        <p className="text-sm text-slate-600 dark:text-slate-400">Loading…</p>
      ) : note === null ? (
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Note not found.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-sm whitespace-pre-wrap break-words">{note.text}</p>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Created {formatCreatedAt(note._creationTime)}
          </p>
        </div>
      )}
    </main>
  )
}

function formatCreatedAt(ms: number) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(ms))
}
