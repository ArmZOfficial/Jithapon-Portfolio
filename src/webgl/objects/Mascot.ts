import * as THREE from 'three'
import { gsap } from 'gsap'
import type { Experience } from '../Experience'
import type { Grabbable } from '../Interaction'
import { gridFrames, type SpriteAtlas } from '../sprites/atlas'
import { SpritePart, type SharedSpriteUniforms } from '../sprites/SpritePart'
import {
  ATLAS_COLS,
  ATLAS_ROWS,
  MASCOT_FRAMES,
  drawPlaceholderMascotAtlas,
  type MascotFrame,
} from '../sprites/mascotAtlas'
import {
  LABEL_COLS,
  LABEL_FRAMES,
  LABEL_ROWS,
  drawLabelsAtlas,
  type LabelFrame,
} from '../sprites/labelsAtlas'
import { createSharedUniforms, updateSharedUniforms } from '../sprites/sharedUniforms'
import { freeStrip, heroCompact, heroUnit, isBesidePanel, panelMascotLayout } from '../layout'
import { themeAt } from '../themeSpill'
import { appState, type Mood } from '@/stores/app'
import { profile } from '@/data/profile'
import { damp, dampFactor } from '@/utils/math'
import { markerFontReady } from '@/utils/fonts'

/** Set to '/sprites/mascot.webp' once you drop a custom sheet in public/sprites/. */
const CUSTOM_ATLAS_URL: string | null = null

/** Big floating head reads better than a bust; flip to true to show the tee. */
const SHOW_BODY = false

/** Positions/sizes as a fraction of the head size (head plane = 1). */
const LAYOUT = {
  head: { y: -0.06, tilt: -0.08 },
  body: { y: -0.55, size: 1.12 },
  eye: { x: 0.13, y: -0.105, size: 0.21 },
  /** pupils can slide up under the lid more than down (half-lidded look) */
  pupil: { size: 0.085, y: 0.004, travelX: 0.03, travelUp: 0.012, travelDown: 0.003 },
  brow: { x: 0.135, y: -0.04, size: 0.19 },
  mouth: { y: -0.29, size: 0.3 },
  nose: { x: 0.044, y: -0.18, size: 0.25 },
  /** how far each layer shifts toward the pointer — bigger gap = stronger 3/4 head turn.
   *  The nose sticks out furthest, so it gets a little extra on top of the face. */
  parallax: { head: 0.02, face: 0.085, body: 0.008, nose: 0.02 },
  labels: {
    title: { x: 0, y: 0.66, w: 1.5 },
    pointer: { x: 0.83, y: -0.14, w: 0.9 },
    pointerNight: { x: 0.83, y: -0.14, w: 0.9 },
  },
  /** portrait phones (heroCompact): "that's me" sits under the chin, arrow pointing up-left at it */
  pointerCompact: { x: 0.22, y: -0.66 },
  /** shifts the whole composition so head + labels are centered on screen */
  offsetY: -0.12,
} as const

const MOUTH_BY_MOOD: Record<Mood, MascotFrame> = {
  idle: 'mouthIdle',
  happy: 'mouthHappy',
  surprised: 'mouthSurprised',
  sleepy: 'mouthSleepy',
  grumpy: 'mouthGrumpy',
}

/** Eyebrow lift (head units) and tilt (radians, + = outer end up) per mood. */
const BROW_BY_MOOD: Record<Mood, { lift: number; tilt: number }> = {
  idle: { lift: 0, tilt: 0.02 },
  happy: { lift: 0.012, tilt: 0.08 },
  surprised: { lift: 0.035, tilt: 0.12 },
  sleepy: { lift: -0.01, tilt: -0.06 },
  grumpy: { lift: -0.03, tilt: 0.18 },
}

