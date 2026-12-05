import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { Sparkles } from 'lucide-react'

import AppMenu from '@/components/AppMenu'
import LevelList from '@/routes/LevelList'
import LevelDetail from '@/routes/LevelDetail'
import Session from '@/routes/Session'
import InstallGuide from '@/routes/InstallGuide'
import Progress from '@/routes/Progress'
import { TheoryLevel, TheoryQuiz, TheoryTopic } from '@/routes/Theory'

function App() {
  const inSession = useLocation().pathname === '/session'
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-4">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <span className="bg-highlight text-highlight-foreground grid size-8 place-items-center rounded-lg">
              <Sparkles className="size-4" />
            </span>
            Japan Flashcards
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
          <Route path="/theory/:levelId" element={<TheoryLevel />} />
          <Route path="/theory/:levelId/quiz" element={<TheoryQuiz />} />
          <Route path="/theory/:levelId/:topicId" element={<TheoryTopic />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
