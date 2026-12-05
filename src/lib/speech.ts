// Reads Japanese aloud with the browser's built-in voices. No-op if unsupported.

/** Called when what was being read ends, is stopped or is replaced. */
let done: (() => void) | undefined
/** Identifies the current reading, so events of an older one are ignored. */
let turn = 0

function finish(mine: number) {
  if (mine !== turn) return
  const cb = done
  done = undefined
  cb?.()
}

/**
 * Reads the text aloud, replacing whatever was being read. A list is read
 * piece by piece (a long single utterance is cut short by some voices).
 * `onDone` runs once: at the end, on stop, or when something else is read.
 */
export function speak(text: string | string[], onDone?: () => void) {
  if (typeof speechSynthesis === 'undefined') return
  stopSpeaking()
  const mine = ++turn
  done = onDone
  const voice = speechSynthesis
    .getVoices()
    .find((v) => v.lang.replace('_', '-').startsWith('ja'))
  const pieces = (Array.isArray(text) ? text : [text]).filter(Boolean)
  pieces.forEach((piece, i) => {
    const u = new SpeechSynthesisUtterance(piece)
    u.lang = 'ja-JP'
    u.rate = 0.9
    if (voice) u.voice = voice
    if (i === pieces.length - 1) u.onend = () => finish(mine)
    // Covers a voice failing midway; a stop is handled by stopSpeaking itself.
    u.onerror = () => finish(mine)
    speechSynthesis.speak(u)
  })
  if (pieces.length === 0) finish(mine)
}

/** Stops the audio, if any, and tells whoever started it. */
export function stopSpeaking() {
  if (typeof speechSynthesis === 'undefined') return
  const mine = turn
  speechSynthesis.cancel()
  finish(mine)
}

export const canSpeak = typeof speechSynthesis !== 'undefined'