/** Grabbing the face (see Grabbable below). Offsets in head units. */
const FACE = {
  /** hit area: ellipse around the head, radii in head units */
  hit: { rx: 0.44, ry: 0.5 },
  hoverGrow: 0.08,
  /** how far the head follows the pointer while held, and how far it may go */
  follow: 0.55,
  maxPull: 0.6,
  /** soft ceiling when pulling upward so the hair never overlaps "Hello, my name is …" */
  maxPullUp: 0.11,
  /** shrinks while held, more the further it is pulled */
  shrink: 0.1,
  shrinkPerPull: 0.12,
}

interface Eye {
  side: number
  group: THREE.Group
  open: SpritePart<MascotFrame>
  closed: SpritePart<MascotFrame>
  pupil: SpritePart<MascotFrame>
  lid: SpritePart<MascotFrame>
  brow: SpritePart<MascotFrame>
}

const rand = (min: number, max: number) => min + Math.random() * (max - min)

/**
 * Hand-drawn character built from flat sprite parts.
 * Head and face layers move by different amounts to fake a 3D head turn.
 *
 *   group (position, scale, bob)
 *   ├─ labels (title above, "that's me" pointer on the right)
 *   ├─ body (optional)
 *   └─ headPivot (tilt)
 *      ├─ head
 *      └─ face: eyes (white, closed lid, pupil, upper lid, brow) + mouth
 */
export class Mascot implements Grabbable {
  readonly group = new THREE.Group()
  /** The placeholder sheet — exposed so ?debug can download it as a drawing template. */
  readonly placeholderCanvas: HTMLCanvasElement

  private readonly exp: Experience
  private readonly shared: SharedSpriteUniforms
  private readonly labelTexture: THREE.CanvasTexture
  private readonly parts: SpritePart<string>[] = []
  private readonly body: SpritePart<MascotFrame> | null = null
  private readonly headPivot = new THREE.Group()
  private readonly head: SpritePart<MascotFrame>
  private readonly face = new THREE.Group()
  private readonly eyes: Eye[]
  private readonly mouth: SpritePart<MascotFrame>
  private readonly nose: SpritePart<MascotFrame>
  private readonly labels: SpritePart<LabelFrame>[]

  private readonly look = new THREE.Vector2()
  private readonly lookTarget = new THREE.Vector2()
  private size = 1
  private x = 0
  private y = 0
  private tilt: number = LAYOUT.head.tilt
  private labelOpacity = 1
  private browLift = 0
  private browTilt = 0
  private blinkIn = rand(1.5, 3)
  private blinkLeft = 0
  private disposed = false
  /** intro animation values, driven by GSAP once the loader leaves */
  private readonly intro = { pop: 0, title: 0, pointer: 0 }
  private introTimeline: gsap.core.Timeline | null = null
  /** dark-mode alter ego — flips when the theme tiles reach the head */
  private night = false
  private readonly squash = { v: 1 }
  private squashTween: gsap.core.Tween | null = null
  /** intro: each face part pops in on its own (head, eyes, brows, nose, mouth) */
  private readonly partPop = Array.from({ length: 7 }, () => ({ v: 0 }))
  /** face grab: hover 0..1, drag factor 0..1 + pull offset in head units */
  private readonly hover = { v: 0 }
  private readonly pull = { f: 0, x: 0, y: 0 }
  private hoverTween: gsap.core.Tween | null = null
  private pullTween: gsap.core.Tween | null = null
  private grabbed = false
  private readonly grabAt = new THREE.Vector2()
  private readonly pointer = new THREE.Vector2()
  /** phones: tilt the device to make it look around (no mouse to follow) */
  private readonly tilt2 = new THREE.Vector2()
  private hasTilt = false

