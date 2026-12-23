#version 300 es
precision highp float;

uniform sampler2D heights;
uniform vec2 size;        // the map, in chart units
uniform vec2 resolution;  // the canvas, in pixels
uniform float time;
uniform float night;      // 0 is the day chart, 1 the night chart
uniform float flood;      // how far the sea stands above its usual level
uniform vec3 pointer;     // x, y, strength
uniform vec3 ripple;      // x, y, start time
uniform vec3 dayTints[11];
uniform vec3 nightTints[11];

out vec4 color;

const int COAST = 6;
const float LEVELS[10] = float[](-92., -68., -48., -32., -19., -9., 0., 4.5, 8.5, 12.);

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(
    mix(hash(i), hash(i + vec2(1, 0)), f.x),
    mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x),
    f.y
  ) * 2. - 1.;
}

float heightAt(vec2 p) {
  return texture(heights, p / size).r;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, resolution.y - gl_FragCoord.y) / resolution * size;
  float pixel = size.x / resolution.x;

  // The open sea drifts and swells under the pointer. Movement fades to nothing at the coast.
  float base = heightAt(p);
  float open = clamp(-base / 45., 0., 1.);
  float h = base;
  h += open * (noise(p * .011 + vec2(time * .055, time * .03)) * 7. + noise(p * .023 - vec2(time * .04, -time * .05)) * 3.);
  float toPointer = distance(p, pointer.xy);
  h += pointer.z * open * 13. * exp(-toPointer * toPointer / 9800.);
  float toRipple = distance(p, ripple.xy);
  float age = time - ripple.z;
  h += smoothstep(0., -6., base) * 4.5 * sin(toRipple * .11 - age * 5.) * exp(-toRipple / 130.) * exp(-age * 1.1) * step(0., age);
  h -= flood;

  // Tints between the contours
  float w = max(fwidth(h), 1e-4);
  vec3 c = mix(dayTints[0], nightTints[0], night);
  for (int i = 0; i < 10; i++) {
    c = mix(c, mix(dayTints[i + 1], nightTints[i + 1], night), smoothstep(-w * .6, w * .6, h - LEVELS[i]));
  }

  // Relief, lit from the northwest, or from the pointer when it is over the map
  vec2 slope = vec2(
    heightAt(p + vec2(3, 0)) - heightAt(p - vec2(3, 0)),
    heightAt(p + vec2(0, 3)) - heightAt(p - vec2(0, 3))
  ) / 6.;
  vec3 normal = normalize(vec3(-slope * .55, 1.));
  vec3 light = normalize(vec3(mix(vec2(-.6, -.7), clamp((pointer.xy - p) / 260., -1., 1.), pointer.z), 1.15));
  float shade = dot(normal, light) - light.z;
  c += shade * mix(.09, .14, night) * smoothstep(-20., 3., h);

  // Grid, on the water only
  vec3 seaLine = mix(vec3(.435, .62, .66), vec3(.30, .50, .56), night);
  vec3 landLine = mix(vec3(.63, .54, .29), vec3(.36, .33, .22), night);
  vec3 coastLine = mix(vec3(.09, .196, .235), vec3(.96, .94, .84), night);
  vec2 cell = abs(fract(p / 120. + vec2(.33, .04)) - .5);
  float grid = 1. - smoothstep(.2 * pixel, 1.05 * pixel, min(.5 - cell.x, .5 - cell.y) * 120.);
  c = mix(c, seaLine, grid * .32 * step(h, 0.));

  // Contour lines, with the coast drawn heaviest
  for (int i = 0; i < 10; i++) {
    bool coast = i == COAST;
    float scale = max(1., .62 / pixel);
    float distanceToLine = abs(h - LEVELS[i]) / w;
    float width = (coast ? .75 : .12) * scale;
    float line = 1. - smoothstep(width, width + .85, distanceToLine);
    float strength = coast ? 1. : i < COAST ? .8 : .22;
    c = mix(c, i < COAST ? seaLine : coast ? coastLine : landLine, line * strength * step(w, 6.));
  }

  // At night the pointer carries a little light
  c += night * pointer.z * .05 * exp(-toPointer * toPointer / 40000.);
  color = vec4(c, 1);
}
