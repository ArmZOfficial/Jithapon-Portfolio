import * as THREE from 'three'
import type { Experience } from '../Experience'
import type { Grabbable } from '../Interaction'
import type { SpriteAtlas } from '../sprites/atlas'
import { SpritePart, type SharedSpriteUniforms } from '../sprites/SpritePart'
import type { PropFrame } from '../sprites/propsAtlas'
import { createSharedUniforms, updateSharedUniforms } from '../sprites/sharedUniforms'
import { heroLayout, heroVisible } from '../layout'
import { damp } from '@/utils/math'

/** Home spots come from heroLayout() (layout.ts); size in hero units. */
const ITEMS: { frame: 'cup' | 'star' | 'pencil'; size: number; rot: number }[] = [
  { frame: 'cup', size: 0.36, rot: -0.12 },
  { frame: 'star', size: 0.3, rot: 0.2 },
  { frame: 'pencil', size: 0.38, rot: 0.1 },
]

/** The "DRAG ME!" hint sits right above the first item, arrow pointing down at it. */
const HINT = { dx: 0.04, dy: 0.92, size: 0.9 }

const SPRING = { k: 55, damping: 7, angK: 90, angDamping: 8 }

class Draggable implements Grabbable {
  readonly part: SpritePart<PropFrame>
  readonly home = new THREE.Vector2()
  readonly pos = new THREE.Vector2()
  readonly vel = new THREE.Vector2()
  size = 1
  rot = 0
  angVel = 0
  appear = 0
  dragging = false
  dragged = false

  private readonly owner: Draggables
  private readonly baseRot: number
  private readonly target = new THREE.Vector2()
  private readonly offset = new THREE.Vector2()
  private hover = 0
  private squash = 1

  constructor(owner: Draggables, part: SpritePart<PropFrame>, baseRot: number) {
    this.owner = owner
    this.part = part
    this.baseRot = baseRot
    this.rot = baseRot
  }

  hitTest(x: number, y: number) {
    if (this.appear < 0.9) return null
    const d = Math.hypot(x - this.pos.x, y - this.pos.y)
    // +1 so the pull-cord knob wins if they ever overlap
    return d < this.size * 0.42 ? d + 1 : null
  }

  grab(x: number, y: number) {
    this.dragging = true
    this.offset.set(x, y).sub(this.pos)
    this.target.copy(this.pos)
    this.squash = 1.18
  }

  drag(x: number, y: number) {
    this.target.set(x, y).sub(this.offset)
    if (this.target.distanceTo(this.home) > this.size * 0.3) {
      this.dragged = true
      this.owner.onDragged()
    }
  }

  release() {
    this.dragging = false
    this.angVel += -this.vel.x * 0.004 // flick → spin
  }

  update(delta: number, visible: boolean, hovered: boolean, order: number) {
    this.appear = damp(this.appear, visible ? 1 : 0, visible ? 6 : 10, delta)

    if (this.dragging) {
      const px = this.pos.x
      const py = this.pos.y
      this.pos.x = damp(this.pos.x, this.target.x, 22, delta)
      this.pos.y = damp(this.pos.y, this.target.y, 22, delta)
      this.vel.set((this.pos.x - px) / delta, (this.pos.y - py) / delta)
      // lean into the motion like it's being dragged by a corner
      this.rot = damp(this.rot, this.baseRot + THREE.MathUtils.clamp(-this.vel.x * 0.0008, -0.6, 0.6), 10, delta)
      this.angVel = 0
    } else {
      // thrown → springs home with a wobble
      this.vel.x += (-SPRING.k * (this.pos.x - this.home.x) - SPRING.damping * this.vel.x) * delta
      this.vel.y += (-SPRING.k * (this.pos.y - this.home.y) - SPRING.damping * this.vel.y) * delta
      this.pos.addScaledVector(this.vel, delta)
      this.angVel += (-SPRING.angK * (this.rot - this.baseRot) - SPRING.angDamping * this.angVel) * delta
      this.rot += this.angVel * delta
    }

    this.hover = damp(this.hover, hovered || this.dragging ? 1 : 0, 12, delta)
    this.squash = damp(this.squash, 1, 10, delta)
    // pop in with a little overshoot
    const t = this.appear
    const pop = t < 1 ? 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2) : 1

    const mesh = this.part.mesh
    mesh.position.set(this.pos.x, this.pos.y, 0)
    mesh.rotation.z = this.rot
    mesh.scale.setScalar(this.size * pop * (1 + this.hover * 0.08) * this.squash)
    mesh.visible = this.appear > 0.01
    mesh.renderOrder = order
  }
}

/** Hand-drawn toys around the hero that you can throw around; they spring back home. */
export class Draggables {
  readonly group = new THREE.Group()
  readonly items: Draggable[]

  private readonly exp: Experience
  private readonly shared: SharedSpriteUniforms
  private readonly hint: SpritePart<PropFrame>
  private hintGone = false
  private hintOpacity = 0
  private visibleFor = 0

  constructor(exp: Experience, atlas: SpriteAtlas<PropFrame>) {
    this.exp = exp
    this.shared = createSharedUniforms(atlas.texture, exp.reducedMotion)
    this.items = ITEMS.map((spec) => {
      const part = new SpritePart<PropFrame>(this.shared, atlas, spec.frame, { size: 1, order: 50, boil: 0.012 })
      this.group.add(part.mesh)
      return new Draggable(this, part, spec.rot)
    })
    this.hint = new SpritePart<PropFrame>(this.shared, atlas, 'dragLabel', { size: 1, order: 49, boil: 0.006 })
    this.group.add(this.hint.mesh)

    this.resize()
    for (const item of this.items) item.pos.copy(item.home)
  }

  onDragged() {
    this.hintGone = true
  }

  resize() {
    const layout = heroLayout(this.exp.sizes)
    ITEMS.forEach((spec, i) => {
      const item = this.items[i]
      const home = layout[spec.frame]
      item.home.set(home.x, home.y)
      item.size = spec.size * layout.unit
    })
    const first = this.items[0]
    this.hint.mesh.scale.setScalar(first.size * HINT.size)
    this.hint.mesh.position.set(first.home.x + first.size * HINT.dx, first.home.y + first.size * HINT.dy, 0)
  }

  update(delta: number) {
    updateSharedUniforms(this.shared, this.exp.elapsed, delta, this.exp.reducedMotion)
    const visible = heroVisible()
    this.visibleFor = visible ? this.visibleFor + delta : 0

    const { hovered, active } = this.exp.interaction
    this.items.forEach((item, i) => {
      // stagger the pop-in
      const show = visible && this.visibleFor > 0.25 + i * 0.12
      item.update(delta, show, hovered === item, active === item ? 58 : 50 + i)
    })

    const hintShow = visible && !this.hintGone && this.visibleFor > 0.9
    this.hintOpacity = damp(this.hintOpacity, hintShow ? 1 : 0, 6, delta)
    this.hint.mesh.material.uniforms.uOpacity.value = this.hintOpacity
    this.hint.mesh.material.uniforms.uReveal.value = this.hintOpacity
    this.hint.mesh.visible = this.hintOpacity > 0.01
  }

  dispose() {
    this.items.forEach((item) => item.part.dispose())
    this.hint.dispose()
  }
}