  constructor(exp: Experience) {
    this.exp = exp
    this.placeholderCanvas = drawPlaceholderMascotAtlas()

    const texture = new THREE.CanvasTexture(this.placeholderCanvas)
    texture.anisotropy = 4
    const atlas: SpriteAtlas<MascotFrame> = {
      texture,
      frames: gridFrames(MASCOT_FRAMES, ATLAS_COLS, ATLAS_ROWS),
    }

    this.shared = createSharedUniforms(texture, exp.reducedMotion)

    const part = (frame: MascotFrame, size: number, order: number, boil?: number) => {
      const p = new SpritePart(this.shared, atlas, frame, { size, order, boil })
      this.parts.push(p)
      return p
    }

    // ── labels: own texture, same time/colors ──
    this.labelTexture = new THREE.CanvasTexture(drawLabelsAtlas(profile.name, profile.title))
    this.labelTexture.anisotropy = 4
    const labelAtlas: SpriteAtlas<LabelFrame> = {
      texture: this.labelTexture,
      frames: gridFrames(LABEL_FRAMES, LABEL_COLS, LABEL_ROWS),
    }
    const labelShared: SharedSpriteUniforms = { ...this.shared, uMap: { value: this.labelTexture } }
    this.labels = LABEL_FRAMES.map((frame) => {
      const spec = LAYOUT.labels[frame]
      // the title is clean type (barely boils, no crunchy edge); the pointers stay marker-rough
      const title = frame === 'title'
      const p = new SpritePart(labelShared, labelAtlas, frame, {
        size: 1,
        order: 30,
        boil: title ? 0.0015 : 0.004,
        rough: title ? 0 : 0.3,
      })
      p.mesh.scale.set(spec.w, spec.w / 4, 1) // label cells are 4:1
      p.mesh.position.set(spec.x, spec.y, 0)
      this.group.add(p.mesh)
      this.parts.push(p)
      return p
    })

    if (SHOW_BODY) {
      this.body = part('body', LAYOUT.body.size, 65, 0.006)
      this.body.mesh.position.y = LAYOUT.body.y
      this.group.add(this.body.mesh)
    }

    this.headPivot.position.y = LAYOUT.head.y
    this.headPivot.rotation.z = LAYOUT.head.tilt
    this.group.add(this.headPivot)
    // render above labels, props, cord, reach hand, and phone so the head always sits in front
    this.head = part('head', 1, 70, 0.008)
    this.headPivot.add(this.head.mesh, this.face)

    this.eyes = [-1, 1].map((side) => {
      const group = new THREE.Group()
      group.position.set(side * LAYOUT.eye.x, LAYOUT.eye.y, 0)
      const open = part('eyeOpen', LAYOUT.eye.size, 80)
      const closed = part('eyeClosed', LAYOUT.eye.size, 81)
      const pupil = part('pupil', LAYOUT.pupil.size, 82, 0.02)
      const lid = part('lid', LAYOUT.eye.size, 83)
      closed.mesh.visible = false
      group.add(open.mesh, closed.mesh, pupil.mesh, lid.mesh)

      const brow = part('brow', LAYOUT.brow.size, 84, 0.015)
      brow.mesh.position.set(side * LAYOUT.brow.x, LAYOUT.brow.y, 0)

      // sprites are drawn for the left side of the screen; mirror for the right
      if (side === 1) {
        open.mesh.scale.x *= -1
        closed.mesh.scale.x *= -1
        lid.mesh.scale.x *= -1
        brow.mesh.scale.x *= -1
      }

      this.face.add(group, brow.mesh)
      return { side, group, open, closed, pupil, lid, brow }
    })

    this.mouth = part('mouthIdle', LAYOUT.mouth.size, 80)
    this.mouth.mesh.position.y = LAYOUT.mouth.y
    this.face.add(this.mouth.mesh)

    this.nose = part('nose', LAYOUT.nose.size, 79)
    this.face.add(this.nose.mesh)

    this.resize()
    this.tryLoadCustomAtlas()
    if (window.matchMedia('(pointer: coarse)').matches) {
      window.addEventListener('deviceorientation', this.onTilt, { passive: true })
    }

    // labels were drawn with fallback fonts if the marker font wasn't ready yet — redraw
    markerFontReady.then(() => {
      if (this.disposed) return
      this.labelTexture.image = drawLabelsAtlas(profile.name, profile.title)
      this.labelTexture.needsUpdate = true
    })
  }

