/**
 * Draws the checklist's circle on the graphics card. The line is the light: one
 * gradient along it, from deep blue at the start to almost white at the end.
 * Sizes are in CSS pixels.
 */

export const RING_RADIUS = 29;
export const RING_WIDTH = 4.5;
/** Wider than the ring, so the glow has room. */
export const CANVAS_SIZE = 92;

/** What the light looks like at one moment. Positions are in turns. */
export interface RingLook {
  /** Where the line ends. */
  head: number;
  /** Where the light is. It runs ahead of the line once the circle is full. */
  light: number;
  /** How far the brightness reaches back along the line. */
  stretch: number;
  /** 0 is a line with a bright end, 1 is an evenly lit ring. */
  even: number;
  /** Where the slow glimmer is between the start and the end, from 0 to 1. */
  drift: number;
}

const VERTEX = `
attribute vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

const FRAGMENT = `
precision highp float;
uniform float scale, head, light, stretch, even, drift;

const float SIZE = ${CANVAS_SIZE.toFixed(1)};
const float R = ${RING_RADIUS.toFixed(1)};
const float HALF = ${(RING_WIDTH / 2).toFixed(3)};
const float TURN = 6.2831853;
const float AROUND = TURN * R;

const vec3 TRACK = vec3(0.918, 0.949, 0.988);
const vec3 DEEP = vec3(0.106, 0.345, 0.855);
const vec3 BRAND = vec3(0.239, 0.533, 0.965);
const vec3 SKY = vec3(0.475, 0.741, 1.0);
const vec3 WHITE = vec3(0.965, 0.985, 1.0);
const vec3 GLOW = vec3(0.255, 0.565, 1.0);

vec2 onRing(float turn) {
  return R * vec2(sin(turn * TURN), cos(turn * TURN));
}

void main() {
  vec2 p = gl_FragCoord.xy / scale - SIZE * 0.5;
  float across = length(p) - R;
  float turn = fract(atan(p.x, p.y) / TURN + 1.0);
  float soft = 0.75 / scale;
  float isFull = step(0.9995, head);

  // Distance to the line, with round ends.
  float toHead = length(p - onRing(head));
  float toStart = length(p - onRing(0.0));
  float isOn = max(isFull, step(turn, head));
  float d = mix(min(toHead, toStart), abs(across), isOn) - HALF;
  float track = 1.0 - smoothstep(-soft, soft, abs(across) - HALF);
  float line = 1.0 - smoothstep(-soft, soft, d);

  // The round end lies over the start when the circle is about to close.
  vec2 onward = vec2(cos(head * TURN), -sin(head * TURN));
  float cap = (1.0 - isFull) * step(0.0, dot(p - onRing(head), onward))
    * (1.0 - smoothstep(-soft, soft, toHead - HALF));

  // Where this is along the line. Outside the line, the nearest end counts.
  float nearStart = smoothstep(-3.0, 3.0, toHead - toStart);
  float place = mix(mix(head, 0.0, nearStart), turn, isOn);
  place = mix(place, head, cap);

  // How far behind or in front of the light that is.
  float lag = mix(max(light - place, 0.0), fract(light - turn), isFull);
  float behind = lag * AROUND;
  float before = mix(1000.0, fract(turn - light) * AROUND, isFull);

  float reach = 5.0 + stretch * AROUND;
  float front = 2.0 + stretch * AROUND * 0.35;
  float near = max(exp(-behind / reach), exp(-before / front));
  float wide = max(exp(-behind / (reach * 2.6 + 10.0)),
    exp(-before / (front * 2.0 + 3.0)));
  float lit = 1.0 - even;

  // Slow light that drifts along the line and fades at both ends.
  float centre = mix(-0.15, 1.05, drift) * head;
  float gap = (place - centre) * AROUND;
  float glimmer = exp(-gap * gap / 130.0) * sin(drift * 3.14159) * lit;

  // Along: deep blue, our blue, sky. Across: brightest in the middle.
  float along = 1.0 - clamp(lag / min(max(light, 0.001), 1.0), 0.0, 1.0);
  vec3 body = mix(DEEP, BRAND, smoothstep(0.0, 0.62, along));
  body = mix(body, BRAND, even);
  float middle = 1.0 - smoothstep(0.0, HALF, mix(abs(across), toHead, cap));
  body = mix(body, SKY, clamp(wide * 0.85 * lit + glimmer * 0.5, 0.0, 1.0));
  float white = near * lit * (0.5 + 0.5 * middle) + glimmer * 0.38 * middle;
  body = mix(body, WHITE, clamp(white * 1.05, 0.0, 0.97));

  // Two thin layers that hug the line, strongest around the light.
  float away = max(d, 0.0);
  float aura = mix(max(wide, exp(-max(toHead - HALF, 0.0) / 7.0)), wide, isFull);
  float glow = 0.5 * exp(-away / 1.1) + 0.24 * exp(-away / 3.6);
  glow *= (0.1 + 0.9 * aura * lit) * smoothstep(0.0, 0.02, head);
  glow *= 1.0 - smoothstep(9.0, 14.0, away);

  float shown = line * smoothstep(0.0, 0.012, head);
  vec4 color = vec4(TRACK, 1.0) * track;
  color = mix(color, vec4(GLOW, 1.0), glow * (1.0 - shown));
  color = mix(color, vec4(body, 1.0), shown);
  gl_FragColor = color;
}`;

/**
 * Returns null where the browser can't draw it. Drawing returns false once the
 * browser has taken the graphics card away.
 */
export function createRingLight(
  canvas: HTMLCanvasElement,
): ((look: RingLook) => boolean) | null {
  const gl = canvas.getContext("webgl", { antialias: false });
  const program = gl?.createProgram();
  if (!gl || !program || gl.isContextLost()) return null;

  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  // One triangle that covers everything.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const place = (name: string) => gl.getUniformLocation(program, name);
  const places = {
    head: place("head"),
    light: place("light"),
    stretch: place("stretch"),
    even: place("even"),
    drift: place("drift"),
  };
  const scalePlace = place("scale");

  return (look) => {
    // More than one pixel for each also keeps the edges smooth.
    const scale = Math.max(2, Math.min(3, devicePixelRatio));
    const size = Math.round(CANVAS_SIZE * scale);
    if (canvas.width !== size) {
      canvas.width = size;
      canvas.height = size;
      gl.viewport(0, 0, size, size);
    }
    gl.uniform1f(scalePlace, scale);
    for (const [name, location] of Object.entries(places)) {
      gl.uniform1f(location, look[name as keyof RingLook]);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return !gl.isContextLost();
  };
}
