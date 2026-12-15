import type { Project } from '@/data/projects'
import { HAND_FONT, handLetter } from './labelsAtlas'
import { mulberry32, sketchLine } from './mascotAtlas'

/** Fun flat colors for projects that don't have a video/image yet. */
const SCREEN_COLORS = ['#FF5A5F', '#3DDC97', '#5B8CFF', '#FF9F1C', '#C77DFF', '#00C2D1']
const INK = '#151515'

/** Greedy word wrap at a given font. */
function wrap(ctx: CanvasRenderingContext2D, text: string, size: number, maxWidth: number) {
  ctx.font = `${size}px ${HAND_FONT}`
  const lines: string[] = []
  let line = ''
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}

/**
 * Placeholder "screen" for a project without media: flat color, scribbles, hand-lettered title.
 * Sized like a phone screen (portrait or landscape).
 */
export function drawScreenPlaceholder(project: Project, index: number): HTMLCanvasElement {
  const portrait = project.orientation === 'portrait'
  const W = portrait ? 720 : 1560
  const H = portrait ? 1560 : 720
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas not supported')
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  const rand = mulberry32(index * 131 + 7)

  // background
  ctx.fillStyle = SCREEN_COLORS[index % SCREEN_COLORS.length]
  ctx.fillRect(0, 0, W, H)

  // scribbly decor
  ctx.globalAlpha = 0.22
  for (let i = 0; i < 6; i++) {
    const x = rand() * W
    const y = rand() * H
    const r = 60 + rand() * 140
    const pts: [number, number][] = []
    for (let a = 0; a <= 7; a += 0.5) pts.push([x + Math.cos(a) * r * (1 - a / 14), y + Math.sin(a) * r * (1 - a / 14)])
    sketchLine(ctx, rand, pts, 14, '#fff')
  }
  ctx.globalAlpha = 1

  // title
  const titleSize = portrait ? 104 : 120
  const lines = wrap(ctx, project.title.toUpperCase(), titleSize, W * 0.8)
  const lineH = titleSize * 1.05
  const top = H / 2 - (lines.length * lineH) / 2 - (portrait ? 80 : 40)
  lines.forEach((l, i) => handLetter(ctx, rand, l, W / 2, top + lineH * (i + 0.5), titleSize, INK))

  // role + year
  const metaY = top + lines.length * lineH + (portrait ? 70 : 50)
  handLetter(ctx, rand, `${project.role.toUpperCase()} · ${project.year}`, W / 2, metaY, portrait ? 40 : 44, INK)

  // underline scribble
  const uw = Math.min(W * 0.5, 420)
  sketchLine(ctx, rand, [[W / 2 - uw / 2, metaY + 50], [W / 2, metaY + 62], [W / 2 + uw / 2, metaY + 46]], 10, INK)

  // footer note
  handLetter(ctx, rand, 'PREVIEW COMING SOON', W / 2, H - (portrait ? 120 : 70), portrait ? 34 : 36, INK)

  return canvas
}
