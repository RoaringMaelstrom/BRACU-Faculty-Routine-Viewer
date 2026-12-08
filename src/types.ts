/** Raw shapes, as found in data.json. */
export interface RawClass {
  course: string
  day: string | null
  slot: number
  time: string
  room: string
  /** Lab entries only. */
  faculty?: string[]
}

export interface RawConsultation {
  day: string
  slot: number
}

export interface RawFaculty {
  id: string
  name: string | null
  designation: string | null
  office: string | null
  email: string | null
  dayOrder: string[]
  slotLabels: string[]
  slotStarts: string[]
  theory: RawClass[]
  lab: RawClass[]
  /** Not in the data yet. Will be added later; accept one object or a list. */
  consultation?: RawConsultation | RawConsultation[]
}

export interface RawData {
  semester: string
  year: number
  faculty: RawFaculty[]
}

/** Normalised shapes, used by the UI and the PDF. */
export type ClassType = 'theory' | 'lab'

export interface ClassEntry {
  /** Full course string, e.g. "CSE251-03". */
  course: string
  /** Course code, e.g. "CSE251". */
  code: string
  /** Section, e.g. "03". Empty string if the course string has none. */
  section: string
  type: ClassType
  room: string
  /** Initials of everyone teaching it (a theory class is just the owner). */
  faculty: string[]
}

export interface Cell {
  /** Zero or more classes; several means they share the slot and are shown merged. */
  classes: ClassEntry[]
  consultation: boolean
}

export interface DayRow {
  day: string
  /** The faculty is not present at all that day: no class and no consultation. */
  off: boolean
  /** One cell per visible slot column. */
  cells: Cell[]
}

export interface Faculty {
  id: string
  name: string
  designation: string | null
  office: string | null
  email: string | null
  /** Labels for the visible slot columns (6 by default, 8 if there are evening classes). */
  slotLabels: string[]
  days: DayRow[]
}

export interface RoutineData {
  semester: string
  year: number
  /** Only faculty with an official routine, sorted alphabetically by initials. */
  faculty: Faculty[]
}
