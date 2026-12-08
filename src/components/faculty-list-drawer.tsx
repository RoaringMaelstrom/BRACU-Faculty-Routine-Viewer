import { useState } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { List, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { groupByLetter } from '@/lib/group'
import { cn } from '@/lib/utils'
import type { Faculty } from '@/types'

interface FacultyListDrawerProps {
  faculty: readonly Faculty[]
  selectedId: string | null
  onSelect: (faculty: Faculty) => void
}

/** List icon (top-left) that opens a left drawer with every faculty's initials, A to Z. */
export function FacultyListDrawer({ faculty, selectedId, onSelect }: FacultyListDrawerProps) {
  const [open, setOpen] = useState(false)
  const groups = groupByLetter(faculty)

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        render={<Button variant="ghost" size="icon" aria-label="Show all faculty initials" />}
      >
        <List />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-30 bg-black/40 transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed inset-y-0 left-0 z-40 flex w-72 max-w-[85vw] flex-col border-r bg-background text-foreground shadow-lg outline-none transition-transform data-ending-style:-translate-x-full data-starting-style:-translate-x-full">
          <div className="flex items-center justify-between border-b p-2 pl-4">
            <Dialog.Title className="text-sm font-semibold">All faculty</Dialog.Title>
            <Dialog.Close render={<Button variant="ghost" size="icon" aria-label="Close" />}>
              <X />
            </Dialog.Close>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {groups.map((g) => (
              <section key={g.letter} className="mb-4">
                <h2 className="mb-1 text-xs font-semibold text-muted-foreground">{g.letter}</h2>
                <ul className="grid grid-cols-3 gap-1">
                  {g.faculty.map((f) => (
                    <li key={f.id}>
                      <button
                        type="button"
                        title={f.name}
                        aria-current={f.id === selectedId ? 'true' : undefined}
                        onClick={() => {
                          onSelect(f)
                          setOpen(false)
                        }}
                        className={cn(
                          'h-8 w-full rounded-md px-2 text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50',
                          f.id === selectedId && 'bg-accent font-semibold text-accent-foreground',
                        )}
                      >
                        {f.id}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
