uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uHover;
uniform float uBoilFps;

// theme tile sweep (shared with every sprite — see src/webgl/themeSpill.ts)
uniform vec3 uBg;
uniform vec3 uBgPrev;
uniform vec3 uInk;
uniform vec3 uInkPrev;
uniform float uSpill;
uniform vec2 uSpillOrigin;
uniform float uSpillMax;

// press-and-hold sweep: the other theme, only while the background is held
uniform float uHold;
uniform vec2 uHoldOrigin;
uniform float uHoldMax;
uniform vec3 uHoldBg;
uniform vec3 uHoldInk;
uniform vec3 uHoldAccent;

varying vec2 vUv;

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

// ── tile sweep: rounded tiles spread out from the origin; each tile flickers in as a
//    pixel stipple, turns solid, then the gaps close. Returns 1 where the sweep has arrived.
//    Used for the theme change and the press-and-hold. KEEP IN SYNC with sprite.frag.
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
  // rounded square inside the cell (4px gap, 9px corners)
  vec2 q = abs(p - center) - (SPILL_CELL * 0.5 - 4.0 - 9.0);
  float box = length(max(q, 0.0)) - 9.0;
  float inTile = step(box, 0.0);
  // stipple density ramps up, then the tile goes solid; 3px "pixels" re-rolled on boil frames
  float density = smoothstep(0.0, 0.55, k);
  float stipple = step(hash(floor(p / 3.0) + frame * 0.73), density);
  float solid = step(0.55, k);
  return inTile * max(stipple, solid);
}

void main() {
  // pixel position, origin center, y up — same space as uMouse and the sprites' world space
  vec2 p = (vUv - 0.5) * uResolution;

  // "line boil": time advances in steps, like hand-drawn animation on twos/threes
  float frame = floor(uTime * uBoilFps);

  float inside = tileSweep(p, frame, uSpill, uSpillOrigin, uSpillMax);
  vec3 bg = mix(uBgPrev, uBg, inside);
  vec3 ink = mix(uInkPrev, uInk, inside);

  // press-and-hold: the other theme sweeps in, with little + marks on the grid corners
  float held = tileSweep(p, frame, uHold, uHoldOrigin, uHoldMax);
  bg = mix(bg, uHoldBg, held);
  ink = mix(ink, uHoldInk, held);
  vec2 corner = abs(p - floor(p / SPILL_CELL + 0.5) * SPILL_CELL);
  float plus = max(step(corner.x, 1.2) * step(corner.y, 5.0), step(corner.y, 1.2) * step(corner.x, 5.0));

  // ── hover ring (only while a project is hovered) ──
  vec2 d = p - uMouse;
  float dist = length(d);
  vec2 dir = normalize(d + 1e-4);
  float wobble = noise(dir * 2.5 + vec2(frame * 7.13, frame * 3.71)) - 0.5;
  float r = mix(46.0, 120.0, uHover) + wobble * 12.0;
  float ring = (1.0 - smoothstep(1.2, 2.6, abs(dist - r))) * uHover;
  float fill = (1.0 - smoothstep(r - 1.0, r + 1.0, dist)) * uHover * 0.15;

  float grain = (hash(floor(gl_FragCoord.xy) + frame) - 0.5) * 0.05;

  // add grain in (approx.) gamma space so it's equally subtle on light and dark backgrounds
  vec3 col = pow(max(pow(bg, vec3(1.0 / 2.2)) + grain, 0.0), vec3(2.2));
  col = mix(col, ink, max(ring, fill));
  col = mix(col, uHoldAccent, plus * held);

  // uniforms are linear (three.js color management) → convert to the renderer's output space
  gl_FragColor = linearToOutputTexel(vec4(col, 1.0));
}
