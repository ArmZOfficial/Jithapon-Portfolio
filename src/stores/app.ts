import { reactive } from 'vue'

export type Mood = 'idle' | 'happy' | 'surprised' | 'sleepy' | 'grumpy'
export type Theme = 'light' | 'dark'
export type ProjectFilter = 'all' | 'internship' | 'personal'
/** loading → (loader leaves) intro → (mascot has popped in) ready */
export type Phase = 'loading' | 'intro' | 'ready'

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
  theme: 'light' as Theme,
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
}

export const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
