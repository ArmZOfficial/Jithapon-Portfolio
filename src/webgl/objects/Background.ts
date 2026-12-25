import * as THREE from 'three'
import type { Experience } from '../Experience'
import { appState } from '@/stores/app'
import { damp } from '@/utils/math'
import { disposeThemeSpill, endHold, spillUniforms, startHold, updateThemeSpill } from '../themeSpill'
import type { Grabbable } from '../Interaction'
import vertexShader from '../shaders/background.vert'
import fragmentShader from '../shaders/background.frag'

/**
 * Full-screen paper: stepped grain ("boil"), the hover ring,
 * and the theme change — tiles of the new theme sweep out from where the switch was clicked.
 */
export class Background {
  readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>
  private readonly exp: Experience

  constructor(exp: Experience) {
    this.exp = exp
    updateThemeSpill(exp.sizes, exp.reducedMotion) // first call just sets the current colors

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      depthWrite: false,
      uniforms: {
        ...spillUniforms,
        uTime: { value: 0 },
        uResolution: { value: new THREE.Vector2() },
        uMouse: { value: new THREE.Vector2() },
        uHover: { value: 0 },
        uBoilFps: { value: exp.reducedMotion ? 0 : 8 },
      },
    })

    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material)
    this.mesh.renderOrder = -1
    this.resize()
  }

  /** Press-and-hold anywhere empty: the other theme grows out as a tile grid until you let go. */
  readonly hold: Grabbable = {
    hitTest: () => null,
    grab: (x, y) => startHold(x, y, this.exp.sizes, this.exp.reducedMotion),
    drag: () => {},
    release: () => endHold(this.exp.reducedMotion),
  }

  resize() {
    const { width, height } = this.exp.sizes
    this.mesh.scale.set(width, height, 1)
    this.mesh.material.uniforms.uResolution.value.set(width, height)
  }

  update(delta: number) {
    const u = this.mesh.material.uniforms
    u.uTime.value = this.exp.elapsed % 60 // the shader's noise loses precision as time grows
    u.uBoilFps.value = this.exp.reducedMotion ? 0 : 8
    u.uMouse.value.copy(this.exp.mouse.current)
    u.uHover.value = damp(u.uHover.value, appState.hoveredProject ? 1 : 0, 8, delta)
    updateThemeSpill(this.exp.sizes, this.exp.reducedMotion)
  }

  dispose() {
    disposeThemeSpill()
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
  }
}
