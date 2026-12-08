import { useEffect } from 'react'
import { DownloadPdfButton } from '@/components/download-pdf-button'
import { FacultyCard } from '@/components/faculty-card'
import { RoutineTable } from '@/components/routine-table'
import { AppHeader } from '@/components/app-header'
import { useSelectedFaculty } from '@/hooks/use-selected-faculty'
import { routineData } from '@/lib/data'

const APP_TITLE = 'Faculty Routine Viewer'

function App() {
  const { selected, select } = useSelectedFaculty(routineData.faculty)

  useEffect(() => {
    document.title = selected ? `${selected.id} - ${APP_TITLE}` : APP_TITLE
  }, [selected])

  return (
    <div className="flex min-h-svh flex-col">
      <AppHeader faculty={routineData.faculty} selectedId={selected?.id ?? null} onSelect={select} />
      <main className="mx-auto w-full max-w-5xl flex-1 p-4">
        {selected ? (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-xl font-semibold">
                {selected.name} ({selected.id})
              </h1>
              <DownloadPdfButton faculty={selected} semester={routineData.semester} year={routineData.year} />
            </div>
            <RoutineTable faculty={selected} />
            <FacultyCard faculty={selected} />
          </div>
        ) : (
          <div className="flex h-full min-h-[50vh] flex-col items-center justify-center gap-1 text-center">
            <h1 className="text-xl font-semibold">{APP_TITLE}</h1>
            <p className="text-muted-foreground">Search for a faculty to see their routine.</p>
          </div>
        )}
      </main>
    </div>
  )
}

export default App
