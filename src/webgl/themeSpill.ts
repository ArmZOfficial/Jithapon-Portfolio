import * as THREE from 'three'
import { gsap } from 'gsap'
import { appState, type Theme } from '@/stores/app'
import { palettes } from '@/theme'
import type { Sizes } from './Experience'

/**
 * Theme change as an ink spill. ONE set of uniform objects, shared by reference with the
 * background and every sprite material, so the whole scene flips color exactly where the
 * spill edge passes (each shader computes the same edge — see spillInside() in the .frag files).
 */
export const spillUniforms = {
  uSpill: { value: 1 },
  uSpillOrigin: { value: new THREE.Vector2() },
  uSpillMax: { value: 1 },
  uBg: { value: new THREE.Color() },
  uBgPrev: { value: new THREE.Color() },
  uInk: { value: new THREE.Color() },
  uInkPrev: { value: new THREE.Color() },
  uPaper: { value: new THREE.Color() },
  uPaperPrev: { value: new THREE.Color() },
  uAccent: { value: new THREE.Color() },
  uAccentPrev: { value: new THREE.Color() },
  // press-and-hold on the background: a temporary sweep of the OTHER theme's colors
  uHold: { value: 0 },
  uHoldOrigin: { value: new THREE.Vector2() },
  uHoldMax: { value: 1 },
  uHoldBg: { value: new THREE.Color() },
  uHoldInk: { value: new THREE.Color() },
  uHoldPaper: { value: new THREE.Color() },
  uHoldAccent: { value: new THREE.Color() },
}

const PAIRS = [
  ['uBg', 'uBgPrev', 'bg'],
  ['uInk', 'uInkPrev', 'ink'],
  ['uPaper', 'uPaperPrev', 'paper'],
  ['uAccent', 'uAccentPrev', 'accent'],
] as const

let theme: Theme | null = null
let previous: Theme | null = null
let tween: gsap.core.Tween | null = null

/** Same numbers as spillInside() in the shaders. */
const SWEEP = { extra: 240, band: 260, lead: 120, solidAt: 0.55 }

/**
 * Which theme is showing at scene point (x, y) right now — lets JS-side things
 * (the mascot's night form) flip at the moment the tiles reach them.
 * Ignores the per-tile jitter, so it's the average arrival.
 */
export function themeAt(x: number, y: number): Theme {
  const u = spillUniforms
  let t: Theme = theme ?? appState.theme
  if (theme !== null && previous !== null && !sweepReached(u.uSpill.value, u.uSpillOrigin.value, u.uSpillMax.value, x, y)) {
    t = previous
  }
  // inside a press-and-hold sweep the other theme shows
  if (sweepReached(u.uHold.value, u.uHoldOrigin.value, u.uHoldMax.value, x, y)) t = t === 'dark' ? 'light' : 'dark'
  return t
}

function sweepReached(progress: number, origin: THREE.Vector2, max: number, x: number, y: number) {
  if (progress >= 0.999) return true
  if (progress <= 0.001) return false
  const front = progress * (max + SWEEP.extra + SWEEP.band) - SWEEP.lead
  return (front - Math.hypot(x - origin.x, y - origin.y)) / SWEEP.band > SWEEP.solidAt
}

function farthestCorner(origin: THREE.Vector2, sizes: Sizes) {
  return Math.hypot(sizes.width / 2 + Math.abs(origin.x), sizes.height / 2 + Math.abs(origin.y))
}

let holdTween: gsap.core.Tween | null = null

/** Press-and-hold on the background: grow a grid of the other theme from (x, y) while held. */
export function startHold(x: number, y: number, sizes: Sizes, reducedMotion: boolean) {
  const u = spillUniforms
  const other = palettes[appState.theme === 'dark' ? 'light' : 'dark']
  u.uHoldBg.value.set(other.bg)
  u.uHoldInk.value.set(other.ink)
  u.uHoldPaper.value.set(other.paper)
  u.uHoldAccent.value.set(other.accent)
  // re-pressing while it's still shrinking keeps growing from where it is
  if (u.uHold.value < 0.05) u.uHoldOrigin.value.set(x, y)
  u.uHoldMax.value = farthestCorner(u.uHoldOrigin.value, sizes)
  holdTween?.kill()
  holdTween = gsap.to(u.uHold, {
    value: 1,
    duration: reducedMotion ? 0.01 : 2.2 * (1 - u.uHold.value),
    ease: 'power1.in',
  })
}

export function endHold(reducedMotion: boolean) {
  holdTween?.kill()
  holdTween = gsap.to(spillUniforms.uHold, {
    value: 0,
    duration: reducedMotion ? 0.01 : 0.7,
    ease: 'power2.out',
  })
}

function setColors(t: Theme) {
  const p = palettes[t]
  for (const [cur, prev, key] of PAIRS) {
    spillUniforms[cur].value.set(p[key])
    spillUniforms[prev].value.set(p[key])
  }
}

/** Call once per frame (from the background). Starts a spill whenever the theme changes. */
export function updateThemeSpill(sizes: Sizes, reducedMotion: boolean) {
  if (theme === null) {
    theme = appState.theme
    setColors(theme)
    return
  }
  if (appState.theme === theme) return
  previous = theme
  theme = appState.theme

  const u = spillUniforms
  const p = palettes[theme]
  // what is on screen now becomes "previous" (handles re-clicking mid-spill)
  for (const [cur, prev, key] of PAIRS) {
    u[prev].value.lerp(u[cur].value, u.uSpill.value)
    u[cur].value.set(p[key])
  }

  const { width, height } = sizes
  const o = appState.themeOrigin
  const origin = u.uSpillOrigin.value.set(o ? o.x - width / 2 : 0, o ? height / 2 - o.y : 0)
  u.uSpillMax.value = farthestCorner(origin, sizes)

  tween?.kill()
  if (reducedMotion) {
    u.uSpill.value = 1
    return
  }
  u.uSpill.value = 0
  tween = gsap.to(u.uSpill, { value: 1, duration: 1.5, ease: 'power1.inOut' })
}

export function disposeThemeSpill() {
  tween?.kill()
  tween = null
  holdTween?.kill()
  holdTween = null
  spillUniforms.uSpill.value = 1
  spillUniforms.uHold.value = 0
  theme = null
  previous = null
}
