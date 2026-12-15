import * as THREE from 'three'
import type { Experience } from './Experience'
import { dampFactor } from '@/utils/math'

/** Pointer position in camera space (pixels, origin center, y up), raw + smoothed. */
export class Mouse {
  readonly target = new THREE.Vector2()
  readonly current = new THREE.Vector2()
  /** 0..1 per axis, origin top-left — handy for UI-ish effects */
  readonly normalized = new THREE.Vector2(0.5, 0.5)

  private readonly exp: Experience
  private clientX: number
  private clientY: number

  constructor(exp: Experience) {
    this.exp = exp
    this.clientX = exp.sizes.width / 2
    this.clientY = exp.sizes.height / 2
    window.addEventListener('pointermove', this.onMove, { passive: true })
  }

  private onMove = (e: PointerEvent) => {
    this.clientX = e.clientX
    this.clientY = e.clientY
    this.project()
  }

  private project() {
    const { width, height } = this.exp.sizes
    this.target.set(this.clientX - width / 2, height / 2 - this.clientY)
    this.normalized.set(this.clientX / width, this.clientY / height)
  }

  resize() {
    this.project()
  }

  update(delta: number) {
    this.current.lerp(this.target, dampFactor(10, delta))
  }

  destroy() {
    window.removeEventListener('pointermove', this.onMove)
  }
}
