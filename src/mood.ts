import { ref, watch, watchEffect } from 'vue'
import { appState, type Mood } from '@/stores/app'
import { profile } from '@/data/profile'

const SLEEP_AFTER = 12_000 // ms without any input → sleepy
const SURPRISE_FOR = 600 // ms after a click

const FACES: Record<Mood, string> = { idle: ':)', happy: ':D', surprised: ':o', sleepy: 'zZz', grumpy: 'x/' }

/**
 * Drives appState.mood from what the visitor does, and mirrors it in the tab title:
 *   pulling the mascot's face around                 → grumpy (x/)
 *   pointer on the mascot's face                     → surprised (:o)
 *   pointer on a link / button or dragging something → happy
 *   click / tap                                       → surprised (briefly)
 *   no input for a while                              → sleepy
 * ?debug keys 1–4 pin a mood via appState.moodOverride.
 * Returns a cleanup function.
 */
export function setupMood(): () => void {
  let overInteractive = false
  let surprised = false
  let sleepy = false
  let sleepTimer = 0
  let surpriseTimer = 0
  const tabHidden = ref(document.hidden)

  const compute = () => {
    const auto: Mood = appState.face === 'grab'
      ? 'grumpy'
      : appState.face === 'hover' || surprised
      ? 'surprised'
      : sleepy
        ? 'sleepy'
        : overInteractive || appState.grabbing
          ? 'happy'
          : 'idle'
    appState.mood = appState.moodOverride ?? auto
  }

  const wake = () => {
    sleepy = false
    clearTimeout(sleepTimer)
    sleepTimer = window.setTimeout(() => {
      sleepy = true
      compute()
    }, SLEEP_AFTER)
  }

  const onMove = (e: PointerEvent) => {
    wake()
    overInteractive = e.target instanceof Element && !!e.target.closest('a, button')
    compute()
  }

  const onDown = () => {
    wake()
    surprised = true
    clearTimeout(surpriseTimer)
    surpriseTimer = window.setTimeout(() => {
      surprised = false
      compute()
    }, SURPRISE_FOR)
    compute()
  }

  const onKey = () => {
    wake()
    compute()
  }

  const onVisibility = () => (tabHidden.value = document.hidden)

  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('pointerdown', onDown, { passive: true })
  window.addEventListener('keydown', onKey)
  document.addEventListener('visibilitychange', onVisibility)
  wake()

  const stopWatch = watch(() => [appState.grabbing, appState.face, appState.moodOverride], compute)
  const stopTitle = watchEffect(() => {
    if (tabHidden.value) {
      document.title = `${profile.name} misses you :(`
      return
    }
    // the night-shift alter ego grins a bit more mischievously
    const face = appState.theme === 'dark' && appState.mood === 'idle' ? '>:)' : FACES[appState.mood]
    // the face stays up front where a narrow tab shows it; the role is there for bookmarks and search
    document.title = `${profile.name} ${face} | ${profile.title}`
  })

  return () => {
    clearTimeout(sleepTimer)
    clearTimeout(surpriseTimer)
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerdown', onDown)
    window.removeEventListener('keydown', onKey)
    document.removeEventListener('visibilitychange', onVisibility)
    stopWatch()
    stopTitle()
  }
}
