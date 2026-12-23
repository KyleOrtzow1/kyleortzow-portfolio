// The sea chart. The name is stored as a height field (tools/chart), and a shader draws
// depth contours over it every frame, so the water can move while the land stays put.
import fields from '../data/chart.json';
import vertexSource from './chart.vert?raw';
import fragmentSource from './chart.frag?raw';
import { isStill, setStill, onStillChange } from './motion.js';

const DAY = ['#e8f2f2', '#dcebec', '#d0e4e6', '#c3dcdf', '#b5d3d7', '#a6c9cf', '#96bec5', '#fcfaee', '#f8f3dc', '#f3ebc6', '#eee3b2'];
const NIGHT = ['#10232b', '#132a33', '#17323c', '#1c3c47', '#234955', '#2c5865', '#386a78', '#c9c4a8', '#d8d2b2', '#e5debd', '#f1ebcf'];
/** Heights where one tint gives way to the next. The coast is 0. The shader has the same list. */
const LEVELS = [-92, -68, -48, -32, -19, -9, 0, 4.5, 8.5, 12];
const SURVEY_SECONDS = 2.6;

const root = document.documentElement;
const map = document.getElementById('map');
let canvas = map.querySelector('canvas');
const narrow = matchMedia('(max-width: 700px)');

const now = () => performance.now() / 1000;
const isNight = () => root.dataset.chart === 'night';
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

let kind = '';
let heights = null;
let gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
let uniforms = {};

let frame = 0;
let visible = true;
let clock = 0;
let last = 0;
let surveyStart = 0;
let night = isNight() ? 1 : 0;
let ripple = [0, 0, -99];
const pointer = [0, 0, 0];
let pointerTarget = [0, 0, 0];

/* Loading */

async function loadField(name) {
  const { w, h } = fields[name];
  const response = await fetch(`/chart/${name}.field`);
  if (!response.ok) throw new Error(`Chart data: ${response.status}`);
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
  const deltas = new Int16Array(await new Response(stream).arrayBuffer());
  const width = w / 2;
  const height = h / 2;
  const data = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    let sum = 0;
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      sum += deltas[i];
      data[i] = sum / 200;
    }
  }
  return { data, width, height };
}

async function choose() {
  const next = narrow.matches ? 'tall' : 'wide';
  if (next === kind) return;
  kind = next;
  const loaded = await loadField(next);
  if (next !== kind) return;
  const first = !heights;
  heights = loaded;
  if (first) surveyStart = now();
  if (gl) {
    upload();
    resize();
  } else {
    drawFlat();
  }
}

/* WebGL */

function compile() {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexSource],
    [gl.FRAGMENT_SHADER, fragmentSource],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
  gl.useProgram(program);

  // One triangle that covers the canvas.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);

  uniforms = {};
  for (const name of ['size', 'resolution', 'time', 'night', 'flood', 'pointer', 'ripple', 'dayTints', 'nightTints']) {
    uniforms[name] = gl.getUniformLocation(program, name);
  }
  gl.uniform3fv(uniforms.dayTints, DAY.flatMap(rgb));
  gl.uniform3fv(uniforms.nightTints, NIGHT.flatMap(rgb));
  return true;
}

function upload() {
  const { data, width, height } = heights;
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, width, height, 0, gl.RED, gl.FLOAT, data);
}

function resize() {
  if (!gl) return;
  const density = Math.min(devicePixelRatio || 1, 2);
  const width = Math.round(map.clientWidth * density);
  const height = Math.round(map.clientHeight * density);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);
  }
  wake();
}

