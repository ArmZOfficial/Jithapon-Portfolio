import * as THREE from 'three'
import { blob, mulberry32, paint, polyPath, sharpPath, sketchLine } from './mascotAtlas'
import { handLetter } from './labelsAtlas'
import { gridFrames, type SpriteAtlas } from './atlas'
import { markerFontReady } from '@/utils/fonts'

/**
 * Props sprite sheet — same contract as the mascot sheet:
 *   1024 × 768 px, 4 columns × 3 rows of 256 px cells, transparent background
 *   BLACK = ink   WHITE = paper   PURE BLUE #0000FF = accent
 *
 *   row 1:  hand (points RIGHT) | knob (pull handle, ring at the top) | cord (vertical line) | pullLabel
 *   row 2:  cup                 | pencil                              | star                 | dragLabel
 *   row 3:  reachPalm           | reachFinger                         | workLabel            | sleeve
 *
 *   reachPalm   = the "hand" frame mirrored to point LEFT, without its index finger (front edge open
 *                 at y 86–128), sleeve running off the right edge of the cell.
 *   reachFinger = index finger, tip at the left, root open at the right edge of the cell, band
 *                 y 86–128. It sits under the palm and is stretched sideways when you pull it, so
 *                 keep it a simple horizontal shape (see REACH_FINGER for where it lines up).
 *
 *   sleeve      = a plain strip of the hand's black sleeve, band y 70–199 across the whole cell;
 *                 stretched sideways to join the "hand" frame to the screen edge on wide screens.
 *
 * Save your own as public/sprites/props.webp and it replaces this placeholder.
 */
export const PROP_FRAMES = [
  'hand',
  'knob',
  'cord',
  'pullLabel',
  'cup',
  'pencil',
  'star',
  'dragLabel',
  'reachPalm',
  'reachFinger',
  'workLabel',
  'sleeve',
] as const
export type PropFrame = (typeof PROP_FRAMES)[number]

const COLS = 4
const ROWS = 3
const CELL = 256
/** Set to '/sprites/props.webp' once you drop a custom sheet in public/sprites/. */
const CUSTOM_URL: string | null = null

const PAPER = '#fff'
const INK = '#000'
const ACCENT = '#00f'

type Ctx = CanvasRenderingContext2D
type Rand = () => number

/** Chunky cartoon hand pointing right, coming out of a black sleeve on the left. */
function drawHand(ctx: Ctx, rand: Rand) {
  polyPath(ctx, [
    [62, 92],
    [104, 74],
    [150, 82],
    [228, 88],
    [246, 106],
    [230, 126],
    [172, 128],
    [182, 150],
    [164, 176],
    [112, 184],
    [64, 172],
  ])
  paint(ctx, { fill: PAPER, stroke: 11 })
  // thumb folded over the fist, curled finger creases
  sketchLine(ctx, rand, [[98, 104], [138, 104], [168, 124]], 9)
  sketchLine(ctx, rand, [[118, 148], [176, 150]], 8)
  sketchLine(ctx, rand, [[112, 168], [164, 170]], 8)
  // sleeve
  polyPath(ctx, [
    [-20, 72],
    [76, 80],
    [80, 188],
    [-20, 196],
  ])
  paint(ctx, { fill: INK, stroke: 10 })
  sketchLine(ctx, rand, [[64, 92], [68, 176]], 7, PAPER)
}

/** Pull-cord handle: little ring on top, fat bead with an accent band. Ring top sits at y ≈ 26. */
function drawKnob(ctx: Ctx, rand: Rand) {
  blob(ctx, rand, 128, 44, 16, 18, { stroke: 10, jitter: 0.04 })
  polyPath(ctx, [
    [128, 62],
    [176, 104],
    [190, 168],
    [168, 222],
    [128, 236],
    [88, 222],
    [66, 168],
    [80, 104],
  ])
  paint(ctx, { fill: PAPER, stroke: 12 })
  ctx.save()
  polyPath(ctx, [
    [128, 62],
    [176, 104],
    [190, 168],
    [168, 222],
    [128, 236],
    [88, 222],
    [66, 168],
    [80, 104],
  ])
  ctx.clip()
  ctx.fillStyle = ACCENT
  ctx.fillRect(0, 140, 256, 34)
  ctx.restore()
  sketchLine(ctx, rand, [[100, 120], [96, 150]], 8)
}

function drawCord(ctx: Ctx, rand: Rand) {
  sketchLine(ctx, rand, [[128, -4], [131, 90], [126, 170], [129, 260]], 14)
}

function drawPullLabel(ctx: Ctx, rand: Rand) {
  handLetter(ctx, rand, 'PULL,', 128, 96, 56, INK)
  handLetter(ctx, rand, 'PLEASE', 128, 160, 50, INK)
}

