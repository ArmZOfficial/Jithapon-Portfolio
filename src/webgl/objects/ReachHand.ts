import * as THREE from 'three'
import { gsap } from 'gsap'
import type { Experience } from '../Experience'
import type { Grabbable } from '../Interaction'
import type { SpriteAtlas } from '../sprites/atlas'
import { SpritePart, type SharedSpriteUniforms } from '../sprites/SpritePart'
import { REACH_FINGER, type PropFrame } from '../sprites/propsAtlas'
import { createSharedUniforms, updateSharedUniforms } from '../sprites/sharedUniforms'
import { heroLayout, heroVisible } from '../layout'
import { appState } from '@/stores/app'
import { damp } from '@/utils/math'

/** Fractions of the hero unit (mascot head size) unless noted. */
const LAYOUT = {
  /** palm sprite size */
  palm: 0.42,
  /** finger length at rest, as a fraction of the palm sprite (matches the sprite cells) */
  finger: (REACH_FINGER.root - REACH_FINGER.tip) / 256,
  /** where the finger root sits on the palm sprite (x, fraction of palm size from its center) */
  fingerRoot: (REACH_FINGER.root - 128) / 256,
  /** palm center, measured in from the right edge of the screen (palm sizes) */
  inset: 0.42,
  /** "WORK? PULL ME", palm sizes */
  label: 0.9,
  /** a pull this long (unit) = full stretch */
  fullPull: 0.9,
  /** release past this much of a full stretch opens the panel */
  threshold: 0.33,
  /** finger length at full stretch, × rest length */
  maxStretch: 4,
}

const TAP = { ms: 280, px: 8 }

/**
 * A hand reaching in from the right edge, finger pointing at the empty middle, "WORK? PULL ME".
 * Grab the finger (or the fist) and pull it left: the finger stretches like taffy. Let go past a
 * third of the way (or just tap it) and the side panel slides in after it; otherwise it snaps back.
 * Only on screens wide enough for the hero toys to sit beside the title; the "who? + work"
 * button stays for everyone else (and for keyboards).
 */
export class ReachHand implements Grabbable {
  readonly group = new THREE.Group()

  private readonly exp: Experience
  private readonly shared: SharedSpriteUniforms
  private readonly palm: SpritePart<PropFrame>
  private readonly finger: SpritePart<PropFrame>
  private readonly label: SpritePart<PropFrame>

  private unit = 1
  private enabled = false
  private readonly rest = new THREE.Vector2()
  /** 0 hidden (off the right edge) … 1 in place */
  private show = 0
  /** 0…1 how far it is pulled; tweened back on release */
  private readonly pull = { v: 0 }
  private readonly hover = { v: 0 }
  private pullTween: gsap.core.Tween | null = null
  private hoverTween: gsap.core.Tween | null = null
  private dragging = false
  private downX = 0
  private downY = 0
  private downTime = 0
  private moved = false
  private labelOpacity = 0

  constructor(exp: Experience, atlas: SpriteAtlas<PropFrame>) {
    this.exp = exp
    this.shared = createSharedUniforms(atlas.texture, exp.reducedMotion)
    const part = (frame: PropFrame, order: number, boil = 0.008) => {
      const p = new SpritePart(this.shared, atlas, frame, { size: 1, order, boil })
      this.group.add(p.mesh)
      return p
    }
    // finger under the fist, so its root tucks in
    this.finger = part('reachFinger', 60, 0.006)
    this.palm = part('reachPalm', 61)
    this.label = part('workLabel', 59, 0.006)
    this.resize()
  }

  resize() {
    const layout = heroLayout(this.exp.sizes)
    this.unit = layout.unit
    this.enabled = layout.reach !== null
    if (layout.reach) this.rest.set(layout.reach.x, layout.reach.y)
  }

  private palmSize() {
    return this.unit * LAYOUT.palm
  }

  /**
   * Palm center in scene px, including the slide-in. The hand stays anchored at the screen edge
   * while pulled (only the finger stretches): the sleeve in the sprite ends just past the edge, so
   * moving the hand left would show the arm come loose.
   */
  private palmX() {
    const size = this.palmSize()
    return this.rest.x - size * LAYOUT.inset + (1 - this.show) * size * 1.4
  }

