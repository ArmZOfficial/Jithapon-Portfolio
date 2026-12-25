import type * as THREE from 'three'
import type { SharedSpriteUniforms } from './SpritePart'
import { spillUniforms } from '../themeSpill'

const BOIL_FPS = 8

/**
 * Uniforms shared by every sprite of one drawing: atlas, time, boil speed — plus the global
 * theme/spill uniforms (same objects as the background, so colors flip with the ink spill).
 */
export function createSharedUniforms(map: THREE.Texture, reducedMotion: boolean): SharedSpriteUniforms {
  return {
    ...spillUniforms,
    uMap: { value: map },
    uTime: { value: 0 },
    uBoilFps: { value: reducedMotion ? 0 : BOIL_FPS },
  }
}

/** Advance time. Call once per frame. (Theme colors are driven by themeSpill.ts.) */
export function updateSharedUniforms(
  s: SharedSpriteUniforms,
  elapsed: number,
  _delta: number,
  reducedMotion: boolean,
) {
  s.uTime.value = elapsed % 60 // same clock as Background.ts
  s.uBoilFps.value = reducedMotion ? 0 : BOIL_FPS
}
