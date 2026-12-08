import { useState } from 'react'
import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Faculty } from '@/types'

interface DownloadPdfButtonProps {
  faculty: Faculty
  semester: string
  year: number
}

export function DownloadPdfButton({ faculty, semester, year }: DownloadPdfButtonProps) {
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  async function download() {
    setBusy(true)
    setFailed(false)
    try {
      const { downloadRoutinePdf } = await import('@/lib/pdf')
      await downloadRoutinePdf(faculty, semester, year)
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" onClick={download} disabled={busy}>
        <Download />
        {busy ? 'Preparing…' : 'Download PDF'}
      </Button>
      {failed && <span role="alert" className="text-sm text-off-foreground">Could not create the PDF.</span>}
    </div>
  )
}
