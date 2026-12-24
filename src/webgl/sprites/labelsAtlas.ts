import { mulberry32, sketchLine } from './mascotAtlas'

/**
 * Hand-lettered labels around the mascot, drawn to a canvas so they boil with the drawing.
 *   1024 × 768, one column, three rows:
 *     row 1: title        — "Hello, my name is" + your name + your role
 *     row 2: pointer      — "NICE TO MEET YOU!" with an arrow pointing left (at the head)
 *     row 3: pointerNight — same idea for the dark-mode alter ego
 * Black = ink.
 */
export const LABEL_FRAMES = ['title', 'pointer', 'pointerNight'] as const
export type LabelFrame = (typeof LABEL_FRAMES)[number]
export const LABEL_COLS = 1
export const LABEL_ROWS = 3

const POINTER_TEXT: Record<'pointer' | 'pointerNight', { text: string; size: number }> = {
  pointer: { text: 'NICE TO MEET YOU!', size: 58 },
  pointerNight: { text: 'GOOD EVENING!', size: 66 },
}

const W = 1024
const H = 256
export const HAND_FONT = '"Permanent Marker", "Comic Sans MS", "Chalkboard SE", "Segoe Print", cursive'
const FONT = HAND_FONT

type Ctx = CanvasRenderingContext2D

/**
 * Letters one by one with a small random tilt / bounce, like hand lettering with a marker.
 * Centered on (cx, cy); returns the total width.
 */
export function handLetter(
  ctx: Ctx,
  rand: () => number,
  text: string,
  cx: number,
  cy: number,
  size: number,
  color = '#000',
) {
  ctx.font = `${size}px ${FONT}` // marker font is already heavy — no fake bold
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  const spacing = size * 0.04
  const widths = [...text].map((ch) => ctx.measureText(ch).width)
  const total = widths.reduce((a, w) => a + w + spacing, -spacing)
  let x = cx - total / 2

  ctx.lineJoin = 'round'
  ctx.lineWidth = size * 0.09
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ;[...text].forEach((ch, i) => {
    const w = widths[i]
    ctx.save()
    ctx.translate(x + w / 2, cy + (rand() - 0.5) * size * 0.12)
    ctx.rotate((rand() - 0.5) * 0.22)
    const s = 1 + (rand() - 0.5) * 0.1
    ctx.scale(s, s)
    ctx.strokeText(ch, -w / 2, 0)
    ctx.fillText(ch, -w / 2, 0)
    ctx.restore()
    x += w + spacing
  })
  return total
}

const TITLE_FONT = '"Fraunces", Georgia, "Times New Roman", serif'

/** "Hello, my name is" in a small italic, the name large in a semi-bold soft serif, the role below, all straight. */
function drawTitle(ctx: Ctx, name: string, role: string) {
  ctx.save()
  ctx.fillStyle = '#000'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'

  ctx.font = `italic 400 58px ${TITLE_FONT}`
  ctx.fillText("Hello, my name is", W / 2, 50)

  // shrink long names to fit
  ctx.font = `600 140px ${TITLE_FONT}`
  const fit = Math.min(140, (140 * (W * 0.9)) / ctx.measureText(name).width)
  ctx.font = `600 ${fit}px ${TITLE_FONT}`
  ctx.fillText(name, W / 2, 168)

  ctx.font = `600 50px ${TITLE_FONT}`
  ctx.fillText(role, W / 2, 238)
  ctx.restore()
}

export function drawLabelsAtlas(name: string, role: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H * LABEL_ROWS
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas not supported')
  ctx.lineCap = 'round'

  const rand = mulberry32(4242)

  // row 1 — title: calm and tidy (soft serif, mixed case, no wobble) — the doodles bring the fun
  drawTitle(ctx, name, role)

  // rows 2–3 — pointers: arrow on the left pointing at the head, text on the right
  ;(['pointer', 'pointerNight'] as const).forEach((frame, i) => {
    const { text, size } = POINTER_TEXT[frame]
    ctx.save()
    ctx.translate(0, H * (i + 1))
    const textWidth = handLetter(ctx, rand, text, 640, 128, size)
    const arrowStart = Math.max(640 - textWidth / 2 - 30, 300)
    const tipX = arrowStart - 260
    sketchLine(ctx, rand, [[arrowStart, 120], [arrowStart - 120, 96], [tipX, 132]], 14)
    sketchLine(ctx, rand, [[tipX + 40, 98], [tipX, 132], [tipX + 46, 160]], 14)
    ctx.restore()
  })

  return canvas
}
