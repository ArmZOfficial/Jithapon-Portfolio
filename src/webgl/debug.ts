import { appState, type Mood } from '@/stores/app'

const MOODS: Mood[] = ['idle', 'happy', 'surprised', 'sleepy', 'grumpy']

/**
 * Dev helpers, only with ?debug in the URL:
 *   1–5  pin mascot mood (idle / happy / surprised / sleepy / grumpy), 0 = automatic again
 *   t    toggle light / dark theme
 *   s    download the placeholder sprite sheet as a template to draw over
 * Returns a cleanup function.
 */
export function setupDebug(templateCanvas: HTMLCanvasElement): () => void {
  if (!new URLSearchParams(window.location.search).has('debug')) return () => {}

  const onKey = (e: KeyboardEvent) => {
    const index = Number(e.key) - 1
    if (index >= 0 && index < MOODS.length) appState.moodOverride = MOODS[index]
    else if (e.key === '0') appState.moodOverride = null
    else if (e.key === 't') appState.theme = appState.theme === 'light' ? 'dark' : 'light'
    else if (e.key === 's') {
      const a = document.createElement('a')
      a.download = 'mascot-template.png'
      a.href = templateCanvas.toDataURL('image/png')
      a.click()
    }
  }

  window.addEventListener('keydown', onKey)
  console.info('[debug] 1-5 = mood (0 = auto), t = theme, s = download mascot template')
  return () => window.removeEventListener('keydown', onKey)
}
