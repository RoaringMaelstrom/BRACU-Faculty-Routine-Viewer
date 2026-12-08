import type {
  Cell,
  ClassEntry,
  ClassType,
  DayRow,
  Faculty,
  RawClass,
  RawConsultation,
  RawData,
  RawFaculty,
  RoutineData,
} from '../types.ts'

/** Slots shown for everyone (indexes 0-5: 8:00 - 9:20 ... 3:30 - 4:50). */
export const DEFAULT_SLOT_COUNT = 6

export function splitCourse(course: string): { code: string; section: string } {
  const i = course.lastIndexOf('-')
  if (i === -1) return { code: course, section: '' }
  return { code: course.slice(0, i), section: course.slice(i + 1) }
}

function toClassEntry(raw: RawClass, type: ClassType, ownerId: string): ClassEntry {
  const { code, section } = splitCourse(raw.course)
  return {
    course: raw.course,
    code,
    section,
    type,
    room: raw.room,
    faculty: raw.faculty && raw.faculty.length > 0 ? raw.faculty : [ownerId],
  }
}

function toConsultations(raw: RawFaculty['consultation']): RawConsultation[] {
  if (!raw) return []
  return Array.isArray(raw) ? raw : [raw]
}

/** A faculty has an official routine if they have at least one scheduled class. */
export function hasRoutine(raw: RawFaculty): boolean {
  return [...raw.theory, ...raw.lab].some((c) => c.day !== null)
}

export function normalizeFaculty(raw: RawFaculty): Faculty {
  const classes = [
    ...raw.theory.map((c) => ({ c, type: 'theory' as const })),
    ...raw.lab.map((c) => ({ c, type: 'lab' as const })),
  ].filter(({ c }) => c.day !== null)
  const consultations = toConsultations(raw.consultation)

  const maxSlot = Math.max(
    -1,
    ...classes.map(({ c }) => c.slot),
    ...consultations.map((c) => c.slot),
  )
  const slotCount = maxSlot >= DEFAULT_SLOT_COUNT ? raw.slotLabels.length : DEFAULT_SLOT_COUNT

  const days: DayRow[] = raw.dayOrder.map((day) => {
    const cells: Cell[] = Array.from({ length: slotCount }, () => ({
      classes: [],
      consultation: false,
    }))
    for (const { c, type } of classes) {
      if (c.day === day) cells[c.slot].classes.push(toClassEntry(c, type, raw.id))
    }
    for (const c of consultations) {
      if (c.day === day) cells[c.slot].consultation = true
    }
    const off = cells.every((cell) => cell.classes.length === 0 && !cell.consultation)
    return { day, off, cells }
  })

  return {
    id: raw.id,
    name: raw.name ?? raw.id,
    designation: raw.designation,
    office: raw.office,
    email: raw.email,
    slotLabels: raw.slotLabels.slice(0, slotCount),
    days,
  }
}

export function compareInitials(a: string, b: string): number {
  return a.localeCompare(b, 'en', { sensitivity: 'base' })
}

/** Drops faculty without a routine and sorts by initials. */
export function normalize(raw: RawData): RoutineData {
  return {
    semester: raw.semester,
    year: raw.year,
    faculty: raw.faculty
      .filter(hasRoutine)
      .map(normalizeFaculty)
      .sort((a, b) => compareInitials(a.id, b.id)),
  }
}
