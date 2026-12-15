/**
 * Hand-drawn phone frame, portrait, 512 × 1024 (1 : 2). The screen area is a transparent hole —
 * the screen mesh sits behind it, so the frame's rounded inner corners clip the video for free.
 * Black = ink, white = paper (colored by the theme in the sprite shader).
 */
export const PHONE_CANVAS = { w: 512, h: 1024 }

/** Screen hole in canvas pixels — PhoneMockup derives the screen mesh size/position from this. */
export const PHONE_SCREEN = { x: 56, y: 72, w: 400, h: 880, radius: 44 }

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

export function drawPhoneFrame(): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = PHONE_CANVAS.w
  canvas.height = PHONE_CANVAS.h
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas not supported')
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.strokeStyle = '#000'
  ctx.fillStyle = '#000'

  // side buttons (behind the body)
  roundRect(ctx, 8, 230, 30, 70, 10)
  ctx.fill()
  roundRect(ctx, 8, 320, 30, 110, 10)
  ctx.fill()
  roundRect(ctx, 474, 280, 30, 150, 10)
  ctx.fill()

  // body
  roundRect(ctx, 26, 26, 460, 972, 78)
  ctx.fillStyle = '#fff'
  ctx.fill()
  ctx.lineWidth = 22
  ctx.stroke()

  // punch out the screen
  const s = PHONE_SCREEN
  ctx.save()
  ctx.globalCompositeOperation = 'destination-out'
  roundRect(ctx, s.x, s.y, s.w, s.h, s.radius)
  ctx.fill()
  ctx.restore()

  // screen bezel line
  roundRect(ctx, s.x, s.y, s.w, s.h, s.radius)
  ctx.lineWidth = 12
  ctx.stroke()

  // camera pill in the bezel, clear of the displayed image
  ctx.fillStyle = '#000'
  roundRect(ctx, 210, 48, 92, 13, 6.5)
  ctx.fill()

  // a little shine scribble on the body edge
  ctx.strokeStyle = '#000'
  ctx.lineWidth = 8
  ctx.beginPath()
  ctx.moveTo(470, 120)
  ctx.quadraticCurveTo(476, 160, 470, 200)
  ctx.stroke()

  return canvas
}