  /** Pop the head in, then hand-write the labels. Ends the intro phase. */
  private playIntro() {
    if (this.exp.reducedMotion) {
      Object.assign(this.intro, { pop: 1, title: 1, pointer: 1 })
      this.partPop.forEach((p) => (p.v = 1))
      appState.phase = 'ready'
      return
    }
    this.introTimeline = gsap
      .timeline({ onComplete: () => void (appState.phase = 'ready') })
      .to(this.intro, { pop: 1, duration: 0.9, ease: 'back.out(2.2)' })
      // head first, then the features spring onto it one by one
      .to(this.partPop, { v: 1, duration: 1.15, stagger: 0.05, ease: 'elastic.out(1, 0.35)' }, 0.05)
      .to(this.intro, { title: 1, duration: 0.8, ease: 'power2.inOut' }, '-=0.35')
      .to(this.intro, { pointer: 1, duration: 0.6, ease: 'power2.inOut' }, '-=0.2')
  }

  private onTilt = (e: DeviceOrientationEvent) => {
    if (e.gamma === null || e.beta === null) return
    this.hasTilt = true
    // the sensor axes stay with the device, so swap them when the screen is turned sideways
    const angle = window.screen.orientation?.angle
    let { beta, gamma } = e
    // gamma stops at ±90 and flips there with beta: undo that, or the eyes snap when a sideways phone passes upright
    if ((angle === 90 || angle === 270) && Math.abs(beta) > 90) {
      beta = Math.sign(beta) * 180 - beta
      gamma -= (Math.sign(gamma) || 1) * 180
    }
    const [side, forward] = angle === 90 ? [beta, -gamma] : angle === 270 ? [-beta, gamma] : [gamma, beta]
    // phone held at ~45°: left/right tilt → look sideways, forward/back → up/down
    this.tilt2.set(
      THREE.MathUtils.clamp(side / 30, -1, 1),
      THREE.MathUtils.clamp((45 - forward) / 30, -1, 1),
    )
  }

  // ── Grabbable: hover the face → it perks up (:o), grab it → pull it around (x/) ──

  private headCenter() {
    const p = this.headPivot.position
    return { x: this.group.position.x + p.x * this.size, y: this.group.position.y + p.y * this.size }
  }

  hitTest(x: number, y: number) {
    if (appState.phase !== 'ready' || this.isBesidePanel() || this.intro.pop < 0.99) return null
    const c = this.headCenter()
    const dx = (x - c.x) / (FACE.hit.rx * this.size)
    const dy = (y - c.y) / (FACE.hit.ry * this.size)
    const d = Math.hypot(dx, dy)
    // after the toys and the cord: they sit on top, so they win where they overlap the head
    return d < 1 ? 1000 + d : null
  }

  grab(x: number, y: number) {
    this.grabbed = true
    this.grabAt.set(x, y)
    this.pointer.set(x, y)
    this.blinkLeft = 0
    this.pullTween?.kill()
    this.pullTween = gsap.to(this.pull, { f: 1, duration: 0.5, ease: 'power4.out' })
    this.setFace('grab')
  }

  drag(x: number, y: number) {
    this.pointer.set(x, y)
  }

  release() {
    this.grabbed = false
    this.pullTween?.kill()
    this.pullTween = this.exp.reducedMotion
      ? gsap.set(this.pull, { f: 0, x: 0, y: 0 })
      : gsap.to(this.pull, { f: 0, x: 0, y: 0, duration: 1.5, ease: 'elastic.out(1.75, 0.3)' })
    this.blinkIn = rand(0.6, 1.4)
    if (!this.exp.reducedMotion) {
      this.squashTween?.kill()
      this.squashTween = gsap.fromTo(this.squash, { v: 0.86 }, { v: 1, duration: 0.8, ease: 'elastic.out(1, 0.35)' })
    }
    this.setFace(this.exp.interaction.hovered === this ? 'hover' : 'none')
  }

