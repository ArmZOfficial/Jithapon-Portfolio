/**
 * Mascot sprite sheet contract — your real drawing must follow the same layout:
 *
 *   1024 × 1024 px, 4 columns × 4 rows of 256 px cells, transparent background
 *   BLACK = ink (lines)   WHITE = paper (fills)   PURE BLUE #0000FF = accent
 *   Real colors are applied in the shader from src/theme.ts.
 *
 *   row 1:  head       | eyeOpen    | pupil          | eyeClosed
 *   row 2:  mouthIdle  | mouthHappy | mouthSurprised | mouthSleepy
 *   row 3:  body       | brow       | lid            | eyeNight
 *   row 4:  mouthNight | nose       | mouthGrumpy    | eyeSqueeze
 *
 *   mouthGrumpy / eyeSqueeze = pulled around by the face: crooked frown, eyes squeezed shut
 *   like ">" (the right eye is mirrored, so together they read >_<).
 *
 *   eyeNight / mouthNight = the dark-mode alter ego ("night-shift me"): glowing eyes with
 *   bags under them and a fanged grin. Pupils and lids are hidden in that form.
 *
 *   Eyes, brows and lids are drawn for the LEFT side of the screen; the right side is mirrored.
 *   "lid" sits on top of the pupil: paper above the upper lash line hides the top of the iris.
 *
 *   Style: THICK marker lines (~10 px at 256 px cells for the head). The shader roughens the edges,
 *   so draw clean, bold shapes — no thin hatching.
 *
 * Save it as public/sprites/mascot.webp and it replaces this placeholder.
 * Open the site with ?debug and press "s" to download this placeholder as a template to draw over.
 */
export const MASCOT_FRAMES = [
  'head',
  'eyeOpen',
  'pupil',
  'eyeClosed',
  'mouthIdle',
  'mouthHappy',
  'mouthSurprised',
  'mouthSleepy',
  'body',
  'brow',
  'lid',
  'eyeNight',
  'mouthNight',
  'nose',
  'mouthGrumpy',
  'eyeSqueeze',
] as const

export type MascotFrame = (typeof MASCOT_FRAMES)[number]

export const ATLAS_COLS = 4
export const ATLAS_ROWS = 4
const CELL = 256

const INK = '#000'
const PAPER = '#fff'
const ACCENT = '#00f'

type Ctx = CanvasRenderingContext2D
type Pt = [number, number]
type Rand = () => number

/** Small deterministic PRNG so the placeholder looks the same every load. */
export function mulberry32(seed: number): Rand {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Closed hand-wobbly ellipse path. */
function blobPath(ctx: Ctx, cx: number, cy: number, rx: number, ry: number, jitter: number, rand: Rand) {
  const p1 = rand() * Math.PI * 2
  const p2 = rand() * Math.PI * 2
  const steps = 64
  ctx.beginPath()
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2
    const k = 1 + jitter * (Math.sin(a * 3 + p1) * 0.6 + Math.sin(a * 5 + p2) * 0.4)
    const x = cx + Math.cos(a) * rx * k
    const y = cy + Math.sin(a) * ry * k
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
}

export function paint(ctx: Ctx, opts: { fill?: string; stroke?: number; strokeColor?: string }) {
  if (opts.fill) {
    ctx.fillStyle = opts.fill
    ctx.fill()
  }
  if (opts.stroke) {
    ctx.lineWidth = opts.stroke
    ctx.strokeStyle = opts.strokeColor ?? INK
    ctx.stroke()
  }
}

export function blob(
  ctx: Ctx,
  rand: Rand,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  opts: { fill?: string; stroke?: number; jitter?: number },
) {
  blobPath(ctx, cx, cy, rx, ry, opts.jitter ?? 0.03, rand)
  paint(ctx, opts)
}

/** Closed polygon through points with softly rounded corners. */
export function polyPath(ctx: Ctx, pts: Pt[]) {
  ctx.beginPath()
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const start = mid(pts[pts.length - 1], pts[0])
  ctx.moveTo(start[0], start[1])
  pts.forEach((p, i) => {
    const m = mid(p, pts[(i + 1) % pts.length])
    ctx.quadraticCurveTo(p[0], p[1], m[0], m[1])
  })
  ctx.closePath()
}

/** Closed polygon with sharp corners (for pointy hair strands). */
export function sharpPath(ctx: Ctx, pts: Pt[]) {
  ctx.beginPath()
  ctx.moveTo(pts[0][0], pts[0][1])
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1])
  ctx.closePath()
}

