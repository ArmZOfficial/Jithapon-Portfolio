import type { Experience } from './Experience'
import { watch } from 'vue'
import { appState } from '@/stores/app'

/** Something in the WebGL scene that can be grabbed with the pointer. Coordinates are scene px. */
export interface Grabbable {
  /** a score (lower = closer) when (x, y) hits it, otherwise null */
  hitTest(x: number, y: number): number | null
  grab(x: number, y: number): void
  drag(x: number, y: number): void
  release(cancelled: boolean): void
}

/** DOM under the pointer that should keep its normal behaviour instead of grabbing the scene. */
const BLOCKING = 'a, button, input, textarea, select, aside, [data-no-grab]'

/**
 * The canvas has pointer-events: none (the DOM sits on top), so the scene is hit-tested by hand:
 * pointer events on window → scene coordinates → the closest Grabbable wins.
 */
export class Interaction {
  /** the grabbable under a mouse pointer (for hover effects) */
  hovered: Grabbable | null = null
  active: Grabbable | null = null

  private readonly exp: Experience
  private readonly items: Grabbable[] = []
  private pointerId = -1
  private readonly stopPanelWatch: () => void

  constructor(exp: Experience) {
    this.exp = exp
    window.addEventListener('pointerdown', this.onDown)
    window.addEventListener('pointermove', this.onMove, { passive: true })
    window.addEventListener('pointerup', this.onUp)
    window.addEventListener('pointercancel', this.onUp)
    window.addEventListener('blur', this.cancel)
    // the hero toys and the face go away under the panel: forget what the pointer was over
    this.stopPanelWatch = watch(
      () => appState.panelOpen,
      () => {
        if (this.active) return
        this.hovered = null
        this.setCursor('')
      },
    )
  }

  /** What a press grabs when it hits no item (press-and-hold on the background). No hover cursor. */
  background: Grabbable | null = null

  add(item: Grabbable) {
    this.items.push(item)
  }

  private toScene(e: PointerEvent): [number, number] {
    const { width, height } = this.exp.sizes
    return [e.clientX - width / 2, height / 2 - e.clientY]
  }

  private canGrab(e: PointerEvent) {
    if (appState.phase !== 'ready' || this.exp.renderer.getContext().isContextLost()) return false
    return !(e.target instanceof Element && e.target.closest(BLOCKING))
  }

  private pick(x: number, y: number) {
    let best: Grabbable | null = null
    let bestScore = Infinity
    for (const item of this.items) {
      const score = item.hitTest(x, y)
      if (score !== null && score < bestScore) {
        best = item
        bestScore = score
      }
    }
    return best
  }

  private onDown = (e: PointerEvent) => {
    if (this.active || (e.pointerType === 'mouse' && e.button !== 0) || !this.canGrab(e)) return
    const [x, y] = this.toScene(e)
    const item = this.pick(x, y) ?? this.background
    if (!item) return
    e.preventDefault() // no text selection / no emulated mouse events while dragging
    this.active = item
    this.pointerId = e.pointerId
    appState.grabbing = true
    item.grab(x, y)
    if (item !== this.background) this.setCursor('grabbing')
  }

  private onMove = (e: PointerEvent) => {
    const [x, y] = this.toScene(e)
    if (this.active) {
      // a context menu can swallow the release: let go once the button is up
      if (e.pointerId === this.pointerId && e.pointerType === 'mouse' && !(e.buttons & 1)) this.cancel()
      else if (this.isOwnPointer(e)) this.active.drag(x, y)
      return
    }
    if (e.pointerType !== 'mouse') return
    const hovered = this.canGrab(e) ? this.pick(x, y) : null
    if (hovered !== this.hovered) {
      this.hovered = hovered
      this.setCursor(hovered ? 'grab' : '')
    }
  }

  /** There is only one mouse, so any mouse event counts; touch / pen must be the same finger. */
  private isOwnPointer(e: PointerEvent) {
    return e.pointerType === 'mouse' || e.pointerId === this.pointerId
  }

  private onUp = (e: PointerEvent) => {
    if (!this.active || !this.isOwnPointer(e)) return
    // the last move may have been coalesced away — make sure the release point counts
    if (e.type === 'pointerup') this.active.drag(...this.toScene(e))
    this.finish(e.type === 'pointercancel')
  }

  private cancel = () => this.finish(true)

  private finish(cancelled: boolean) {
    if (!this.active) return
    this.active.release(cancelled)
    this.active = null
    appState.grabbing = false
    this.setCursor(this.hovered ? 'grab' : '')
  }

  private setCursor(cursor: string) {
    document.documentElement.style.cursor = cursor
  }

  destroy() {
    this.stopPanelWatch()
    this.cancel()
    this.setCursor('')
    window.removeEventListener('pointerdown', this.onDown)
    window.removeEventListener('pointermove', this.onMove)
    window.removeEventListener('pointerup', this.onUp)
    window.removeEventListener('pointercancel', this.onUp)
    window.removeEventListener('blur', this.cancel)
  }
}