  private setFace(face: typeof appState.face) {
    if (appState.face !== face) appState.face = face
  }

  private updateFace(delta: number) {
    const hovered =
      !this.grabbed && this.exp.interaction.hovered === this && appState.phase === 'ready' && !this.isBesidePanel()
    if (!this.grabbed) this.setFace(hovered ? 'hover' : 'none')
    const hoverTo = hovered ? 1 : 0
    if (!this.hoverTween || (this.hoverTween.vars.v as number) !== hoverTo) {
      this.hoverTween?.kill()
      this.hoverTween = gsap.to(this.hover, { v: hoverTo, duration: 0.5, ease: 'power3.out' })
    }

    if (this.grabbed) {
      // follow the pointer (in head units), on a leash — with a soft ceiling below the title
      const tx = ((this.pointer.x - this.grabAt.x) / this.size) * FACE.follow
      const rawTy = ((this.pointer.y - this.grabAt.y) / this.size) * FACE.follow
      const ty = rawTy > 0 ? FACE.maxPullUp * Math.tanh(rawTy / FACE.maxPullUp) : rawTy
      const len = Math.hypot(tx, ty)
      const k = len > FACE.maxPull ? FACE.maxPull / len : 1
      this.pull.x = damp(this.pull.x, tx * k, 14, delta)
      this.pull.y = damp(this.pull.y, ty * k, 14, delta)
    }
  }

  private tryLoadCustomAtlas() {
    if (!CUSTOM_ATLAS_URL) return
    new THREE.TextureLoader().load(
      CUSTOM_ATLAS_URL,
      (tex) => {
        if (this.disposed) return tex.dispose()
        tex.anisotropy = 4
        const old = this.shared.uMap.value
        this.shared.uMap.value = tex
        old.dispose()
      },
      undefined,
      () => {
        /* no custom sheet yet — keep the placeholder */
      },
    )
  }

  private isBesidePanel() {
    return isBesidePanel(this.exp.sizes)
  }

  /**
   * Where the mascot wants to be:
   *  - hero: centered and big
   *  - panel open: centered in the free strip
   *  - panel open + project selected: below the phone in the same strip
   */
  private layoutTarget() {
    const { sizes } = this.exp
    if (this.isBesidePanel()) {
      if (appState.activeProject) return panelMascotLayout(sizes)

      const strip = freeStrip(sizes)
      const size = Math.min(strip.width * 0.85, sizes.height * 0.45)
      return { x: strip.centerX, y: 0, size }
    }
    // head + title ≈ 1.4 head-units tall, head + pointer label ≈ 2.6 wide
    return { x: 0, y: 0, size: heroUnit(sizes) }
  }

  resize() {
    const t = this.layoutTarget()
    this.x = t.x
    this.y = t.y
    this.size = t.size
  }

