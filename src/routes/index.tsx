import { Link, createFileRoute } from '@tanstack/react-router'
import { useAction, useMutation, useQuery } from 'convex/react'
import * as React from 'react'
import { api } from '../../convex/_generated/api'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  const notes = useQuery(api.notes.get, {})
  const addNote = useMutation(api.notes.add)
  const removeNote = useMutation(api.notes.remove)
  const summarizeNotesAction = useAction(api.ai.summarizeNotes)
  const [draft, setDraft] = React.useState('')
  const [summary, setSummary] = React.useState<string | null>(null)
  const [summarizing, setSummarizing] = React.useState(false)

  return (
    <main className="p-8 flex flex-col gap-16">
      <h1 className="text-4xl font-bold text-center">
        Convex + Tanstack Start
      </h1>
      <div className="flex flex-col gap-8 max-w-lg mx-auto w-full">
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold">Notes</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="New note…"
              className="flex-1 border-2 border-slate-300 dark:border-slate-600 rounded-md px-3 py-2 text-sm bg-white dark:bg-slate-900"
            />
            <button
              type="button"
              className="bg-dark dark:bg-light text-light dark:text-dark text-sm px-4 py-2 rounded-md border-2 shrink-0"
              onClick={() => {
                const text = draft.trim()
                if (!text) return
                void addNote({ text }).then(() => setDraft(''))
              }}
            >
              Add
            </button>
          </div>
          {notes === undefined ? (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Loading notes…
            </p>
          ) : notes.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No notes yet. Add one above.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {notes.map((note) => (
                <li
                  key={note._id}
                  className="flex items-center justify-between gap-3 bg-slate-200 dark:bg-slate-800 px-4 py-3 rounded-md"
                >
                  <Link
                    to="/notes/$noteId"
                    params={{ noteId: note._id }}
                    className="text-sm break-words flex-1 min-w-0 text-slate-900 dark:text-slate-100 hover:underline"
                  >
                    {note.text}
                  </Link>
                  <button
                    type="button"
                    className="text-sm px-3 py-1 rounded-md border-2 border-slate-400 dark:border-slate-500 shrink-0"
                    onClick={() => void removeNote({ id: note._id })}
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-col gap-2 pt-2">
            <button
              type="button"
              disabled={summarizing}
              className="bg-dark dark:bg-light text-light dark:text-dark text-sm px-4 py-2 rounded-md border-2 self-start disabled:opacity-50"
              onClick={() => {
                setSummary(null)
                setSummarizing(true)
                void summarizeNotesAction({})
                  .then((text) => setSummary(text))
                  .catch(() =>
                    setSummary('Something went wrong while summarizing.'),
                  )
                  .finally(() => setSummarizing(false))
              }}
            >
              {summarizing ? 'Summarizing…' : 'Summarize notes'}
            </button>
            {summary !== null && !summarizing && (
              <p className="text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap border border-slate-300 dark:border-slate-600 rounded-md p-3 bg-slate-50 dark:bg-slate-900/50">
                {summary}
              </p>
            )}
          </div>
        </section>
        <p>
          Open{' '}
          <Link
            to="/anotherPage"
            className="text-blue-600 underline hover:no-underline"
          >
            another page
          </Link>{' '}
          to send an action.
        </p>
        <div className="flex flex-col">
          <p className="text-lg font-bold">Useful resources:</p>
          <div className="flex gap-2">
            <div className="flex flex-col gap-2 w-1/2">
              <ResourceCard
                title="Convex docs"
                description="Read comprehensive documentation for all Convex features."
                href="https://docs.convex.dev/home"
              />
              <ResourceCard
                title="Stack articles"
                description="Learn about best practices, use cases, and more from a growing
            collection of articles, videos, and walkthroughs."
                href="https://www.typescriptlang.org/docs/handbook/2/basic-types.html"
              />
            </div>
            <div className="flex flex-col gap-2 w-1/2">
              <ResourceCard
                title="Templates"
                description="Browse our collection of templates to get started quickly."
                href="https://convex.dev/templates"
              />
              <ResourceCard
                title="Discord"
                description="Join our developer community to ask questions, trade tips & tricks,
            and show off your projects."
                href="https://www.convex.dev/community"
              />
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

function ResourceCard({
  title,
  description,
  href,
}: {
  title: string
  description: string
  href: string
}) {
  return (
    <div className="flex flex-col gap-2 bg-slate-200 dark:bg-slate-800 p-4 rounded-md h-28 overflow-auto">
      <a href={href} className="text-sm underline hover:no-underline">
        {title}
      </a>
      <p className="text-xs">{description}</p>
    </div>
  )
}
