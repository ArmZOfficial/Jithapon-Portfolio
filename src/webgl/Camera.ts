import * as THREE from 'three'
import type { Experience } from './Experience'

/**
 * Orthographic camera where 1 world unit = 1 CSS pixel, origin at screen center, y up.
 * Makes placing 2D hand-drawn sprites trivial.
 */
export class Camera {
  readonly instance: THREE.OrthographicCamera
  private readonly exp: Experience

  constructor(exp: Experience) {
    this.exp = exp
    this.instance = new THREE.OrthographicCamera(-1, 1, 1, -1, -1000, 1000)
    this.instance.position.z = 10
    this.resize()
  }

  resize() {
    const { width, height } = this.exp.sizes
    this.instance.left = -width / 2
    this.instance.right = width / 2
    this.instance.top = height / 2
    this.instance.bottom = -height / 2
    this.instance.updateProjectionMatrix()
  }
}
