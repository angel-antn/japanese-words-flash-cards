import { startTransition } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Undo2, Volume2, X } from 'lucide-react'

import type { Word } from '@/data/types'
import { useFlashcards } from '@/context/FlashcardsContext'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import FlashcardView from '@/components/FlashcardView'
import ChoiceView from '@/components/ChoiceView'
import TypingView from '@/components/TypingView'
import SessionSummary from '@/components/SessionSummary'
import { canSpeak, speak } from '@/lib/speech'
import { categoryColor } from '@/lib/categories'
import Tip from '@/components/Tip'
import { Badge } from '@/components/ui/badge'

export default function Session() {
  const {
    session,
    getLevelMeta,
    getWords,
    recordAnswer,
    undoAnswer,
    canUndo,
    restartSession,
    retryWrong,
    endSession,
  } = useFlashcards()
  const navigate = useNavigate()

  if (!session) return <Navigate to="/" replace />

  const level = getLevelMeta(session.levelId)
  const words = getWords(session.levelId)
  if (!level || words.length === 0) return <Navigate to="/" replace />

  const exit = () => {
    // react-router navigates inside a transition; clearing the session in the
    // same transition keeps the "no session → /" redirect from winning.
    startTransition(() => {
      navigate(`/level/${session.levelId}`)
      endSession()
    })
  }

  if (session.finished) {
    return (
      <SessionSummary
        session={session}
        words={words}
        onRestart={restartSession}
        onRetryWrong={retryWrong}
        onExit={exit}
      />
    )
  }

  const wordId = session.queue[session.index]
  const word = words.find((w) => w.id === wordId)
  if (!word) return <Navigate to="/" replace />

  // What the card shows, which is not always the word as stored:
  // - kanji decks quiz the written form, so it becomes the headline and the
  //   reading moves next to the meaning;
  // - in levels like counters the kanji (三台) gives the answer away, so it is
  //   left out while the Japanese side is the prompt.
  const kanjiDeck = level?.kind === 'kanji'
  const hideKanji =
    level?.hideKanjiInQuestion && session.orientation === 'jp-meaning'
  const view = (w: Word): Word =>
    kanjiDeck && w.kanji
      ? { ...w, word: w.kanji, kanji: null, meaning: `${w.meaning} · ${w.word}` }
      : hideKanji
        ? { ...w, kanji: null }
        : w
  // Typing in a kanji deck: read the kanji, type its reading.
  const typingView = (w: Word): Word =>
    kanjiDeck && w.kanji ? { ...w, meaning: w.kanji, kanji: null } : w

  // Same color as the level's chips: index by first appearance in the list.
  const categoryIndex = [...new Set(words.map((w) => w.category))].indexOf(
    word.category
  )

  const total = session.queue.length
  const current = session.index + 1
  const progress = (session.index / total) * 100

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <Progress value={progress} />
        </div>
        <span className="text-muted-foreground text-sm tabular-nums">
          {current}/{total}
        </span>
        <Button
          variant="ghost"
          size="icon"
          disabled={!canUndo}
          onClick={undoAnswer}
          aria-label="Deshacer última respuesta"
        >
          <Undo2 className="size-4" />
        </Button>
        {canSpeak && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => speak(word.word)}
            aria-label="Escuchar pronunciación"
          >
            <Volume2 className="size-4" />
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={exit}
          aria-label="Salir de la sesión"
        >
          <X className="size-4" />
        </Button>
      </div>

      <div className="self-center">
        <Tip text={level?.categoryNotes?.[word.category]}>
          <Badge variant="outline" className={categoryColor(categoryIndex)}>
            {word.category.charAt(0).toUpperCase() + word.category.slice(1)}
          </Badge>
        </Tip>
      </div>

      {session.mode === 'flashcard' ? (
        <FlashcardView
          key={session.index}
          word={view(word)}
          orientation={session.orientation}
          onAnswer={recordAnswer}
        />
      ) : session.mode === 'typing' ? (
        <TypingView
          key={session.index}
          word={typingView(word)}
          onAnswer={recordAnswer}
        />
      ) : (
        <ChoiceView
          key={session.index}
          word={view(word)}
          allWords={words.map(view)}
          orientation={session.orientation}
          onAnswer={recordAnswer}
        />
      )}
    </div>
  )
}