/** Smooth stroke through points, drawn twice with tiny offsets for a sketchy look. */
export function sketchLine(ctx: Ctx, rand: Rand, pts: Pt[], width: number, color = INK) {
  ctx.strokeStyle = color
  for (let pass = 0; pass < 2; pass++) {
    const j = pass === 0 ? 0 : width * 0.15
    const p = pts.map(([x, y]) => [x + (rand() - 0.5) * j, y + (rand() - 0.5) * j] as Pt)
    ctx.lineWidth = pass === 0 ? width : width * 0.6
    ctx.beginPath()
    ctx.moveTo(p[0][0], p[0][1])
    for (let i = 1; i < p.length - 1; i++) {
      const mx = (p[i][0] + p[i + 1][0]) / 2
      const my = (p[i][1] + p[i + 1][1]) / 2
      ctx.quadraticCurveTo(p[i][0], p[i][1], mx, my)
    }
    const last = p[p.length - 1]
    ctx.lineTo(last[0], last[1])
    ctx.stroke()
  }
}

/** Fill the current mouth shape with a row of teeth: paper band + ink gaps, clipped to the mouth. */
function teeth(ctx: Ctx, rand: Rand, mouth: () => void, band: { y: number; h: number }, gaps: number[], gapWidth: number) {
  ctx.save()
  mouth()
  ctx.clip()
  blob(ctx, rand, 128, band.y, 120, band.h, { fill: PAPER, jitter: 0.03 })
  for (const x of gaps) sketchLine(ctx, rand, [[x, band.y - band.h], [x + 2, band.y + band.h]], gapWidth)
  ctx.restore()
}

// ── cells ────────────────────────────────────────────────────────────────

/**
 * Solid black two-block hair: blobby volume on top, sides over the top of the ears,
 * heavy fringe of pointed strands to the brows. No shine lines — big flat ink shapes read best.
 */
function drawHair(ctx: Ctx, rand: Rand) {
  ctx.lineJoin = 'round'

  const dome: Pt[] = [[22, 168], [10, 126], [14, 90]]
  const tufts = 10
  for (let i = 0; i <= tufts; i++) {
    const t = i / tufts
    const a = ((196 + t * 148) * Math.PI) / 180
    const r = i % 2 === 0 ? 102 : 118 + rand() * 8
    dome.push([128 + Math.cos(a) * r, 130 + Math.sin(a) * r])
  }
  dome.push([242, 90], [246, 126], [234, 168], [222, 150], [214, 120], [128, 104], [40, 122], [32, 152])
  polyPath(ctx, dome)
  paint(ctx, { fill: INK, stroke: 10 })

  const fringe: Pt[] = [[220, 90]]
  const tips: Pt[] = [
    [206, 136],
    [192, 108],
    [178, 136],
    [164, 104],
    [148, 134],
    [134, 106],
    [116, 140],
    [102, 106],
    [86, 134],
    [72, 110],
    [56, 132],
    [42, 118],
  ]
  for (const [x, y] of tips) fringe.push([x + (rand() - 0.5) * 3, y + (rand() - 0.5) * 3])
  fringe.push([36, 90])
  sharpPath(ctx, fringe)
  paint(ctx, { fill: INK, stroke: 10 })
}

function drawHead(ctx: Ctx, rand: Rand) {
  // ears
  for (const [x, dir] of [
    [30, 1],
    [226, -1],
  ] as const) {
    blob(ctx, rand, x, 172, 18, 24, { fill: PAPER, stroke: 10 })
    sketchLine(ctx, rand, [[x - dir * 3, 164], [x + dir * 5, 174]], 7)
  }

  // V-line face, heavy outline
  polyPath(ctx, [
    [36, 118],
    [38, 172],
    [64, 214],
    [102, 238],
    [128, 243],
    [154, 238],
    [192, 214],
    [218, 172],
    [220, 118],
    [200, 54],
    [128, 40],
    [56, 54],
  ])
  paint(ctx, { fill: PAPER, stroke: 11 })

  drawHair(ctx, rand)

  // one loose strand on the forehead
  sketchLine(ctx, rand, [[124, 130], [118, 150]], 8)
  // (the nose is its own frame so it moves with the face layer — see drawNose)
}

/**
 * Bold hooked nose, drawn 4× bigger than on the head (part size 0.25 brings it back).
 * Separate from the head so it slides with the eyes/mouth when the head turns.
 */
function drawNose(ctx: Ctx, rand: Rand) {
  sketchLine(ctx, rand, [[112, 64], [144, 152], [80, 176]], 36)
}

