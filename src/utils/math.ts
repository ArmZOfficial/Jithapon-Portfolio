export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Frame-rate independent smoothing. Higher lambda = snappier. */
export const damp = (a: number, b: number, lambda: number, dt: number) =>
  lerp(a, b, 1 - Math.exp(-lambda * dt))

export const dampFactor = (lambda: number, dt: number) => 1 - Math.exp(-lambda * dt)
