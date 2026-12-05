import { useEffect } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'

import AppMenu from '@/components/AppMenu'
import logoUrl from '@/assets/logo.svg'
import LevelList from '@/routes/LevelList'
import LevelDetail from '@/routes/LevelDetail'
import Session from '@/routes/Session'
import InstallGuide from '@/routes/InstallGuide'
import Progress from '@/routes/Progress'
import { TheoryLevel, TheoryQuiz, TheoryTopic } from '@/routes/Theory'
import { ReadingLevel, ReadingPage, ReadingQuiz } from '@/routes/Readings'

function App() {
  const { pathname } = useLocation()
  const inSession = pathname === '/session'
  // A new screen starts at the top. Two things would otherwise move it: the
  // browser keeps the scroll position of the screen you came from, and it
  // also restores an old position once the content has loaded.
  useEffect(() => {
    history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-4">
          <Link
            to="/"
            aria-label="Japan Flashcards, inicio"
            className="flex items-center gap-3 font-semibold"
          >
            {/* The logo is used as a mask so its color comes from the theme. */}
            <span
              role="img"
              aria-label="Academia Himeji"
              className="bg-primary block h-9 shrink-0"
              style={{
                aspectRatio: '1828 / 606',
                mask: `url(${logoUrl}) center / contain no-repeat`,
                WebkitMask: `url(${logoUrl}) center / contain no-repeat`,
              }}
            />
            <span className="text-muted-foreground after:bg-highlight hidden border-l pl-3 text-sm font-medium after:mt-0.5 after:block after:h-0.5 after:w-4/5 after:rounded-full sm:block">
              Japan Flashcards
            </span>
          </Link>
          {!inSession && <AppMenu />}
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl px-4 py-6">
        <Routes>
          <Route path="/" element={<LevelList />} />
          <Route path="/level/:levelId" element={<LevelDetail />} />
          <Route path="/session" element={<Session />} />
          <Route path="/install" element={<InstallGuide />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/reading/:levelId" element={<ReadingLevel />} />
          <Route path="/reading/:levelId/:readingId" element={<ReadingPage />} />
          <Route
            path="/reading/:levelId/:readingId/quiz"
            element={<ReadingQuiz />}
          />
          <Route path="/theory/:levelId" element={<TheoryLevel />} />
          <Route path="/theory/:levelId/quiz" element={<TheoryQuiz />} />
          <Route path="/theory/:levelId/:topicId" element={<TheoryTopic />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
