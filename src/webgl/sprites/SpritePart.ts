import * as THREE from 'three'
import type { SpriteAtlas } from './atlas'
import vertexShader from '../shaders/sprite.vert'
import fragmentShader from '../shaders/sprite.frag'

/** Uniform objects shared by every part of one character (same object refs → one update moves all). */
export interface SharedSpriteUniforms {
  [key: string]: THREE.IUniform
  uMap: THREE.IUniform<THREE.Texture>
  uTime: THREE.IUniform<number>
  uBoilFps: THREE.IUniform<number>
  uInk: THREE.IUniform<THREE.Color>
  uPaper: THREE.IUniform<THREE.Color>
  uAccent: THREE.IUniform<THREE.Color>
}

export interface SpritePartOptions {
  /** size in parent units */
  size: number
  /** render order — higher draws on top */
  order: number
  boil?: number
  seed?: number
  /** crunchy marker edges, 0 = clean */
  rough?: number
}

/** One flat piece of a hand-drawn character (head, eye, mouth…) cut from an atlas. */
export class SpritePart<N extends string> {
  readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>
  private readonly atlas: SpriteAtlas<N>
  private current: N | null = null

  constructor(shared: SharedSpriteUniforms, atlas: SpriteAtlas<N>, frame: N, opts: SpritePartOptions) {
    this.atlas = atlas
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        ...shared,
        uFrame: { value: new THREE.Vector4() },
        uSeed: { value: opts.seed ?? Math.random() * 100 },
        uBoilAmount: { value: opts.boil ?? 0.012 },
        uOpacity: { value: 1 },
        uRough: { value: opts.rough ?? 0.4 },
        uReveal: { value: 1 },
      },
    })
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material)
    this.mesh.scale.setScalar(opts.size)
    this.mesh.renderOrder = opts.order
    this.setFrame(frame)
  }

  setFrame(name: N) {
    if (name === this.current) return
    this.current = name
    const f = this.atlas.frames[name]
    this.mesh.material.uniforms.uFrame.value.set(f.x, f.y, f.w, f.h)
  }

  dispose() {
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
  }
}
