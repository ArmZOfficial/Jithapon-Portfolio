import * as THREE from 'three'
import type { Experience } from '../Experience'
import type { Grabbable } from '../Interaction'
import type { SpriteAtlas } from '../sprites/atlas'
import { SpritePart, type SharedSpriteUniforms } from '../sprites/SpritePart'
import type { PropFrame } from '../sprites/propsAtlas'
import { createSharedUniforms, updateSharedUniforms } from '../sprites/sharedUniforms'
import { heroLayout, heroVisible } from '../layout'
import { toggleThemeAt } from '@/stores/app'
import { damp } from '@/utils/math'

/** Fractions of the hero unit (mascot head size) unless noted. */
const LAYOUT = {
  // (cord position comes from heroLayout() in layout.ts)
  knob: 0.2,
  cordWidth: 0.22,
  hand: 0.5,
  label: 0.34,
  /** pull this far (unit) to flip the lights */
  threshold: 0.3,
  maxPull: 0.75,
  swing: 0.45,
}

const SPRING = { k: 220, damping: 10 }
const TAP = { ms: 280, px: 8 }

/**
 * A pull-cord hanging from the top of the hero, a hand pointing at it, and "PULL?".
 * Drag the knob down past the threshold (or tap it) to switch the theme.
 * Then it springs back and swings, and hides up top while the panel is open.
 */
export class PullCord implements Grabbable {
  readonly group = new THREE.Group()

  private readonly exp: Experience
  private readonly shared: SharedSpriteUniforms
  private readonly parts: SpritePart<PropFrame>[]
  private readonly hand: SpritePart<PropFrame>
  /** joins the hand's sleeve to the left screen edge when the knob sits far from it */
  private readonly sleeve: SpritePart<PropFrame>
  private readonly knob: SpritePart<PropFrame>
  private readonly cord: SpritePart<PropFrame>
  private readonly label: SpritePart<PropFrame>

  private readonly anchor = new THREE.Vector2()
  private readonly rest = new THREE.Vector2()
  private readonly pos = new THREE.Vector2()
  private readonly vel = new THREE.Vector2()
  private readonly target = new THREE.Vector2()
  private readonly grabOffset = new THREE.Vector2()
  private readonly downAt = new THREE.Vector2()
  private readonly tmp = new THREE.Vector2()
  private unit = 1
  private show = 0
  private dragging = false
  private downTime = 0
  private moved = false
  private armed = false
  private knobScale = 1
  private handPull = 0

  constructor(exp: Experience, atlas: SpriteAtlas<PropFrame>) {
    this.exp = exp
    this.shared = createSharedUniforms(atlas.texture, exp.reducedMotion)
    const part = (frame: PropFrame, order: number, boil = 0.01) => {
      const p = new SpritePart(this.shared, atlas, frame, { size: 1, order, boil })
      this.group.add(p.mesh)
      return p
    }
    this.cord = part('cord', 55, 0.004)
    this.knob = part('knob', 56)
    this.label = part('pullLabel', 54, 0.006)
    this.sleeve = part('sleeve', 56.5, 0.004)
    this.hand = part('hand', 57, 0.008)
    this.parts = [this.cord, this.knob, this.label, this.sleeve, this.hand]

    this.resize()
    this.pos.set(this.rest.x, this.exp.sizes.height / 2 + 200) // starts pulled up, out of view
  }

  resize() {
    const { height } = this.exp.sizes
    const layout = heroLayout(this.exp.sizes)
    this.unit = layout.unit
    this.anchor.set(layout.knob.x, height / 2 + 20)
    this.rest.set(layout.knob.x, layout.knob.y)
  }

  // ── Grabbable ──
  hitTest(x: number, y: number) {
    if (this.show < 0.9) return null
    const d = this.tmp.set(x, y).distanceTo(this.pos)
    return d < this.unit * LAYOUT.knob * 0.55 + 10 ? d : null
  }

  grab(x: number, y: number) {
    this.dragging = true
    this.moved = false
    this.armed = false
    this.downTime = performance.now()
    this.downAt.set(x, y)
    this.grabOffset.set(x, y).sub(this.pos)
    this.target.copy(this.pos)
  }

  drag(x: number, y: number) {
    if (this.tmp.set(x, y).distanceTo(this.downAt) > TAP.px) this.moved = true
    const u = this.unit
    this.target.set(
      THREE.MathUtils.clamp(x - this.grabOffset.x, this.rest.x - u * LAYOUT.swing, this.rest.x + u * LAYOUT.swing),
      THREE.MathUtils.clamp(y - this.grabOffset.y, this.rest.y - u * LAYOUT.maxPull, this.rest.y + u * 0.05),
    )
    // judged on where the pointer is, not where the (smoothed) knob has got to yet
    this.armed = this.rest.y - this.target.y > u * LAYOUT.threshold
  }

  release(cancelled: boolean) {
    this.dragging = false
    const tap = !cancelled && !this.moved && performance.now() - this.downTime < TAP.ms
    if (tap) this.vel.y -= this.unit * 6 // a little tug so the tap is visible
    if (!cancelled && (tap || this.armed)) {
      const { width, height } = this.exp.sizes
      toggleThemeAt({ x: this.target.x + width / 2, y: height / 2 - this.target.y })
    }
    this.armed = false
  }

