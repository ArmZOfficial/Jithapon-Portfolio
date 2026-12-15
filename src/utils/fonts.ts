/** The hand-lettering font (self-hosted via @fontsource/permanent-marker, Apache 2.0). */
export const MARKER_FONT = 'Permanent Marker'

/** The calmer title font: a soft serif (self-hosted via @fontsource/fraunces, OFL). */
export const TITLE_FONT = 'Fraunces'

/**
 * Resolves once the fonts are usable (or failed — then fallbacks are used).
 * Canvas text and SplitText both need real font metrics, so wait for this before drawing/splitting.
 */
export const markerFontReady: Promise<void> = Promise.all([
  document.fonts.load(`64px "${MARKER_FONT}"`),
  document.fonts.load(`600 64px "${TITLE_FONT}"`),
  document.fonts.load(`italic 400 64px "${TITLE_FONT}"`),
])
  .then(() => undefined)
  .catch(() => undefined)
