import type { Faculty } from '@/types'

const MISSING = '—'

/** Name, designation, room and G-Suite mail of the selected faculty. */
export function FacultyCard({ faculty }: { faculty: Faculty }) {
  const rows: { label: string; value: React.ReactNode }[] = [
    { label: 'Name', value: faculty.name },
    { label: 'Designation', value: faculty.designation ?? MISSING },
    { label: 'Room No', value: faculty.office ?? MISSING },
    {
      label: 'G-Suite Mail',
      value: faculty.email ? (
        <a href={`mailto:${faculty.email}`} className="break-all underline underline-offset-4">
          {faculty.email}
        </a>
      ) : (
        MISSING
      ),
    },
  ]
  return (
    <section aria-label="Faculty information" className="rounded-lg border bg-card p-4 text-card-foreground">
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        {rows.map((r) => (
          <div key={r.label} className="contents">
            <dt className="text-muted-foreground">{r.label}</dt>
            <dd className="font-medium">{r.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
