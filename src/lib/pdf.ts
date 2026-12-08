import { CLASS_SEPARATOR, classLines, pdfFileName } from './format'
import type { Cell, Faculty } from '../types'

type RGB = [number, number, number]
// Light-theme equivalents of the --off / --consultation tokens in index.css.
const OFF_BG: RGB = [254, 226, 226]
const OFF_FG: RGB = [185, 28, 28]
const CONSULT_FG: RGB = [29, 78, 216]
const HEADER_BG: RGB = [244, 244, 245]
const BORDER: RGB = [200, 200, 205]

function cellText(cell: Cell): string {
  const parts = cell.classes.map((c) => classLines(c).join('\n'))
  if (cell.consultation) parts.push('Consultation')
  return parts.length ? parts.join(`\n${CLASS_SEPARATOR.trim()}\n`) : '—'
}

/**
 * Builds and downloads the routine as a landscape A4 PDF: a real vector table
 * (selectable text), the info card, and the semester at the bottom.
 * jsPDF is loaded on demand so it stays out of the initial bundle.
 */
export async function downloadRoutinePdf(
  faculty: Faculty,
  semester: string,
  year: number,
): Promise<void> {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ])

  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const margin = 12
  const cols = faculty.slotLabels.length

  autoTable(doc, {
    startY: margin,
    margin,
    theme: 'grid',
    head: [['Day\\Time', ...faculty.slotLabels]],
    body: faculty.days.map((row) =>
      row.off
        ? [
            { content: row.day, styles: { fontStyle: 'bold' as const, fillColor: OFF_BG, textColor: OFF_FG } },
            {
              content: 'OFF DAY',
              colSpan: cols,
              styles: { halign: 'center' as const, fontStyle: 'bold' as const, fillColor: OFF_BG, textColor: OFF_FG },
            },
          ]
        : [
            { content: row.day, styles: { fontStyle: 'bold' as const } },
            ...row.cells.map((cell) => ({
              content: cellText(cell),
              styles:
                cell.consultation && cell.classes.length === 0
                  ? { textColor: CONSULT_FG, fontStyle: 'bold' as const }
                  : {},
            })),
          ],
    ),
    styles: { fontSize: 8, cellPadding: 2, halign: 'center', valign: 'middle', lineColor: BORDER, lineWidth: 0.2, textColor: 20 },
    headStyles: { fillColor: HEADER_BG, textColor: 20, fontStyle: 'bold' },
    columnStyles: { 0: { halign: 'left', cellWidth: 20 } },
  })

  const afterTable = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY
  autoTable(doc, {
    startY: afterTable + 6,
    margin,
    theme: 'grid',
    body: [
      ['Name', faculty.name],
      ['Designation', faculty.designation ?? '—'],
      ['Room No', faculty.office ?? '—'],
      ['G-Suite Mail', faculty.email ?? '—'],
    ],
    styles: { fontSize: 9, cellPadding: 2, lineColor: BORDER, lineWidth: 0.2, textColor: 20 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 30, fillColor: HEADER_BG } },
  })

  doc.setFontSize(9)
  doc.setTextColor(90)
  const h = doc.internal.pageSize.getHeight()
  const w = doc.internal.pageSize.getWidth()
  doc.text(`${semester} ${year}`, w / 2, h - 6, { align: 'center' })

  doc.save(pdfFileName(faculty.id, semester, year))
}