/** Mug of coffee with steam. */
function drawCup(ctx: Ctx, rand: Rand) {
  // steam
  sketchLine(ctx, rand, [[100, 74], [88, 52], [104, 30], [94, 10]], 9)
  sketchLine(ctx, rand, [[146, 74], [134, 50], [150, 28]], 9)
  // handle
  blob(ctx, rand, 196, 160, 34, 38, { stroke: 14, jitter: 0.05 })
  // body
  polyPath(ctx, [
    [46, 92],
    [210, 92],
    [200, 226],
    [128, 240],
    [56, 226],
  ])
  paint(ctx, { fill: PAPER, stroke: 12 })
  // coffee
  blob(ctx, rand, 128, 96, 78, 14, { fill: ACCENT, stroke: 9, jitter: 0.03 })
  // doodle heart on the mug
  polyPath(ctx, [
    [128, 196],
    [100, 168],
    [108, 146],
    [128, 154],
    [148, 146],
    [156, 168],
  ])
  paint(ctx, { fill: INK })
}

/** Fat pencil, diagonal. */
function drawPencil(ctx: Ctx, rand: Rand) {
  ctx.save()
  ctx.translate(128, 128)
  ctx.rotate(-Math.PI / 4)
  // body
  polyPath(ctx, [
    [-92, -26],
    [58, -26],
    [58, 26],
    [-92, 26],
  ])
  paint(ctx, { fill: ACCENT, stroke: 11 })
  sketchLine(ctx, rand, [[-84, 0], [50, 0]], 6, PAPER)
  // wood cone + lead
  sharpPath(ctx, [
    [58, -26],
    [116, 0],
    [58, 26],
  ])
  paint(ctx, { fill: PAPER, stroke: 11 })
  sharpPath(ctx, [
    [96, -9],
    [118, 0],
    [96, 9],
  ])
  paint(ctx, { fill: INK })
  // eraser
  polyPath(ctx, [
    [-122, -24],
    [-92, -26],
    [-92, 26],
    [-122, 24],
  ])
  paint(ctx, { fill: INK, stroke: 11 })
  ctx.restore()
}

/** Sticker star with a little face. */
function drawStar(ctx: Ctx, rand: Rand) {
  const pts: [number, number][] = []
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const r = i % 2 === 0 ? 112 : 50 + rand() * 6
    pts.push([128 + Math.cos(a) * r, 136 + Math.sin(a) * r])
  }
  polyPath(ctx, pts)
  paint(ctx, { fill: PAPER, stroke: 12 })
  blob(ctx, rand, 108, 128, 9, 13, { fill: INK })
  blob(ctx, rand, 148, 128, 9, 13, { fill: INK })
  sketchLine(ctx, rand, [[110, 156], [128, 166], [146, 156]], 8)
  blob(ctx, rand, 92, 150, 10, 6, { fill: ACCENT })
  blob(ctx, rand, 164, 150, 10, 6, { fill: ACCENT })
}

/** "PLEASE DRAG ME" with a wiggly arrow straight down (the item sits right below). */
function drawDragLabel(ctx: Ctx, rand: Rand) {
  handLetter(ctx, rand, 'PLEASE', 128, 46, 50, INK)
  handLetter(ctx, rand, 'DRAG ME', 128, 106, 48, INK)
  sketchLine(ctx, rand, [[150, 146], [128, 178], [140, 210], [122, 240]], 10)
  sketchLine(ctx, rand, [[100, 216], [122, 242], [146, 222]], 10)
}

/** Reach finger: visible rest length and where its root hides under the fist (cell px, mirrored). */
export const REACH_FINGER = { tip: -2, root: 90, top: 86, bottom: 128 }

/**
 * The same chunky hand as the pull-cord one (drawHand), mirrored to point LEFT and with the index
 * finger cut off: that is a separate sprite that slides out from under the fist and stretches.
 * Drawn in drawHand's own (pointing-right) coordinates, then flipped.
 */
function drawReachPalm(ctx: Ctx, rand: Rand) {
  ctx.save()
  ctx.translate(CELL, 0)
  ctx.scale(-1, 1)
  polyPath(ctx, [
    [62, 92],
    [104, 74],
    [150, 82],
    [186, 86],
    [186, 128],
    [172, 128],
    [182, 150],
    [164, 176],
    [112, 184],
    [64, 172],
  ])
  paint(ctx, { fill: PAPER, stroke: 11 })
  // open the front edge where the finger comes out (the finger, drawn underneath, shows through)
  ctx.fillStyle = PAPER
  ctx.fillRect(170, REACH_FINGER.top + 7, 24, REACH_FINGER.bottom - REACH_FINGER.top - 14)
  // thumb folded over the fist, curled finger creases (as on drawHand)
  sketchLine(ctx, rand, [[98, 104], [138, 104], [168, 124]], 9)
  sketchLine(ctx, rand, [[118, 148], [176, 150]], 8)
  sketchLine(ctx, rand, [[112, 168], [164, 170]], 8)
  // sleeve, running off the (flipped) edge
  polyPath(ctx, [
    [-20, 72],
    [76, 80],
    [80, 188],
    [-20, 196],
  ])
  paint(ctx, { fill: INK, stroke: 10 })
  sketchLine(ctx, rand, [[64, 92], [68, 176]], 7, PAPER)
  ctx.restore()
}

