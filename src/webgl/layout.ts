import type { Sizes } from './Experience'
import { appState } from '@/stores/app'

/** Keep in sync with SidePanel.vue (width + breakpoint). */
export const PANEL = { width: 0.75, minDesktopWidth: 901 }

/** True when the side panel is open on desktop, leaving a free strip on the left for WebGL. */
export function isBesidePanel(sizes: Sizes) {
  return appState.panelOpen && sizes.width >= PANEL.minDesktopWidth
}

/**
 * Portrait phones: there's no room for "that's me" beside the head, so it moves under the
 * chin and the head can grow to fill the width (title ±0.78u still fits).
 */
export function heroCompact(sizes: Sizes) {
  return sizes.width < 640 && sizes.height > sizes.width
}

/** Size of the mascot's head in the hero — everything else in the hero scales from it. */
export function heroUnit(sizes: Sizes) {
  if (heroCompact(sizes)) return Math.min(sizes.width * 0.6, sizes.height * 0.36)
  return Math.min(sizes.width * 0.38, sizes.height * 0.54)
}

/**
 * Where the hero toys go, worked out from the mascot's footprint so nothing lands on its
 * title, head or "that's me" label (all measured in hero units u, see Mascot LAYOUT):
 *   title  x ±0.78u, y 0.36u…0.72u   head ±0.55u around y −0.18u   label x 0.38u…1.28u
 * Wide screens: toys in the columns beside the title. Narrow / portrait: above and below.
 */
export function heroLayout(sizes: Sizes) {
  const { width: w, height: h } = sizes
  const u = heroUnit(sizes)
  const sideFree = w / 2 - 0.78 * u
  const roomy = sideFree > Math.max(0.42 * u, 110)
  const sideX = 0.78 * u + sideFree / 2
  // the pointing hand (0.5u wide, see PullCord) needs this much room left of the knob
  const knobMinX = -w / 2 + 0.42 * u
  if (roomy) {
    return {
      unit: u,
      roomy,
      knob: { x: Math.max(-sideX, knobMinX), y: h * 0.12 },
      cup: { x: -sideX, y: -h * 0.3 },
      star: { x: sideX, y: h * 0.3 },
      pencil: { x: Math.max(w * 0.33, 0.83 * u), y: -h * 0.36 },
      /** the hand you pull to open the panel: right edge, between the star and "nice to meet you" */
      reach: { x: w / 2, y: h * 0.05 } as { x: number; y: number } | null,
    }
  }
  return {
    unit: u,
    roomy,
    knob: { x: Math.max(-w * 0.32, knobMinX), y: Math.min(h / 2 - 0.45 * u, 1.32 * u) },
    cup: { x: -w * 0.3, y: -h * 0.39 },
    star: { x: w * 0.3, y: Math.min(h * 0.36, h / 2 - 0.5 * u) },
    pencil: { x: w * 0.3, y: -h * 0.39 },
    // no room beside the head: the "who? + work" button does the job
    reach: null as { x: number; y: number } | null,
  }
}

/** The hero toys (cord, draggables) show only on the landing view, after the intro. */
export function heroVisible() {
  return appState.phase === 'ready' && !appState.panelOpen
}

/** The free strip to the left of the open panel, in camera space (origin center, y up). */
export function freeStrip(sizes: Sizes) {
  const width = sizes.width * (1 - PANEL.width)
  return { width, centerX: -sizes.width / 2 + width / 2 }
}

/** Place the mascot below the preview and reserve a gap for its tilt and idle movement. */
export function panelMascotLayout(sizes: Sizes) {
  const strip = freeStrip(sizes)
  const { height } = sizes
  const size = Math.min(strip.width * 0.62, height * 0.24)
  const bottomInset = Math.min(48, height * 0.055, strip.width * 0.18)
  const y = bottomInset + size * 0.62 - height / 2
  const previewBottom = height / 2 - y - size * 0.56 - Math.min(20, height * 0.028)
  return { x: strip.centerX, y, size, previewBottom }
}
