varying vec2 vUv;
varying vec2 vWorld; // px, origin center, y up — same space as the background

void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xy;
  gl_Position = projectionMatrix * viewMatrix * world;
}