  update(delta: number) {
    const { elapsed, reducedMotion } = this.exp
    updateSharedUniforms(this.shared, elapsed, delta, reducedMotion)

    if (appState.phase !== 'loading' && !this.introTimeline && this.intro.pop === 0) this.playIntro()
    this.group.visible = this.intro.pop > 0.001

    // layout (center ↔ beside the panel)
    this.updateFace(delta)
    const target = this.layoutTarget()
    this.x = damp(this.x, target.x, 5, delta)
    this.y = damp(this.y, target.y, 6, delta)
    this.size = damp(this.size, target.size, 5, delta)
    this.group.scale.setScalar(this.size * this.intro.pop)

    // labels only make sense in the hero; fade them out beside the panel
    this.labelOpacity = damp(this.labelOpacity, this.isBesidePanel() ? 0 : 1, 8, delta)
    const reveal = [this.intro.title, this.intro.pointer, this.intro.pointer]
    const shown = [true, !this.night, this.night]
    const compact = heroCompact(this.exp.sizes)
    this.labels.forEach((label, i) => {
      if (i > 0) {
        const spec = compact ? LAYOUT.pointerCompact : LAYOUT.labels.pointer
        label.mesh.position.set(spec.x, spec.y, 0)
      }
      const u = label.mesh.material.uniforms
      u.uOpacity.value = this.labelOpacity
      u.uReveal.value = reveal[i]
      label.mesh.visible = shown[i] && this.labelOpacity > 0.01 && reveal[i] > 0
    })

    // idle bob, stepped like hand-drawn animation on twos
    const stepped = Math.floor(elapsed * 8) / 8
    const bob = reducedMotion ? 0 : Math.sin(stepped * 2.2) * 0.012
    // compact: keep the head centered so the title stays clear of the pull cord above it
    const offsetY = compact ? -0.02 : LAYOUT.offsetY
    this.group.position.set(this.x, this.y + (offsetY * this.labelOpacity + bob) * this.size, 0)

    // look at the pointer, measured from the head: -1..1
    const mouse = this.exp.mouse.current
    const headY = this.group.position.y + LAYOUT.head.y * this.size
    if (this.hasTilt && !this.grabbed) this.lookTarget.copy(this.tilt2).clampLength(0, 1)
    else
      this.lookTarget
        .set(mouse.x - this.group.position.x, mouse.y - headY)
        .divideScalar(this.size * 1.2)
        .clampLength(0, 1)
    this.look.lerp(this.lookTarget, dampFactor(6, delta))

    const { parallax } = LAYOUT
    this.body?.mesh.position.set(this.look.x * parallax.body, LAYOUT.body.y, 0)
    this.head.mesh.position.set(this.look.x * parallax.head, this.look.y * parallax.head, 0)
    this.face.position.set(this.look.x * parallax.face, this.look.y * parallax.face, 0)
    this.nose.mesh.position.set(
      LAYOUT.nose.x + this.look.x * parallax.nose,
      LAYOUT.nose.y + this.look.y * parallax.nose * 0.5,
      0,
    )
    this.tilt = damp(this.tilt, LAYOUT.head.tilt - this.look.x * 0.1, 6, delta)
    // spins in during the intro pop; leans away from where it's being pulled
    this.headPivot.rotation.z = this.tilt + (1 - this.intro.pop) * -0.9 - this.pull.x * 0.45

    // pulled around: follows the hand, shrinks and trembles (on twos, like the boil)
    const pullLen = Math.hypot(this.pull.x, this.pull.y)
    const shake = reducedMotion ? 0 : this.pull.f * (0.006 + pullLen * 0.02)
    this.headPivot.position.set(
      this.pull.x + Math.cos(stepped * 47) * shake,
      LAYOUT.head.y + this.pull.y + Math.sin(stepped * 53 + 0.1) * shake,
      0,
    )
    const faceScale =
      (1 + this.hover.v * FACE.hoverGrow) * (1 - this.pull.f * (FACE.shrink + FACE.shrinkPerPull * pullLen))
    // stretched toward the pull
    const stretchX = 1 + Math.abs(this.pull.x) * 0.35
    const stretchY = 1 + Math.abs(this.pull.y) * 0.35

    // alter ego: switch when the theme tiles reach the head, with a squash-and-pop
    const night = themeAt(this.group.position.x, headY) === 'dark'
    if (night !== this.night) {
      this.night = night
      this.squashTween?.kill()
      this.squashTween = reducedMotion
        ? null
        : gsap.fromTo(this.squash, { v: 0.78 }, { v: 1, duration: 0.7, ease: 'elastic.out(1, 0.35)' })
    }
    this.headPivot.scale.set((2 - this.squash.v) * faceScale * stretchX, this.squash.v * faceScale * stretchY, 1)
    this.applyPartPop()

    this.updateEyes(delta)
    const mood = this.mood()
    const nightMouth = this.night && (mood === 'idle' || mood === 'happy')
    this.mouth.setFrame(nightMouth ? 'mouthNight' : MOUTH_BY_MOOD[mood])
  }