function draw() {
  frame = 0;
  if (!heights || !gl) return;
  const still = isStill();
  const time = now();
  const dt = Math.min(0.1, time - last);
  last = time;
  if (!still) clock += dt;

  const wanted = isNight() ? 1 : 0;
  night += (wanted - night) * (still ? 1 : 1 - Math.exp(-dt * 4.5));
  if (Math.abs(wanted - night) < 0.003) night = wanted;

  const ease = still ? 1 : 1 - Math.exp(-dt * 5);
  for (let i = 0; i < 3; i++) pointer[i] += (pointerTarget[i] - pointer[i]) * ease;

  // The survey: the sea starts high and drains until the name surfaces.
  const surveyed = still ? 1 : Math.min(1, (time - surveyStart) / SURVEY_SECONDS);
  const flood = 22 * (1 - surveyed) ** 3;

  const { w, h } = fields[kind];
  gl.uniform2f(uniforms.size, w, h);
  gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
  gl.uniform1f(uniforms.time, clock);
  gl.uniform1f(uniforms.night, night);
  gl.uniform1f(uniforms.flood, flood);
  gl.uniform3f(uniforms.pointer, ...pointer);
  gl.uniform3f(uniforms.ripple, ripple[0], ripple[1], clock - (time - ripple[2]));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (visible && !still) frame = requestAnimationFrame(draw);
}

function wake() {
  if (!frame) frame = requestAnimationFrame(draw);
}

/** Without WebGL, the tints are drawn once and don't move. */
function drawFlat() {
  if (!heights) return;
  const { data, width, height } = heights;
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  const image = context.createImageData(width, height);
  const tints = (isNight() ? NIGHT : DAY).map((hex) => rgb(hex).map((c) => c * 255));
  data.forEach((value, i) => {
    let band = 0;
    while (band < LEVELS.length && value > LEVELS[band]) band++;
    image.data.set([...tints[band], 255], i * 4);
  });
  context.putImageData(image, 0, 0);
}

/* Interaction */

const toMap = (event) => {
  const box = canvas.getBoundingClientRect();
  const { w, h } = fields[kind];
  return [((event.clientX - box.left) / box.width) * w, ((event.clientY - box.top) / box.height) * h];
};

const startRipple = (x, y) => {
  if (isStill()) return;
  ripple = [x, y, now()];
  wake();
};

map.addEventListener('pointermove', (event) => {
  if (isStill()) return;
  const [x, y] = toMap(event);
  if (pointerTarget[2] === 0) {
    pointer[0] = x;
    pointer[1] = y;
  }
  pointerTarget = [x, y, 1];
  wake();
});
map.addEventListener('pointerleave', () => {
  pointerTarget[2] = 0;
  wake();
});
map.addEventListener('pointerdown', (event) => {
  if (event.target === canvas) startRipple(...toMap(event));
});
for (const place of map.querySelectorAll('.place')) {
  const wave = () => startRipple(Number(place.dataset.x), Number(place.dataset.y));
  place.addEventListener('mouseenter', wave);
  place.addEventListener('focus', wave);
}

const again = document.getElementById('survey');
const hold = document.getElementById('hold');
const syncHold = () => {
  hold.textContent = isStill() ? 'Resume motion' : 'Pause motion';
};
again.addEventListener('click', () => {
  if (isStill()) setStill(false);
  surveyStart = now();
  wake();
});
hold.addEventListener('click', () => setStill(!isStill()));
onStillChange(() => {
  syncHold();
  // A paused map also lets go of the pointer and of any ripple under way.
  pointerTarget[2] = 0;
  ripple = [0, 0, -99];
  last = now();
  wake();
});
syncHold();

/* Start */

if (gl && !compile()) {
  // A canvas can't change context type, so the flat drawing needs a fresh one.
  gl = null;
  const fresh = canvas.cloneNode();
  canvas.replaceWith(fresh);
  canvas = fresh;
}
if (!gl) document.getElementById('chart-controls').hidden = true;

canvas.addEventListener('webglcontextlost', (event) => event.preventDefault());
canvas.addEventListener('webglcontextrestored', () => {
  if (compile() && heights) {
    upload();
    gl.viewport(0, 0, canvas.width, canvas.height);
    wake();
  }
});

new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (visible) wake();
}).observe(map);
new ResizeObserver(resize).observe(map);
new MutationObserver(() => (gl ? wake() : drawFlat())).observe(root, { attributeFilter: ['data-chart'] });

const start = () =>
  choose().catch((error) => {
    // The name still has to be there if the chart can't load.
    console.error(error);
    kind = '';
    if (heights || map.querySelector('.fallback')) return;
    const name = document.createElement('p');
    name.className = 'fallback';
    name.textContent = map.querySelector('h1').textContent;
    map.append(name);
  });
narrow.addEventListener('change', start);
start();
