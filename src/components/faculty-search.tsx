import { useMemo, useState } from 'react'
import { Combobox } from '@base-ui/react/combobox'
import { searchFaculty } from '@/lib/search'
import type { Faculty } from '@/types'

interface FacultySearchProps {
  faculty: readonly Faculty[]
  onSelect: (faculty: Faculty) => void
}

/**
 * Search box with a suggestion dropdown that updates as you type.
 * Matching and ranking (initials first) live in `searchFaculty`; this component
 * only renders the results. Arrow keys move, Enter picks (the first result is
 * highlighted automatically), Escape closes.
 */
export function FacultySearch({ faculty, onSelect }: FacultySearchProps) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)

  const results = useMemo(() => searchFaculty(faculty, query), [faculty, query])
  const hasQuery = query.trim() !== ''

  return (
    <Combobox.Root<Faculty>
      // Selection is not kept in the box: the page shows who is selected.
      value={null}
      onValueChange={(picked) => {
        if (!picked) return
        onSelect(picked)
        setQuery('')
        setOpen(false)
      }}
      inputValue={query}
      onInputValueChange={setQuery}
      open={open && hasQuery}
      onOpenChange={setOpen}
      items={results}
      filteredItems={results}
      filter={null}
      itemToStringLabel={(f) => f.id}
      itemToStringValue={(f) => f.id}
      isItemEqualToValue={(a, b) => a.id === b.id}
      autoHighlight
    >
      <Combobox.Input
        type="search"
        aria-label="Search faculty by initials or name"
        placeholder="Search by initials or name"
        autoComplete="off"
        spellCheck={false}
        className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      />
      <Combobox.Portal>
        <Combobox.Positioner sideOffset={4} className="z-20">
          <Combobox.Popup className="max-h-72 w-(--anchor-width) overflow-y-auto rounded-lg border bg-popover text-popover-foreground shadow-md">
            <Combobox.Empty className="px-3 py-2 text-sm text-muted-foreground empty:hidden">
              No faculty found.
            </Combobox.Empty>
            <Combobox.List>
              {(f: Faculty) => (
                <Combobox.Item
                  key={f.id}
                  value={f}
                  className="flex cursor-default items-baseline gap-2 px-3 py-1.5 text-sm outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground"
                >
                  <span className="min-w-12 font-medium">{f.id}</span>
                  <span className="truncate text-muted-foreground">{f.name}</span>
                </Combobox.Item>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  )
}
