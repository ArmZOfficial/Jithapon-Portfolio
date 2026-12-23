import * as THREE from 'three'
import { gsap } from 'gsap'
import type { Experience } from '../Experience'
import { SpritePart, type SharedSpriteUniforms } from '../sprites/SpritePart'
import type { SpriteAtlas } from '../sprites/atlas'
import { createSharedUniforms, updateSharedUniforms } from '../sprites/sharedUniforms'
import { PHONE_CANVAS, PHONE_SCREEN, drawPhoneFrame } from '../sprites/phoneFrame'
import { drawScreenPlaceholder } from '../sprites/screenPlaceholder'
import { freeStrip, isBesidePanel, panelMascotLayout } from '../layout'
import { appState } from '@/stores/app'
import { projects, projectScreen, type Project } from '@/data/projects'
import { damp, lerp } from '@/utils/math'
import vertexShader from '../shaders/sprite.vert'
import fragmentShader from '../shaders/screen.frag'

/** Screen hole size/offset in phone-width units (phone plane = 1 × 2). */
const SCREEN = {
  w: PHONE_SCREEN.w / PHONE_CANVAS.w,
  h: PHONE_SCREEN.h / PHONE_CANVAS.w,
  x: (PHONE_SCREEN.x + PHONE_SCREEN.w / 2) / PHONE_CANVAS.w - 0.5,
  y: -((PHONE_SCREEN.y + PHONE_SCREEN.h / 2) / PHONE_CANVAS.w - 1),
}
const PORTRAIT_SCREEN_ASPECT = SCREEN.w / SCREEN.h
const LANDSCAPE_HEIGHT_SCALE = 1 / PORTRAIT_SCREEN_ASPECT / (16 / 9)

const VIDEO_RE = /\.(mp4|webm|mov)$/i
const IMAGE_RE = /\.(webp|png|jpe?g|avif|gif)$/i

/** What's on the phone's screen for one project. Mutated in place if media fails to load. */
interface ScreenSource {
  texture: THREE.Texture
  aspect: number
  video?: HTMLVideoElement
}

type FrameName = 'phone'

/**
 * Hand-drawn phone that pops up in the strip beside the open panel and plays
 * the selected project's video (or image / placeholder) on its screen.
 * Swaps are animated: drop out → swap content + orientation → pop back in.
 */
export class PhoneMockup {
  readonly group = new THREE.Group() // position + scale
  private readonly body = new THREE.Group() // orientation + entrance spin
  private readonly exp: Experience
  private readonly shared: SharedSpriteUniforms
  private readonly frame: SpritePart<FrameName>
  private readonly screen: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>
  private readonly sources = new Map<string, ScreenSource>()
  private readonly anim = { show: 0 }

  private targetSlug: string | null = null
  private current: ScreenSource | null = null
  private landscape = false
  private timeline: gsap.core.Timeline | null = null
  private width = 1
  private x = 0
  private y = 0
  private disposed = false

