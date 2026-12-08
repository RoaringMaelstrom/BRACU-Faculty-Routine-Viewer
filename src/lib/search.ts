import type { Faculty } from '../types.ts'
import { compareInitials } from './normalize.ts'

/** Lowercase, punctuation to spaces, collapsed whitespace ("Md. Rasel" -> "md rasel"). */
function clean(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

/** Lower is better. Initials always beat names. */
const Rank = {
  InitialsExact: 0,
  InitialsPrefix: 1,
  InitialsContains: 2,
  NameWordPrefix: 3,
  NameContains: 4,
} as const
type Rank = (typeof Rank)[keyof typeof Rank]

function rankOf(f: Faculty, q: string): Rank | null {
  const id = f.id.toLowerCase()
  if (id === q) return Rank.InitialsExact
  if (id.startsWith(q)) return Rank.InitialsPrefix
  if (id.includes(q)) return Rank.InitialsContains
  const name = clean(f.name)
  if (name.startsWith(q) || name.includes(' ' + q)) return Rank.NameWordPrefix
  if (name.includes(q)) return Rank.NameContains
  return null
}

/** Case-insensitive lookup by initials. */
export function findFacultyById(faculty: readonly Faculty[], id: string): Faculty | undefined {
  const wanted = id.trim().toLowerCase()
  return faculty.find((f) => f.id.toLowerCase() === wanted)
}

/** Ranked suggestions for a query: initials matches first, then names; ties alphabetical by initials. */
export function searchFaculty(faculty: readonly Faculty[], query: string, limit = 8): Faculty[] {
  const q = clean(query)
  if (!q) return []
  const hits: { f: Faculty; rank: Rank }[] = []
  for (const f of faculty) {
    const rank = rankOf(f, q)
    if (rank !== null) hits.push({ f, rank })
  }
  hits.sort((a, b) => a.rank - b.rank || compareInitials(a.f.id, b.f.id))
  return hits.slice(0, limit).map((h) => h.f)
}
