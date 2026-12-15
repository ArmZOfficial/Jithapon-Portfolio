import type * as THREE from 'three'

/** A frame rectangle in texture UV space (origin bottom-left, as three.js samples with flipY). */
export interface FrameRect {
  x: number
  y: number
  w: number
  h: number
}

export interface SpriteAtlas<N extends string> {
  texture: THREE.Texture
  frames: Record<N, FrameRect>
}

/**
 * Frames laid out on a uniform grid, read left→right, top→bottom
 * (the way you'd draw them in Photoshop / Procreate).
 */
export function gridFrames<N extends string>(
  names: readonly N[],
  cols: number,
  rows: number,
): Record<N, FrameRect> {
  const w = 1 / cols
  const h = 1 / rows
  const frames = {} as Record<N, FrameRect>
  names.forEach((name, i) => {
    const col = i % cols
    const row = Math.floor(i / cols)
    frames[name] = { x: col * w, y: 1 - (row + 1) * h, w, h }
  })
  return frames
}
