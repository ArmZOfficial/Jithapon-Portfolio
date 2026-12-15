uniform sampler2D uMap;
uniform vec4 uFrame;        // atlas rect: xy = offset, zw = size (UV space)
uniform float uTime;
uniform float uBoilFps;     // 0 = no boil (reduced motion)
uniform float uBoilAmount;  // distortion strength in frame-local UV
uniform float uSeed;
uniform float uOpacity;
uniform float uRough;       // 0 = clean vector edges, ~0.4 = crunchy dry-marker edges
uniform float uReveal;      // 0..1 write-on wipe, left → right (1 = fully drawn)

// theme colors + ink spill (shared with the background — see src/webgl/themeSpill.ts)
uniform vec3 uInk;
uniform vec3 uInkPrev;
uniform vec3 uPaper;
uniform vec3 uPaperPrev;
uniform vec3 uAccent;
uniform vec3 uAccentPrev;
uniform float uSpill;
uniform vec2 uSpillOrigin;
uniform float uSpillMax;
uniform float uHold;
uniform vec2 uHoldOrigin;
uniform float uHoldMax;
uniform vec3 uHoldInk;
uniform vec3 uHoldPaper;
uniform vec3 uHoldAccent;

varying vec2 vUv;
varying vec2 vWorld;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

// Tile sweep — 1 where the sweep has arrived. KEEP IN SYNC with background.frag.
const float SPILL_CELL = 56.0;
const float SPILL_BAND = 260.0;
float tileSweep(vec2 p, float frame, float progress, vec2 origin, float maxDist) {
  if (progress >= 0.999) return 1.0;
  if (progress <= 0.001) return 0.0;
  vec2 cell = floor(p / SPILL_CELL);
  vec2 center = (cell + 0.5) * SPILL_CELL;
  float arrive = length(center - origin) + (hash(cell + 7.1) - 0.5) * 180.0;
  float front = progress * (maxDist + 240.0 + SPILL_BAND) - 120.0;
  float k = clamp((front - arrive) / SPILL_BAND, 0.0, 1.0);
  if (k >= 1.0) return 1.0;
  if (k <= 0.0) return 0.0;
  vec2 q = abs(p - center) - (SPILL_CELL * 0.5 - 4.0 - 9.0);
  float box = length(max(q, 0.0)) - 9.0;
  float inTile = step(box, 0.0);
  float density = smoothstep(0.0, 0.55, k);
  float stipple = step(hash(floor(p / 3.0) + frame * 0.73), density);
  float solid = step(0.55, k);
  return inTile * max(stipple, solid);
}

void main() {
  // write-on: reveal left → right with a ragged, hand-drawn edge (never clips when uReveal = 1)
  float revealEdge = uReveal * 1.2 - noise(vec2(vUv.y * 9.0, uSeed)) * 0.2;
  if (vUv.x > revealEdge) discard;

  // Line boil: a low-frequency warp whose pattern jumps to a new value each "drawing" frame.
  float frame = floor(uTime * uBoilFps);
  vec2 q = vUv * 5.0 + uSeed;
  vec2 warp = vec2(
    noise(q + frame * vec2(3.17, 1.93)),
    noise(q + frame * vec2(2.11, 4.07) + 17.0)
  ) - 0.5;

  // stay inside this cell so neighbouring frames never bleed in
  vec2 uv = clamp(vUv + warp * uBoilAmount, 0.002, 0.998);
  vec4 tex = texture2D(uMap, uFrame.xy + uv * uFrame.zw);

  // Dry-marker texture: push soft (anti-aliased) edges through a noisy threshold,
  // so every outline and every ink/paper border gets a crunchy, uneven edge.
  vec2 g = vUv * 90.0 + uSeed * 3.1 + frame * 11.7;
  float grit = noise(g) * 0.65 + noise(g * 2.7) * 0.35 - 0.5;
  float a = smoothstep(0.42, 0.58, tex.a + grit * uRough);
  float paper = smoothstep(0.38, 0.62, tex.r + grit * uRough * 0.8);

  // sheet convention: black = ink, white = paper, pure blue = accent; real colors come from the theme
  float inside = tileSweep(vWorld, frame, uSpill, uSpillOrigin, uSpillMax);
  vec3 ink = mix(uInkPrev, uInk, inside);
  vec3 paperCol = mix(uPaperPrev, uPaper, inside);
  vec3 accent = mix(uAccentPrev, uAccent, inside);
  float held = tileSweep(vWorld, frame, uHold, uHoldOrigin, uHoldMax);
  ink = mix(ink, uHoldInk, held);
  paperCol = mix(paperCol, uHoldPaper, held);
  accent = mix(accent, uHoldAccent, held);
  vec3 col = mix(ink, paperCol, paper);
  col = mix(col, accent, clamp(tex.b - tex.r, 0.0, 1.0));
  float alpha = a * uOpacity;
  if (alpha < 0.01) discard;

  gl_FragColor = linearToOutputTexel(vec4(col, alpha));
}