  // ── Grabbable ──
  hitTest(x: number, y: number) {
    if (!this.enabled || this.show < 0.9) return null
    const size = this.palmSize()
    const px = this.palmX()
    const dy = Math.abs(y - this.rest.y)
    // finger: from its tip to the fist, a forgiving band around it
    const tip = px + size * LAYOUT.fingerRoot - this.fingerLength()
    if (x > tip - 12 && x < px && dy < size * 0.2) return Math.hypot(x - (tip + px) / 2, y - this.rest.y) * 0.5
    // fist
    const d = Math.hypot(x - px, y - this.rest.y)
    return d < size * 0.42 ? d : null
  }

  grab(x: number, y: number) {
    this.dragging = true
    this.moved = false
    this.downX = x
    this.downY = y
    this.downTime = performance.now()
    this.pullTween?.kill()
  }

  drag(x: number, y: number) {
    if (Math.hypot(x - this.downX, y - this.downY) > TAP.px) this.moved = true
    this.pull.v = THREE.MathUtils.clamp((this.downX - x) / (this.unit * LAYOUT.fullPull), 0, 1)
  }

  release(cancelled: boolean) {
    this.dragging = false
    const tap = !cancelled && !this.moved && performance.now() - this.downTime < TAP.ms
    if (!cancelled && (tap || this.pull.v >= LAYOUT.threshold)) {
      // snap: the finger shoots out, the panel follows it in
      this.pullTween = gsap.to(this.pull, { v: 1, duration: 0.25, ease: 'expo.out' })
      appState.panelOpen = true
      return
    }
    this.pullTween = this.exp.reducedMotion
      ? gsap.set(this.pull, { v: 0 })
      : gsap.to(this.pull, { v: 0, duration: 0.6, ease: 'elastic.out(0.9, 0.3)' })
  }

  private fingerLength() {
    const stretch = 1 + this.pull.v * (LAYOUT.maxStretch - 1)
    return this.palmSize() * LAYOUT.finger * stretch
  }

  update(delta: number) {
    const { elapsed, reducedMotion } = this.exp
    updateSharedUniforms(this.shared, elapsed, delta, reducedMotion)

    const visible = this.enabled && heroVisible()
    this.show = damp(this.show, visible ? 1 : 0, visible ? 5 : 7, delta)
    this.group.visible = this.show > 0.01
    if (!this.group.visible) {
      // back to rest while hidden, ready for the next time the hero shows
      if (!this.dragging && this.pull.v !== 0 && !this.pullTween?.isActive()) this.pull.v = 0
      return
    }

    const hovered = visible && (this.exp.interaction.hovered === this || this.dragging)
    const hoverTo = hovered ? 1 : 0
    if (!this.hoverTween || (this.hoverTween.vars.v as number) !== hoverTo) {
      this.hoverTween?.kill()
      this.hoverTween = gsap.to(this.hover, { v: hoverTo, duration: hovered ? 0.4 : 0.3, ease: hovered ? 'expo.out' : 'power3.out' })
    }

    const size = this.palmSize()
    const grow = 1 + this.hover.v * 0.1
    const px = this.palmX()
    // idle: the finger pokes at the air on twos, faster when hovered
    const stepped = Math.floor(elapsed * 8) / 8
    const poke =
      reducedMotion || this.dragging ? 0 : Math.max(0, Math.sin(stepped * (hovered ? 9 : 3))) * size * (hovered ? 0.06 : 0.04)
    const y = this.rest.y

    this.palm.mesh.position.set(px, y, 0)
    this.palm.mesh.scale.setScalar(size * grow)

    // the finger plane's right edge is its root; stretch leftward from there
    const length = this.fingerLength() * grow + poke
    const rootX = px + size * LAYOUT.fingerRoot * grow
    // same height as the palm so the finger band lines up with the opening in the fist
    this.finger.mesh.position.set(rootX - length / 2, y, 0)
    this.finger.mesh.scale.set(length, size * grow, 1)

    // "WORK? PULL ME" just past the fingertip; gone while pulling (the finger runs over it)
    const labelSize = size * LAYOUT.label
    this.labelOpacity = damp(this.labelOpacity, this.dragging || this.pull.v > 0.05 ? 0 : this.show, 10, delta)
    const lu = this.label.mesh.material.uniforms
    lu.uOpacity.value = this.labelOpacity
    lu.uReveal.value = this.labelOpacity
    this.label.mesh.visible = this.labelOpacity > 0.01
    const tipX = rootX - this.fingerLength() * grow
    this.label.mesh.position.set(tipX - labelSize * 0.52, y + size * 0.04, 0)
    this.label.mesh.scale.setScalar(labelSize)
  }

  dispose() {
    this.pullTween?.kill()
    this.hoverTween?.kill()
    this.palm.dispose()
    this.finger.dispose()
    this.label.dispose()
  }
}