/** Small almond eye white with a bold outline. */
function drawEyeOpen(ctx: Ctx) {
  polyPath(ctx, [
    [24, 132],
    [64, 98],
    [170, 94],
    [232, 120],
    [186, 164],
    [82, 166],
  ])
  paint(ctx, { fill: PAPER, stroke: 22 })
}

/** Big dark iris with a catch-light. */
function drawPupil(ctx: Ctx, rand: Rand) {
  blob(ctx, rand, 128, 128, 110, 110, { fill: INK, jitter: 0.02 })
  blob(ctx, rand, 96, 92, 26, 26, { fill: PAPER, jitter: 0.05 })
}

/** Upper lid: skin above a very heavy lash line with an outer flick — hides the top of the iris. */
function drawLid(ctx: Ctx, rand: Rand) {
  // paper starts well below the cell top so it never covers the fringe above the eye
  ctx.beginPath()
  ctx.moveTo(0, 80)
  ctx.lineTo(256, 80)
  ctx.lineTo(256, 112)
  ctx.lineTo(238, 116)
  ctx.quadraticCurveTo(176, 90, 120, 94)
  ctx.quadraticCurveTo(52, 98, 14, 134)
  ctx.lineTo(0, 134)
  ctx.closePath()
  paint(ctx, { fill: PAPER })
  sketchLine(ctx, rand, [[16, 136], [58, 100], [120, 92], [178, 90], [234, 114], [250, 94]], 40)
}

function drawEyeClosed(ctx: Ctx, rand: Rand) {
  sketchLine(ctx, rand, [[20, 116], [80, 156], [180, 156], [238, 114]], 34)
}

/** Thick angled brow — heavy inner end. */
function drawBrow(ctx: Ctx, rand: Rand) {
  polyPath(ctx, [
    [16, 116],
    [28, 84],
    [140, 92],
    [242, 120],
    [238, 154],
    [140, 140],
    [22, 148],
  ])
  paint(ctx, { fill: INK })
  sketchLine(ctx, rand, [[34, 116], [140, 118], [230, 138]], 8)
}

/** Default face: cocky lopsided smirk showing a row of teeth. */
function drawMouthIdle(ctx: Ctx, rand: Rand) {
  const mouth = () => {
    ctx.beginPath()
    ctx.moveTo(46, 130)
    ctx.quadraticCurveTo(130, 124, 226, 84)
    ctx.quadraticCurveTo(206, 176, 136, 180)
    ctx.quadraticCurveTo(76, 178, 46, 130)
    ctx.closePath()
  }
  mouth()
  paint(ctx, { fill: INK })
  teeth(ctx, rand, mouth, { y: 116, h: 26 }, [92, 126, 160, 192], 8)
  mouth()
  ctx.lineJoin = 'round'
  paint(ctx, { stroke: 20 })
}

/** Huge clenched grin, teeth top and bottom. */
function drawMouthHappy(ctx: Ctx, rand: Rand) {
  const mouth = () => {
    ctx.beginPath()
    ctx.moveTo(18, 92)
    ctx.quadraticCurveTo(128, 104, 238, 84)
    ctx.quadraticCurveTo(222, 226, 128, 228)
    ctx.quadraticCurveTo(34, 226, 18, 92)
    ctx.closePath()
  }
  mouth()
  paint(ctx, { fill: PAPER })
  ctx.save()
  mouth()
  ctx.clip()
  // bite line + tooth gaps
  sketchLine(ctx, rand, [[10, 154], [128, 162], [246, 148]], 10)
  for (const x of [62, 104, 146, 188]) sketchLine(ctx, rand, [[x, 80], [x + 4, 240]], 9)
  ctx.restore()
  mouth()
  ctx.lineJoin = 'round'
  paint(ctx, { stroke: 20 })
}

function drawMouthSurprised(ctx: Ctx, rand: Rand) {
  blob(ctx, rand, 128, 132, 40, 52, { fill: INK, stroke: 20, jitter: 0.06 })
}

function drawMouthSleepy(ctx: Ctx, rand: Rand) {
  sketchLine(ctx, rand, [[64, 132], [96, 116], [128, 138], [160, 116], [192, 132]], 18)
}

/** Pulled around by the face: crooked, wobbly frown. */
function drawMouthGrumpy(ctx: Ctx, rand: Rand) {
  sketchLine(ctx, rand, [[40, 176], [74, 136], [112, 124], [148, 138], [184, 126], [218, 168]], 20)
}

/** Squeezed shut, drawn for the left eye: a ">" pointing at the nose (mirrored → >_<). */
function drawEyeSqueeze(ctx: Ctx, rand: Rand) {
  sketchLine(ctx, rand, [[44, 64], [204, 124], [48, 188]], 30)
}

