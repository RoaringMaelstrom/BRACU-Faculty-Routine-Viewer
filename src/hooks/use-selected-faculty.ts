import { useCallback, useSyncExternalStore } from 'react'
import type { Faculty } from '@/types'
import { findFacultyById } from '@/lib/search'
import { facultySearch, parseFacultyParam } from '@/lib/url'

// pushState does not fire any event, so we announce our own changes.
const CHANGE_EVENT = 'selectedfacultychange'

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange)
  window.addEventListener(CHANGE_EVENT, onChange)
  return () => {
    window.removeEventListener('popstate', onChange)
    window.removeEventListener(CHANGE_EVENT, onChange)
  }
}

const getSnapshot = () => window.location.search

/**
 * The selected faculty, kept in the URL (`?f=RAO`) so it survives reloads, can be
 * shared, and works with the back button. Unknown or routine-less ids select nothing.
 */
export function useSelectedFaculty(faculty: Faculty[]) {
  const search = useSyncExternalStore(subscribe, getSnapshot, () => '')
  const id = parseFacultyParam(search)
  const selected = id ? (findFacultyById(faculty, id) ?? null) : null

  const select = useCallback((next: Faculty | null) => {
    const nextSearch = facultySearch(next?.id ?? null)
    if (nextSearch === window.location.search) return
    window.history.pushState(null, '', window.location.pathname + nextSearch + window.location.hash)
    window.dispatchEvent(new Event(CHANGE_EVENT))
  }, [])

  return { selected, select }
}
