import type { Faculty } from '../types.ts'

export interface LetterGroup {
  letter: string
  faculty: Faculty[]
}

/** Groups faculty (already sorted by initials) under the first letter of their initials. */
export function groupByLetter(faculty: readonly Faculty[]): LetterGroup[] {
  const groups: LetterGroup[] = []
  for (const f of faculty) {
    const letter = f.id.charAt(0).toUpperCase()
    const last = groups[groups.length - 1]
    if (last && last.letter === letter) last.faculty.push(f)
    else groups.push({ letter, faculty: [f] })
  }
  return groups
}
