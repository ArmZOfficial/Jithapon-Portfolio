import { reactive } from 'vue'
import type { Lang } from '@/i18n'

export type Mood = 'idle' | 'happy' | 'surprised' | 'sleepy' | 'grumpy'
export type Theme = 'light' | 'dark'
export type ProjectFilter = 'all' | 'internship' | 'personal'
/** loading → (loader leaves) intro → (mascot has popped in) ready */
export type Phase = 'loading' | 'intro' | 'ready'

const THEME_STORAGE_KEY = 'portfolio-theme'

function readSavedTheme(): Theme {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    /* storage unavailable (private mode / sandboxed iframe) */
  }
  return 'light'
}

export function saveTheme(theme: Theme) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    /* ignore storage write failures */
  }
}

const LANG_STORAGE_KEY = 'portfolio-lang'

function readLang(): Lang {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY)
    if (saved === 'th' || saved === 'en') return saved
  } catch {
    /* storage unavailable (private mode / sandboxed iframe) */
  }
  return navigator.language.toLowerCase().startsWith('th') ? 'th' : 'en'
}

/**
 * Single shared state between the Vue UI and the WebGL scene.
 * Components and the scene exchange UI state here.
 */
export const appState = reactive({
  phase: 'loading' as Phase,
  hoveredProject: null as string | null,
  activeProject: null as string | null,
  projectFilter: 'all' as ProjectFilter,
  phonePreview: null as { slug: string; left: number; top: number; width: number; height: number } | null,
  panelOpen: false,
  theme: readSavedTheme(),
  /** language of the written content; the short hand-lettered labels stay English */
  lang: readLang(),
  /** Where the theme transition starts, in client pixels. */
  themeOrigin: null as { x: number; y: number } | null,
  /** set by src/mood.ts from what the visitor is doing */
  mood: 'idle' as Mood,
  /** ?debug keys 1–4 pin a mood; null = automatic */
  moodOverride: null as Mood | null,
  /** something in the WebGL scene is being dragged */
  grabbing: false,
  /** the pointer is over the mascot's face, or is pulling it around */
  face: 'none' as 'none' | 'hover' | 'grab',
})

export function toggleThemeAt(origin: { x: number; y: number }) {
  appState.themeOrigin = origin
  appState.theme = appState.theme === 'light' ? 'dark' : 'light'
  saveTheme(appState.theme)
}

export function toggleLang() {
  appState.lang = appState.lang === 'th' ? 'en' : 'th'
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, appState.lang)
  } catch {
    /* ignore storage write failures */
  }
}

export const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
