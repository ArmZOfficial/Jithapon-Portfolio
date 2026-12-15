import type { Theme } from '@/stores/app'

export interface Palette {
  bg: string
  ink: string
  muted: string
  /** fill color of the hand-drawn mascot (white areas of the sprite sheet) */
  paper: string
  /** accent areas of the sprite sheet (pure blue pixels), e.g. the tie */
  accent: string
  /** the side panel is an inverted card: its background, text and secondary text */
  card: string
  cardInk: string
  cardMuted: string
  /** screenshots in the panel are printed in this ink until hovered (multiplied over grayscale) */
  tint: string
}

// TODO: เปลี่ยนเป็นสีของคุณ — ใช้ทั้ง CSS และ shader จากที่เดียว
export const palettes: Record<Theme, Palette> = {
  light: {
    bg: '#FFD23F',
    ink: '#151515',
    muted: '#5E5326',
    paper: '#FFFDF5',
    accent: '#6A2FD1',
    // the panel is a sheet of paper on the yellow desk
    card: '#FFFDF5',
    cardInk: '#151515',
    cardMuted: '#6B6046',
    tint: '#FFD23F',
  },
  dark: {
    bg: '#151515',
    ink: '#F4F1EA',
    muted: '#9A968C',
    paper: '#262626',
    accent: '#9B6BFF',
    // a sheet of black paper with chalky white ink (outline + offset shadow read as chalk lines)
    card: '#1E1E1E',
    cardInk: '#F4F1EA',
    cardMuted: '#A8A398',
    tint: '#B794FF',
  },
}
