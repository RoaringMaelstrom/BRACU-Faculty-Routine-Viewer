/** Query parameter holding the selected faculty's initials, e.g. `?f=RAO`. */
export const FACULTY_PARAM = 'f'

/** The initials in a `location.search` string, or null if absent/blank. */
export function parseFacultyParam(search: string): string | null {
  const value = new URLSearchParams(search).get(FACULTY_PARAM)?.trim()
  return value ? value : null
}

/** A `location.search` string for the given selection ('' for none). */
export function facultySearch(id: string | null): string {
  return id ? `?${FACULTY_PARAM}=${encodeURIComponent(id)}` : ''
}