/** Neck + black crew-neck tee with a small accent print (hidden by default, see Mascot SHOW_BODY). */
function drawBody(ctx: Ctx, rand: Rand) {
  ctx.beginPath()
  ctx.moveTo(92, 0)
  ctx.lineTo(94, 130)
  ctx.lineTo(162, 130)
  ctx.lineTo(164, 0)
  ctx.closePath()
  paint(ctx, { fill: PAPER })
  sketchLine(ctx, rand, [[92, 0], [94, 118]], 10)
  sketchLine(ctx, rand, [[164, 0], [162, 118]], 10)

  ctx.beginPath()
  ctx.moveTo(14, 246)
  ctx.quadraticCurveTo(10, 150, 60, 130)
  ctx.lineTo(96, 110)
  ctx.quadraticCurveTo(128, 150, 160, 110)
  ctx.lineTo(196, 130)
  ctx.quadraticCurveTo(246, 150, 242, 246)
  ctx.quadraticCurveTo(128, 254, 14, 246)
  ctx.closePath()
  ctx.lineJoin = 'round'
  paint(ctx, { fill: INK, stroke: 10 })

  sketchLine(ctx, rand, [[98, 120], [128, 148], [158, 120]], 6, PAPER)
  polyPath(ctx, [
    [150, 178],
    [194, 174],
    [196, 196],
    [152, 200],
  ])
  paint(ctx, { fill: ACCENT })
}

/** Night form eye: wide almond full of accent glow, tiny paper spark, heavy lash, bags underneath. */
function drawEyeNight(ctx: Ctx, rand: Rand) {
  const almond = () =>
    polyPath(ctx, [
      [24, 128],
      [70, 88],
      [168, 84],
      [234, 116],
      [188, 168],
      [80, 170],
    ])
  almond()
  paint(ctx, { fill: ACCENT })
  blob(ctx, rand, 128, 124, 22, 22, { fill: PAPER, jitter: 0.08 })
  almond()
  paint(ctx, { stroke: 22 })
  // tired bags
  sketchLine(ctx, rand, [[56, 200], [128, 216], [206, 196]], 10)
  sketchLine(ctx, rand, [[86, 232], [140, 240], [184, 228]], 7)
}

/** Night form mouth: wide smirk, two fangs hanging over the lower lip. */
function drawMouthNight(ctx: Ctx, _rand: Rand) {
  const mouth = () => {
    ctx.beginPath()
    ctx.moveTo(30, 104)
    ctx.quadraticCurveTo(128, 120, 232, 82)
    ctx.quadraticCurveTo(204, 188, 128, 190)
    ctx.quadraticCurveTo(56, 186, 30, 104)
    ctx.closePath()
  }
  mouth()
  paint(ctx, { fill: INK })
  for (const x of [84, 160]) {
    sharpPath(ctx, [
      [x - 18, 104],
      [x + 18, 102],
      [x + 2, 164],
    ])
    paint(ctx, { fill: PAPER })
  }
  mouth()
  ctx.lineJoin = 'round'
  paint(ctx, { stroke: 20 })
}

const DRAWERS: Record<MascotFrame, (ctx: Ctx, rand: Rand) => void> = {
  head: drawHead,
  eyeOpen: drawEyeOpen,
  pupil: drawPupil,
  eyeClosed: drawEyeClosed,
  mouthIdle: drawMouthIdle,
  mouthHappy: drawMouthHappy,
  mouthSurprised: drawMouthSurprised,
  mouthSleepy: drawMouthSleepy,
  body: drawBody,
  brow: drawBrow,
  lid: drawLid,
  eyeNight: drawEyeNight,
  mouthNight: drawMouthNight,
  nose: drawNose,
  mouthGrumpy: drawMouthGrumpy,
  eyeSqueeze: drawEyeSqueeze,
}

/** Draws the placeholder sprite sheet. Replace with your own art (see contract above). */
export function drawPlaceholderMascotAtlas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = CELL * ATLAS_COLS
  canvas.height = CELL * ATLAS_ROWS
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas not supported')

  MASCOT_FRAMES.forEach((name, i) => {
    const col = i % ATLAS_COLS
    const row = Math.floor(i / ATLAS_COLS)
    ctx.save()
    ctx.translate(col * CELL, row * CELL)
    ctx.beginPath()
    ctx.rect(0, 0, CELL, CELL)
    ctx.clip()
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    DRAWERS[name](ctx, mulberry32(i * 977 + 13))
    ctx.restore()
  })

  return canvas
}