  update(delta: number) {
    const { elapsed, reducedMotion } = this.exp
    updateSharedUniforms(this.shared, elapsed, delta, reducedMotion)

    const visible = heroVisible()
    this.show = damp(this.show, visible ? 1 : 0, 5, delta)
    this.group.visible = this.show > 0.01 || this.pos.y < this.exp.sizes.height / 2 + 100

    // where the knob wants to be: hanging, or pulled up out of view when hidden
    const restY = visible ? this.rest.y : this.exp.sizes.height / 2 + this.unit
    const u = this.unit

    if (this.dragging) {
      const prevX = this.pos.x
      const prevY = this.pos.y
      this.pos.x = damp(this.pos.x, this.target.x, 25, delta)
      this.pos.y = damp(this.pos.y, this.target.y, 25, delta)
      this.vel.set((this.pos.x - prevX) / delta, (this.pos.y - prevY) / delta)
    } else {
      // underdamped spring → it swings back past the rest point a couple of times
      const ax = -SPRING.k * (this.pos.x - this.rest.x) - SPRING.damping * this.vel.x
      const ay = -SPRING.k * (this.pos.y - restY) - SPRING.damping * this.vel.y
      this.vel.x += ax * delta
      this.vel.y += ay * delta
      this.pos.x += this.vel.x * delta
      this.pos.y += this.vel.y * delta
    }

    // knob (+ a little pop while armed)
    const knobSize = u * LAYOUT.knob
    this.knobScale = damp(this.knobScale, this.armed ? 1.18 : 1, 14, delta)
    const angle = Math.atan2(-(this.anchor.x - this.pos.x), this.anchor.y - this.pos.y)
    this.knob.mesh.position.set(this.pos.x, this.pos.y, 0)
    this.knob.mesh.rotation.z = angle
    this.knob.mesh.scale.setScalar(knobSize * this.knobScale)

    // cord: from the top anchor to the ring at the top of the knob (≈ 0.38 knob up)
    const ringX = this.pos.x - Math.sin(angle) * knobSize * 0.38
    const ringY = this.pos.y + Math.cos(angle) * knobSize * 0.38
    const length = Math.hypot(this.anchor.x - ringX, this.anchor.y - ringY)
    this.cord.mesh.position.set((this.anchor.x + ringX) / 2, (this.anchor.y + ringY) / 2, 0)
    this.cord.mesh.rotation.z = angle
    this.cord.mesh.scale.set(u * LAYOUT.cordWidth, length, 1)

    // "PULL?" under the knob, gone while pulling
    const labelSize = u * LAYOUT.label
    const labelShow = this.dragging ? 0 : this.show
    this.label.mesh.position.set(this.pos.x, this.pos.y - knobSize * 0.55 - labelSize * 0.2, 0)
    this.label.mesh.scale.setScalar(labelSize)
    this.label.mesh.material.uniforms.uOpacity.value = damp(
      this.label.mesh.material.uniforms.uOpacity.value,
      labelShow,
      10,
      delta,
    )

    // hand: slides in from the left edge, pokes at the knob on twos; backs off while you pull
    const handSize = u * LAYOUT.hand
    const stepped = Math.floor(elapsed * 8) / 8
    const hovered = this.exp.interaction.hovered === this
    const poke = reducedMotion ? 0 : Math.max(0, Math.sin(stepped * (hovered ? 9 : 3))) * u * (hovered ? 0.05 : 0.03)
    this.handPull = damp(this.handPull, this.dragging ? 1 : 0, 8, delta)
    // comes in from the left edge, but always keep the finger and fist on screen
    const handRest = Math.max(this.rest.x - knobSize * 0.5 - handSize * 0.46, -this.exp.sizes.width / 2 + handSize * 0.12)
    const handX = handRest + poke - this.handPull * u * 0.25 - (1 - this.show) * u * 1.2
    const handY = this.rest.y - knobSize * 0.05
    this.hand.mesh.position.set(handX, handY, 0)
    this.hand.mesh.scale.setScalar(handSize)
    const tilt = THREE.MathUtils.clamp(Math.atan2(this.pos.y - handY, this.pos.x - handX), -0.5, 0.5)
    this.hand.mesh.rotation.z = tilt

    // arm: from just inside the sleeve's cut end (the sprite cell's left edge) straight back past
    // the screen edge, along the hand's tilt, so the arm never floats on a wide screen
    const cos = Math.cos(tilt)
    const sin = Math.sin(tilt)
    const startX = handX + (-0.42 * cos) * handSize
    const startY = handY + (-0.42 * sin) * handSize
    const edge = -this.exp.sizes.width / 2 - handSize * 0.3
    const armLength = Math.max(0, (startX - edge) / cos)
    this.sleeve.mesh.visible = armLength > 1
    this.sleeve.mesh.position.set(startX - (cos * armLength) / 2, startY - (sin * armLength) / 2, 0)
    this.sleeve.mesh.rotation.z = tilt
    this.sleeve.mesh.scale.set(armLength, handSize, 1)
  }

  dispose() {
    this.parts.forEach((p) => p.dispose())
  }
}
