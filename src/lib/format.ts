import type { ClassEntry } from '../types.ts'

/** Separator between classes that share one table cell. */
export const CLASS_SEPARATOR = ' / '

/** Lines shown for one class: course-section, type and room, initials. */
export function classLines(c: ClassEntry): string[] {
  const type = c.type === 'lab' ? 'Lab' : 'Theory'
  return [c.course, c.room ? `${type} · ${c.room}` : type, c.faculty.join(', ')]
}

/** PDF file name, e.g. `RAO_Fall-2026.pdf`. */
export function pdfFileName(initials: string, semester: string, year: number): string {
  return `${initials}_${semester.trim().replace(/\s+/g, '-')}-${year}.pdf`
}
