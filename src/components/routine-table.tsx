import { Fragment } from 'react'
import { CLASS_SEPARATOR, classLines } from '@/lib/format'
import type { Cell, Faculty } from '@/types'

function CellContent({ cell }: { cell: Cell }) {
  if (cell.classes.length === 0 && !cell.consultation) {
    return <span aria-label="No class" className="text-muted-foreground">—</span>
  }
  return (
    <div className="flex flex-col items-center gap-1">
      {cell.classes.map((c, i) => (
        <Fragment key={`${c.course}-${c.type}-${i}`}>
          {i > 0 && (
            <span aria-hidden className="text-muted-foreground">
              {CLASS_SEPARATOR.trim()}
            </span>
          )}
          <div>
            {classLines(c).map((line, j) => (
              <div key={j} className={j === 0 ? 'font-medium' : 'text-muted-foreground'}>
                {line}
              </div>
            ))}
          </div>
        </Fragment>
      ))}
      {cell.consultation && (
        <span className="rounded-full bg-consultation px-2 py-0.5 text-xs font-medium text-consultation-foreground">
          Consultation
        </span>
      )}
    </div>
  )
}

/** Weekly routine: days down the left, timeslots across the top. */
export function RoutineTable({ faculty }: { faculty: Faculty }) {
  const th = 'border px-2 py-2 text-xs font-semibold whitespace-nowrap'
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full border-collapse text-center text-sm">
        <caption className="sr-only">Weekly routine of {faculty.name}</caption>
        <thead>
          <tr className="bg-muted">
            <th scope="col" className={`${th} sticky left-0 z-[1] bg-muted text-left`}>
              Day\Time
            </th>
            {faculty.slotLabels.map((label) => (
              <th key={label} scope="col" className={th}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {faculty.days.map((row) =>
            row.off ? (
              <tr key={row.day} className="bg-off text-off-foreground">
                <th scope="row" className="sticky left-0 z-[1] border bg-off px-2 py-3 text-left font-semibold">
                  {row.day}
                </th>
                <td colSpan={faculty.slotLabels.length} className="border px-2 py-3 font-semibold">
                  OFF DAY
                </td>
              </tr>
            ) : (
              <tr key={row.day}>
                <th scope="row" className="sticky left-0 z-[1] border bg-background px-2 py-3 text-left font-semibold">
                  {row.day}
                </th>
                {row.cells.map((cell, i) => (
                  <td key={i} className="min-w-32 border px-2 py-3 align-middle">
                    <CellContent cell={cell} />
                  </td>
                ))}
              </tr>
            ),
          )}
        </tbody>
      </table>
    </div>
  )
}