  /** Intro pop of each face part (order matches partPop: head, eyes, brows, nose, mouth). */
  private applyPartPop() {
    const [head, eyeL, eyeR, browL, browR, nose, mouth] = this.partPop.map((p) => p.v)
    this.head.mesh.scale.setScalar(head)
    this.eyes[0].group.scale.setScalar(eyeL)
    this.eyes[1].group.scale.setScalar(eyeR)
    this.eyes[0].brow.mesh.scale.set(LAYOUT.brow.size * browL, LAYOUT.brow.size * browL, 1)
    this.eyes[1].brow.mesh.scale.set(-LAYOUT.brow.size * browR, LAYOUT.brow.size * browR, 1)
    this.nose.mesh.scale.setScalar(LAYOUT.nose.size * nose)
    this.mouth.mesh.scale.setScalar(LAYOUT.mouth.size * mouth)
    for (const eye of this.eyes) eye.group.visible = eye.group.scale.x > 0.001
  }

  /** Store mood, except that an idle mascot grins while you look at a project. */
  private mood(): Mood {
    if (appState.mood === 'idle' && appState.hoveredProject && this.isBesidePanel()) return 'happy'
    return appState.mood
  }

  private updateEyes(delta: number) {
    this.blinkIn -= delta
    this.blinkLeft -= delta
    if (this.blinkIn <= 0) {
      this.blinkLeft = 0.13
      // sometimes a quick double blink
      this.blinkIn = Math.random() < 0.2 ? 0.28 : rand(2, 5)
    }

    const mood = this.mood()
    const squeezed = mood === 'grumpy'
    const closed = (this.blinkLeft > 0 && !this.grabbed) || mood === 'sleepy' || squeezed
    const surprised = mood === 'surprised'
    const brow = BROW_BY_MOOD[mood]
    this.browLift = damp(this.browLift, brow.lift, 14, delta)
    this.browTilt = damp(this.browTilt, brow.tilt, 14, delta)

    for (const eye of this.eyes) {
      eye.open.setFrame(this.night ? 'eyeNight' : 'eyeOpen')
      eye.open.mesh.visible = !closed
      eye.pupil.mesh.visible = !closed && !this.night
      eye.lid.mesh.visible = !closed && !this.night
      eye.closed.mesh.visible = closed
      eye.closed.setFrame(squeezed ? 'eyeSqueeze' : 'eyeClosed')

      // surprised → eyes open wider (taller, lid lifts), pupils shrink
      const openY = surprised ? 1.35 : 1
      eye.open.mesh.scale.y = LAYOUT.eye.size * openY
      eye.lid.mesh.scale.y = LAYOUT.eye.size * openY
      eye.pupil.mesh.scale.setScalar(LAYOUT.pupil.size * (surprised ? 0.8 : 1))

      const { pupil } = LAYOUT
      const travelY = this.look.y > 0 ? pupil.travelUp : pupil.travelDown
      eye.pupil.mesh.position.set(this.look.x * pupil.travelX, pupil.y + this.look.y * travelY, 0)

      eye.brow.mesh.position.y = LAYOUT.brow.y + this.browLift
      eye.brow.mesh.rotation.z = eye.side * this.browTilt
    }
  }

  dispose() {
    this.disposed = true
    window.removeEventListener('deviceorientation', this.onTilt)
    this.introTimeline?.kill()
    this.squashTween?.kill()
    this.hoverTween?.kill()
    this.pullTween?.kill()
    this.setFace('none')
    this.parts.forEach((p) => p.dispose())
    this.shared.uMap.value.dispose()
    this.labelTexture.dispose()
  }
}