/**
 * Index finger pointing left, root open at the right edge (hidden under the fist).
 * The mesh is only (root - tip) / CELL of the palm size wide at rest, so draw in that narrower
 * space and stretch it to the cell: the tip and line widths come out round, not squashed.
 */
function drawReachFinger(ctx: Ctx, _rand: Rand) {
  const { tip, root, top, bottom } = REACH_FINGER
  const w = root - tip
  const mid = (top + bottom) / 2
  // leave room past the path for half the 11px stroke + shader boil/clamp so the rounded tip never clips at x = 0
  const pad = 10
  ctx.save()
  ctx.scale(CELL / w, 1)
  ctx.beginPath()
  ctx.moveTo(w + 10, top)
  ctx.lineTo(pad + 18, top)
  ctx.quadraticCurveTo(pad, top + 1, pad, mid)
  ctx.quadraticCurveTo(pad, bottom - 1, pad + 18, bottom)
  ctx.lineTo(w + 10, bottom)
  paint(ctx, { fill: PAPER, stroke: 11 })
  ctx.restore()
}

/** "WORK?" / "PULL ME" with an arrow pointing left (the way you pull). */
function drawWorkLabel(ctx: Ctx, rand: Rand) {
  handLetter(ctx, rand, 'WORK?', 128, 64, 58, INK)
  handLetter(ctx, rand, 'PULL ME', 128, 132, 46, INK)
  sketchLine(ctx, rand, [[206, 196], [120, 204], [56, 198]], 10)
  sketchLine(ctx, rand, [[86, 174], [54, 198], [88, 224]], 10)
}

/** The hand's sleeve as a strip (same height as where it leaves the "hand" cell), open at both ends. */
export const SLEEVE_BAND = { top: 70, bottom: 199 }
function drawSleeve(ctx: Ctx) {
  ctx.fillStyle = INK
  ctx.fillRect(0, SLEEVE_BAND.top, CELL, SLEEVE_BAND.bottom - SLEEVE_BAND.top)
}

const DRAWERS: Record<PropFrame, (ctx: Ctx, rand: Rand) => void> = {
  hand: drawHand,
  knob: drawKnob,
  cord: drawCord,
  pullLabel: drawPullLabel,
  cup: drawCup,
  pencil: drawPencil,
  star: drawStar,
  dragLabel: drawDragLabel,
  reachPalm: drawReachPalm,
  reachFinger: drawReachFinger,
  workLabel: drawWorkLabel,
  sleeve: drawSleeve,
}

export function drawPropsAtlas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = CELL * COLS
  canvas.height = CELL * ROWS
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas not supported')
  PROP_FRAMES.forEach((name, i) => {
    ctx.save()
    ctx.translate((i % COLS) * CELL, Math.floor(i / COLS) * CELL)
    ctx.beginPath()
    ctx.rect(0, 0, CELL, CELL)
    ctx.clip()
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    DRAWERS[name](ctx, mulberry32(i * 613 + 7))
    ctx.restore()
  })
  return canvas
}

export interface PropsAtlas extends SpriteAtlas<PropFrame> {
  dispose: () => void
}

/** One shared texture for the hand/cord and the draggables. Swaps in CUSTOM_URL if configured. */
export function createPropsAtlas(): PropsAtlas {
  const texture = new THREE.CanvasTexture(drawPropsAtlas())
  texture.anisotropy = 4
  let custom = false
  let disposed = false
  const atlas: PropsAtlas = {
    texture,
    frames: gridFrames(PROP_FRAMES, COLS, ROWS),
    dispose() {
      disposed = true
      texture.dispose()
    },
  }
  // labels were lettered with a fallback font if the marker font wasn't loaded yet
  markerFontReady.then(() => {
    if (custom || disposed) return
    texture.image = drawPropsAtlas()
    texture.needsUpdate = true
  })
  if (CUSTOM_URL) {
    new THREE.TextureLoader().load(
      CUSTOM_URL,
      (tex) => {
        if (disposed) {
          tex.dispose()
          return
        }
        custom = true
        atlas.texture.image = tex.image
        atlas.texture.needsUpdate = true
        tex.dispose()
      },
      undefined,
      () => {
        /* no custom sheet — keep the placeholder */
      },
    )
  }
  return atlas
}