  constructor(exp: Experience) {
    this.exp = exp

    const frameTexture = new THREE.CanvasTexture(drawPhoneFrame())
    frameTexture.anisotropy = 4
    const atlas: SpriteAtlas<FrameName> = {
      texture: frameTexture,
      frames: { phone: { x: 0, y: 0, w: 1, h: 1 } },
    }
    this.shared = createSharedUniforms(frameTexture, exp.reducedMotion)
    this.frame = new SpritePart(this.shared, atlas, 'phone', { size: 1, order: 41, boil: 0.004, rough: 0.35 })
    this.frame.mesh.scale.set(1, 2, 1)

    this.screen = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uMap: { value: frameTexture },
          uScreenAspect: { value: PORTRAIT_SCREEN_ASPECT },
          uMapAspect: { value: 1 },
          uRotate: { value: 0 },
          uContain: { value: 0 },
          uOpacity: { value: 1 },
        },
      }),
    )
    this.screen.scale.set(SCREEN.w, SCREEN.h, 1)
    this.screen.position.set(SCREEN.x, SCREEN.y, 0)
    this.screen.renderOrder = 40

    this.body.add(this.screen, this.frame.mesh)
    this.group.add(this.body)
    this.group.visible = false
    this.resize()
  }

  // ── media ──────────────────────────────────────────────────────────────

  private placeholder(project: Project, index: number): ScreenSource {
    const canvas = drawScreenPlaceholder(project, index)
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 4
    return { texture, aspect: canvas.width / canvas.height }
  }

  /** Swap a source to its placeholder in place (keeps references valid). */
  private fallback(source: ScreenSource, project: Project, index: number) {
    const ph = this.placeholder(project, index)
    source.video?.pause()
    source.video = undefined
    source.texture.dispose()
    source.texture = ph.texture
    source.aspect = ph.aspect
  }

  /** Lazily create the screen content the first time a project is shown. */
  private source(project: Project): ScreenSource {
    const cached = this.sources.get(project.slug)
    if (cached) return cached

    const index = projects.indexOf(project)
    const media = projectScreen(project)
    const fallbackAspect = project.orientation === 'portrait' ? 9 / 19.5 : 19.5 / 9
    let source: ScreenSource

    if (media && VIDEO_RE.test(media)) {
      const video = document.createElement('video')
      video.src = media
      video.muted = true
      video.loop = true
      video.playsInline = true
      video.preload = 'auto'
      video.crossOrigin = 'anonymous'
      const texture = new THREE.VideoTexture(video)
      texture.colorSpace = THREE.SRGBColorSpace
      source = { texture, aspect: fallbackAspect, video }
      video.addEventListener('loadedmetadata', () => {
        if (this.disposed) return
        if (video.videoWidth) source.aspect = video.videoWidth / video.videoHeight
      })
      video.addEventListener('error', () => {
        if (!this.disposed) this.fallback(source, project, index)
      })
    } else if (media && IMAGE_RE.test(media)) {
      const texture = new THREE.TextureLoader().load(
        media,
        (tex) => {
          if (this.disposed) {
            tex.dispose()
            return
          }
          const img = tex.image as { width: number; height: number }
          source.aspect = img.width / img.height
        },
        undefined,
        () => {
          if (!this.disposed) this.fallback(source, project, index)
        },
      )
      texture.colorSpace = THREE.SRGBColorSpace
      texture.anisotropy = 4
      source = { texture, aspect: fallbackAspect }
    } else {
      source = this.placeholder(project, index)
    }

    this.sources.set(project.slug, source)
    return source
  }

  // ── transitions ────────────────────────────────────────────────────────

  private goTo(slug: string | null) {
    this.targetSlug = slug
    appState.phonePreview = null
    this.timeline?.kill()

    if (this.exp.reducedMotion) {
      this.anim.show = slug ? 1 : 0
      if (slug) {
        this.swap(slug)
        this.resize()
        this.publishPreview()
      } else this.current?.video?.pause()
      return
    }

    const tl = gsap.timeline()

    // drop the current phone out first (if it's visible)
    if (this.anim.show > 0.01) tl.to(this.anim, { show: 0, duration: 0.22, ease: 'power2.in' })

    if (slug) {
      tl.call(() => this.swap(slug))
      tl.to(this.anim, { show: 1, duration: 0.65, ease: 'back.out(1.7)' })
      tl.call(() => {
        this.resize()
        this.publishPreview()
      })
    } else {
      tl.call(() => this.current?.video?.pause())
    }
    this.timeline = tl
  }

  private swap(slug: string) {
    const project = projects.find((p) => p.slug === slug)
    if (!project) return
    this.current?.video?.pause()

    this.current = this.source(project)
    this.landscape = project.orientation === 'landscape'
    this.body.scale.x = this.landscape ? LANDSCAPE_HEIGHT_SCALE : 1
    this.screen.material.uniforms.uRotate.value = this.landscape ? 1 : 0
    this.updateScreen()

    const video = this.current.video
    if (video) {
      video.currentTime = 0
      video.play().catch(() => {
        /* autoplay blocked or media missing — the error handler swaps in the placeholder */
      })
    }
  }

  // ── frame loop ─────────────────────────────────────────────────────────

  private updateScreen() {
    const source = this.current
    if (!source) return
    const u = this.screen.material.uniforms
    u.uMap.value = source.texture
    u.uMapAspect.value = source.aspect
    u.uContain.value = source.video ? 0 : 1

    // Still images can shorten the portrait frame once their dimensions are known.
    const portraitAspect = source.video
      ? PORTRAIT_SCREEN_ASPECT
      : THREE.MathUtils.clamp(source.aspect, PORTRAIT_SCREEN_ASPECT, 1)
    const heightScale = this.landscape ? 1 : PORTRAIT_SCREEN_ASPECT / portraitAspect
    u.uScreenAspect.value = this.landscape ? 16 / 9 : portraitAspect
    if (heightScale === this.body.scale.y) return

    this.body.scale.y = heightScale
    this.resize()
  }

  private layoutTarget() {
    const { sizes } = this.exp
    const strip = freeStrip(sizes)
    // Keep the preview between the close sign and the mascot on short windows.
    const top = Math.min(220, sizes.height * 0.34)
    const bottom = panelMascotLayout(sizes).previewBottom
    const heightPerWidth = this.landscape ? LANDSCAPE_HEIGHT_SCALE : 2 * this.body.scale.y
    const portraitWidth = Math.min(0.76, 0.57 / Math.sqrt(this.body.scale.y))
    const preferredWidth = this.landscape
      ? Math.min(strip.width * 0.4, sizes.height * 0.25)
      : Math.min(strip.width * portraitWidth, sizes.height * 0.3)
    const width = Math.min(preferredWidth, (bottom - top) / heightPerWidth)
    const height = width * heightPerWidth
    const center = Math.min(bottom - height / 2, Math.max(top + height / 2, sizes.height * 0.43))
    return { x: strip.centerX, y: sizes.height / 2 - center, width, height }
  }

  /** Match the HTML button to the settled phone plane in viewport coordinates. */
  private publishPreview() {
    const project = projects.find(({ slug }) => slug === this.targetSlug)
    const { sizes } = this.exp
    if (!project?.images.length || !isBesidePanel(sizes)) return

    const target = this.layoutTarget()
    const width = target.width * (this.landscape ? 2 : 1)
    appState.phonePreview = {
      slug: project.slug,
      left: sizes.width / 2 + target.x - width / 2,
      top: sizes.height / 2 - target.y - target.height / 2,
      width,
      height: target.height,
    }
  }

  resize() {
    const t = this.layoutTarget()
    this.x = t.x
    this.y = t.y
    this.width = t.width
    if (appState.phonePreview) {
      appState.phonePreview = null
      this.publishPreview()
    }
  }

  update(delta: number) {
    updateSharedUniforms(this.shared, this.exp.elapsed, delta, this.exp.reducedMotion)

    const wanted = isBesidePanel(this.exp.sizes) ? appState.activeProject : null
    if (wanted !== this.targetSlug) this.goTo(wanted)

    const show = this.anim.show
    this.group.visible = show > 0.001
    if (!this.group.visible) return

    this.updateScreen()

    const t = this.layoutTarget()
    this.x = damp(this.x, t.x, 8, delta)
    this.y = damp(this.y, t.y, 8, delta)
    this.width = damp(this.width, t.width, 8, delta)

    // enters from below the screen with a little spin
    const below = -this.exp.sizes.height / 2 - this.width * 1.4
    this.group.position.set(this.x, lerp(below, this.y, show), 0)
    this.group.scale.setScalar(this.width * (0.7 + 0.3 * show))
    this.body.rotation.z = (this.landscape ? -Math.PI / 2 : 0) + (1 - show) * 0.5
  }

  dispose() {
    this.disposed = true
    this.timeline?.kill()
    appState.phonePreview = null
    for (const s of this.sources.values()) {
      if (s.video) {
        s.video.pause()
        s.video.removeAttribute('src')
        s.video.load()
      }
      s.texture.dispose()
    }
    this.frame.dispose()
    this.shared.uMap.value.dispose()
    this.screen.geometry.dispose()
    this.screen.material.dispose()
  }
}
