import * as THREE from 'three'
import { watch } from 'vue'
import { Camera } from './Camera'
import { Mouse } from './Mouse'
import { Background } from './objects/Background'
import { Mascot } from './objects/Mascot'
import { PhoneMockup } from './objects/PhoneMockup'
import { PullCord } from './objects/PullCord'
import { Draggables } from './objects/Draggables'
import { ReachHand } from './objects/ReachHand'
import { Interaction } from './Interaction'
import { createPropsAtlas, type PropsAtlas } from './sprites/propsAtlas'
import { PANEL } from './layout'
import { setupDebug } from './debug'
import { appState } from '@/stores/app'

export interface Sizes {
  width: number
  height: number
  pixelRatio: number
}

/**
 * Singleton that owns the renderer, the scene and the RAF loop.
 * Objects receive the Experience and read `sizes` / `mouse` from it, so there is one source of truth.
 */
export class Experience {
  private static instance: Experience | null = null

  static init(canvas: HTMLCanvasElement) {
    if (!Experience.instance) Experience.instance = new Experience(canvas)
    return Experience.instance
  }

  static get() {
    return Experience.instance
  }

  sizes: Sizes
  elapsed = 0
  readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  readonly renderer: THREE.WebGLRenderer
  readonly scene = new THREE.Scene()
  readonly camera: Camera
  readonly mouse: Mouse
  readonly interaction: Interaction

  readonly background: Background
  readonly mascot: Mascot
  readonly phone: PhoneMockup
  readonly props: PropsAtlas
  readonly pullCord: PullCord
  readonly draggables: Draggables
  readonly reachHand: ReachHand
  private readonly disposeDebug: () => void
  private readonly stopPauseWatch: () => void
  private readonly canvas: HTMLCanvasElement
  private rafId = 0
  private last = 0
  private mobilePanelPauseAt = 0

  private constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.sizes = Experience.readSizes()

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    })
    this.renderer.setPixelRatio(this.sizes.pixelRatio)
    this.renderer.setSize(this.sizes.width, this.sizes.height, false)

    this.camera = new Camera(this)
    this.mouse = new Mouse(this)
    this.interaction = new Interaction(this)

    this.background = new Background(this)
    this.scene.add(this.background.mesh)

    this.mascot = new Mascot(this)
    this.scene.add(this.mascot.group)

    this.phone = new PhoneMockup(this)
    this.scene.add(this.phone.group)

    this.props = createPropsAtlas()
    this.draggables = new Draggables(this, this.props)
    this.scene.add(this.draggables.group)
    this.pullCord = new PullCord(this, this.props)
    this.scene.add(this.pullCord.group)
    this.interaction.add(this.pullCord)
    this.reachHand = new ReachHand(this, this.props)
    this.scene.add(this.reachHand.group)
    this.interaction.add(this.reachHand)
    this.interaction.background = this.background.hold
    this.draggables.items.forEach((item) => this.interaction.add(item))
    this.interaction.add(this.mascot) // grab the face and pull it around

    this.disposeDebug = setupDebug(this.mascot.placeholderCanvas)
    this.stopPauseWatch = watch(
      () => [appState.panelOpen, appState.theme] as const,
      ([open], prev) => {
        const themeChanged = prev !== undefined && prev[1] !== appState.theme
        if (open && this.isMobileOccluded()) {
          // let the slide-in (or theme spill) finish before pausing the background WebGL loop
          this.mobilePanelPauseAt = performance.now() + (themeChanged ? 1650 : 500)
          if (themeChanged && !document.hidden) this.start()
        } else {
          this.mobilePanelPauseAt = 0
          if (!document.hidden) this.start()
        }
      },
    )

    window.addEventListener('resize', this.onResize)
    document.addEventListener('visibilitychange', this.onVisibility)
    this.canvas.addEventListener('webglcontextlost', this.onContextLost)
    this.canvas.addEventListener('webglcontextrestored', this.onContextRestored)
    if (import.meta.env.DEV) Object.assign(window, { __experience: this }) // poke at it from devtools
    this.start()
  }

  private static readSizes(): Sizes {
    return {
      width: window.innerWidth,
      height: window.innerHeight,
      pixelRatio: Math.min(window.devicePixelRatio, 2),
    }
  }

  private isMobileOccluded() {
    return this.sizes.width < PANEL.minDesktopWidth
  }

  private onResize = () => {
    this.sizes = Experience.readSizes()
    this.renderer.setPixelRatio(this.sizes.pixelRatio)
    this.renderer.setSize(this.sizes.width, this.sizes.height, false)
    this.camera.resize()
    this.mouse.resize()
    this.background.resize()
    this.mascot.resize()
    this.phone.resize()
    this.pullCord.resize()
    this.draggables.resize()
    this.reachHand.resize()
    if (!appState.panelOpen || !this.isMobileOccluded()) {
      this.mobilePanelPauseAt = 0
      if (!document.hidden) this.start()
    } else if (this.mobilePanelPauseAt === 0) {
      this.mobilePanelPauseAt = performance.now() + 200
    }
  }

  private onVisibility = () => {
    if (document.hidden) this.stop()
    else if (!appState.panelOpen || !this.isMobileOccluded() || this.mobilePanelPauseAt === 0 || performance.now() < this.mobilePanelPauseAt) {
      this.start()
    }
  }

  private onContextLost = (e: Event) => {
    e.preventDefault()
    this.stop()
  }

  private onContextRestored = () => {
    if (!document.hidden) this.start()
  }

  private start() {
    if (this.rafId) return
    this.last = performance.now()
    this.rafId = requestAnimationFrame(this.tick)
  }

  private stop() {
    cancelAnimationFrame(this.rafId)
    this.rafId = 0
  }

  private tick = (now: number) => {
    if (appState.panelOpen && this.isMobileOccluded() && this.mobilePanelPauseAt > 0 && now >= this.mobilePanelPauseAt) {
      this.stop()
      return
    }
    // clamp so a long frame (tab switch, breakpoint) doesn't make things jump, and guard against 0ms deltas
    const delta = Math.min((now - this.last) / 1000, 1 / 20)
    this.last = now
    if (delta <= 0) {
      this.rafId = requestAnimationFrame(this.tick)
      return
    }
    this.elapsed += delta

    this.mouse.update(delta)
    this.background.update(delta)
    this.mascot.update(delta)
    this.phone.update(delta)
    this.draggables.update(delta)
    this.pullCord.update(delta)
    this.reachHand.update(delta)

    this.renderer.render(this.scene, this.camera.instance)
    this.rafId = requestAnimationFrame(this.tick)
  }

  destroy() {
    this.stop()
    window.removeEventListener('resize', this.onResize)
    document.removeEventListener('visibilitychange', this.onVisibility)
    this.canvas.removeEventListener('webglcontextlost', this.onContextLost)
    this.canvas.removeEventListener('webglcontextrestored', this.onContextRestored)
    this.disposeDebug()
    this.stopPauseWatch()
    this.mouse.destroy()
    this.interaction.destroy()
    this.background.dispose()
    this.mascot.dispose()
    this.phone.dispose()
    this.pullCord.dispose()
    this.draggables.dispose()
    this.reachHand.dispose()
    this.props.dispose()
    this.renderer.dispose()
    Experience.instance = null
  }
}
