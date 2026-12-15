uniform sampler2D uMap;
uniform float uScreenAspect; // displayed width / height of the screen
uniform float uMapAspect;    // width / height of the video or image
uniform float uRotate;       // 1 = phone turned landscape: counter-rotate so content stays upright
uniform float uContain;      // 1 = show the whole still image, 0 = fill the screen with video
uniform float uOpacity;

varying vec2 vUv;

void main() {
  // phone body is rotated -90° in landscape, so map local uv back to upright screen coords
  vec2 st = uRotate > 0.5 ? vec2(vUv.y, 1.0 - vUv.x) : vUv;

  float ratio = uScreenAspect / uMapAspect;
  vec2 scale = uContain > 0.5
    ? vec2(max(1.0, ratio), max(1.0, 1.0 / ratio))
    : vec2(min(1.0, ratio), min(1.0, 1.0 / ratio));
  vec2 uv = (st - 0.5) * scale + 0.5;

  vec3 color = vec3(0.008);
  if (all(greaterThanEqual(uv, vec2(0.0))) && all(lessThanEqual(uv, vec2(1.0)))) {
    color = texture2D(uMap, uv).rgb;
  }
  gl_FragColor = linearToOutputTexel(vec4(color, uOpacity));
}
