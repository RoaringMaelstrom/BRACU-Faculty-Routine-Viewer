import { ThemeToggle } from '@/components/theme-toggle'
import { FacultyListDrawer } from '@/components/faculty-list-drawer'
import { FacultySearch } from '@/components/faculty-search'
import type { Faculty } from '@/types'

interface AppHeaderProps {
  faculty: readonly Faculty[]
  selectedId: string | null
  onSelect: (faculty: Faculty) => void
}

/**
 * Top bar: faculty-list icon (top-left), search box (centre), theme toggle (right).
 */
export function AppHeader({ faculty, selectedId, onSelect }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex items-center gap-2 border-b bg-background p-2">
      <FacultyListDrawer faculty={faculty} selectedId={selectedId} onSelect={onSelect} />
      <div className="mx-auto w-full max-w-xl">
        <FacultySearch faculty={faculty} onSelect={onSelect} />
      </div>
      <ThemeToggle />
    </header>
  )
}
