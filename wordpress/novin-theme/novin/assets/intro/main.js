import { INTRO_VERTEX_SHADER, INTRO_FRAGMENT_SHADER } from './introShader.js';
import { drawGreenScreenEmblem } from './faravahar.js';

/* ------------------------------------------------------------------ config */
const SCENES = [
  { src: 'images/gate-night.webp' },
  { src: 'images/gate-dusk.webp', depth: 'images/gate-depth.webp' },
  { src: 'images/palace-passage.webp' },
  { src: 'images/palace-hall.webp' },
  { src: 'images/palace-throne.webp' },
];

const STAGES = [
  { from: 0, to: 0.085, text: 'دو هزار و پانصد سال پیش، در سرزمینی که امروز جنوب ایران است، شهری با شکوهِ حیرت‌انگیز برپا بود.' },
  { from: 0.09, to: 0.175, text: 'این شهر به دست پادشاهان توانمند ساخته شد و پایتخت تشریفاتیِ شاهنشاهی هخامنشی، بزرگ‌ترین امپراتوری روزگار خود، بود.' },
  { from: 0.18, to: 0.255, text: 'امروز، ما آن را تخت جمشید می‌شناسیم.' },
  { from: 0.275, to: 0.35, kind: 'presents' },
  { from: 0.37, to: 0.47, kind: 'title' },
  { from: 0.5, to: 0.585, text: 'از دروازهٔ ملل می‌گذریم؛ سنگ‌نگاره‌های دو سوی راه، فرستادگان سرزمین‌ها را در برابر ما زنده می‌کنند.' },
  { from: 0.59, to: 0.675, text: 'ستون‌های بلندِ آپادانا سر بر آسمان می‌سایند؛ جنگلی از سنگ که سقفِ بارگاه شاهان را بر دوش می‌کشد.' },
  { from: 0.68, to: 0.765, text: 'در تالار بار، پلکان‌های کوتاه به تختِ شاه می‌رسند و نورِ سپیده بر سنگ‌نوشته‌ها می‌لغزد.' },
  { from: 0.8, to: 0.985, kind: 'final' },
];

const FINAL_LINE = 'اینک، از دل تاریخ، به امروز می‌رسیم.';
const STOPS = [[0, 0.5], [0.5, 1], [0.59, 2], [0.68, 3], [0.78, 4]];

const params = new URLSearchParams(window.location.search);
const REDIRECT = params.get('redirect') || '/';
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const smooth = (t) => t * t * (3 - 2 * t);

function windowOpacity(progress, from, to, fade = 0.028) {
  if (progress < from || progress > to) return 0;
  const fadeIn = from <= 0 ? 1 : Math.min(1, (progress - from) / fade);
  const fadeOut = to >= 1 ? 1 : Math.min(1, (to - progress) / fade);
  return Math.max(0, Math.min(fadeIn, fadeOut));
}

function sceneJourney(progress) {
  if (progress <= STOPS[0][0]) return STOPS[0][1];
  for (let index = 1; index < STOPS.length; index += 1) {
    const [fromP, fromJ] = STOPS[index - 1];
    const [toP, toJ] = STOPS[index];
    if (progress <= toP) return fromJ + (toJ - fromJ) * smooth((progress - fromP) / (toP - fromP || 1));
  }
  return STOPS[STOPS.length - 1][1];
}

const scenePush = (progress) => 0.55 * (sceneJourney(progress) / (SCENES.length - 1));

/* -------------------------------------------------------------------- dom */
/* The emblem ring that fills while the artwork is prepared. */
const SCALLOPS = 36;
const LOADER_ARC = 2 * Math.PI * 50;

function scallopPath(radius, bulge) {
  const points = [];
  for (let i = 0; i < SCALLOPS; i += 1) {
    const angle = (i / SCALLOPS) * Math.PI * 2 - Math.PI / 2;
    points.push([100 + Math.cos(angle) * radius, 100 + Math.sin(angle) * radius]);
  }
  const chord = Math.hypot(points[1][0] - points[0][0], points[1][1] - points[0][1]);
  const r = (chord / 2) * bulge;
  let d = `M${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`;
  for (let i = 1; i <= SCALLOPS; i += 1) {
    const p = points[i % SCALLOPS];
    d += ` A${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
  }
  return `${d} Z`;
}

function loaderEmblemSvg() {
  return `<svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
    <path d="${scallopPath(86, 1.12)}" stroke="currentColor" stroke-width="0.9" opacity="0.8"/>
    <path d="${scallopPath(66, 1.1)}" stroke="currentColor" stroke-width="0.6" opacity="0.4"/>
    <circle cx="100" cy="100" r="50" stroke="currentColor" stroke-width="0.6" opacity="0.16"/>
    <circle class="intro-loader-arc" cx="100" cy="100" r="50" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="${LOADER_ARC}" stroke-dashoffset="${LOADER_ARC}" transform="rotate(-90 100 100)"/>
  </svg>`;
}

const root = document.getElementById('novin-intro');
root.innerHTML = `
  <div class="intro-shell">
    <div class="intro-backdrop">
      <canvas class="intro-canvas"></canvas>
      <div class="intro-scrim"></div>
      <div class="intro-veil"></div>
    </div>
    <div class="intro-topbar">
      <div class="intro-topbar-actions">
        <button type="button" class="intro-icon-button" data-sound aria-label="روشن کردن صدا">♪</button>
        <button type="button" class="intro-icon-button" data-skip aria-label="رد کردن تجربه سینمایی">✕</button>
      </div>
      <span class="intro-brand">کانون نوین</span>
      <span class="intro-topbar-spacer"></span>
    </div>
    <div class="intro-track"><div class="intro-sticky"></div></div>
    <div class="intro-loader"><span class="intro-loader-brand">کانون نوین</span><div class="intro-loader-emblem">${loaderEmblemSvg()}<span class="intro-loader-num">۰</span></div><p class="intro-loader-note">بهترین تجربه با صدا</p></div>
  </div>`;

const shell = root.querySelector('.intro-shell');
const sticky = root.querySelector('.intro-sticky');
const canvas = root.querySelector('.intro-canvas');
const veil = root.querySelector('.intro-veil');
const loader = root.querySelector('.intro-loader');
const loaderNum = root.querySelector('.intro-loader-num');
const loaderArc = root.querySelector('.intro-loader-arc');
const loadStart = performance.now();
let loadPct = 0;
let loadDone = false;

function paintLoader() {
  if (loaderNum) loaderNum.textContent = Math.round(loadPct * 100).toLocaleString('fa-IR');
  if (loaderArc) loaderArc.style.strokeDashoffset = String(LOADER_ARC * (1 - loadPct));
}

function finishLoader() {
  loadDone = true;
  loadPct = 1;
  paintLoader();
  loader.style.opacity = '0';
}

function tickLoader(now) {
  if (loadDone) return;
  loadPct = Math.min(0.92, (now - loadStart) / 1700);
  paintLoader();
  requestAnimationFrame(tickLoader);
}
requestAnimationFrame(tickLoader);
window.setTimeout(finishLoader, 4200);

const nodes = STAGES.map((stage) => {
  const element = document.createElement('div');
  element.className = 'intro-stage';
  if (stage.kind === 'presents') {
    element.innerHTML = `<div class="intro-presents"><p class="intro-presents-label">کانون نوین تقدیم می‌کند</p></div>`;
  } else if (stage.kind === 'title') {
    element.innerHTML = `<div class="intro-lockup"><h1 class="intro-wordmark">کانون نوین</h1><p class="intro-wordmark-suffix">بازآفرینی فرهنگ</p><button type="button" class="intro-enter" data-enter>ورود</button></div>`;
  } else if (stage.kind === 'final') {
    element.innerHTML = `<div class="intro-final">
      <div class="intro-emblem-wrap"><span class="intro-emblem-glow"></span><canvas class="intro-emblem"></canvas></div>
      <p class="intro-final-line">${FINAL_LINE}</p>
      <h2 class="intro-wordmark intro-final-mark">کانون نوین</h2>
      <button type="button" class="intro-enter intro-enter-wide" data-enter>ورود به سایت</button>
    </div>`;
  } else {
    element.innerHTML = `<p class="intro-line">${stage.text}</p>`;
  }
  sticky.appendChild(element);
  return element;
});

const emblemCanvas = root.querySelector('.intro-emblem');

/* --------------------------------------------------------------- backdrop */
function depthCanvasFrom(image) {
  const width = 160;
  const height = Math.max(1, Math.round((image.naturalHeight / image.naturalWidth) * width));
  const canvasEl = document.createElement('canvas');
  canvasEl.width = width;
  canvasEl.height = height;
  const ctx = canvasEl.getContext('2d');
  ctx.filter = 'blur(2px)';
  ctx.drawImage(image, 0, 0, width, height);
  ctx.filter = 'none';
  const pixels = ctx.getImageData(0, 0, width, height);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const luma = (0.299 * pixels.data[i] + 0.587 * pixels.data[i + 1] + 0.114 * pixels.data[i + 2]) / 255;
    const value = Math.round(Math.pow(luma, 0.8) * 255);
    pixels.data[i] = value;
    pixels.data[i + 1] = value;
    pixels.data[i + 2] = value;
  }
  ctx.putImageData(pixels, 0, 0);
  return canvasEl;
}

function createBackdrop(target) {
  const gl = target.getContext('webgl', { alpha: false, antialias: false });
  if (!gl) return null;

  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
    return shader;
  };

  const vertexShader = compile(gl.VERTEX_SHADER, INTRO_VERTEX_SHADER);
  const fragmentShader = compile(gl.FRAGMENT_SHADER, INTRO_FRAGMENT_SHADER);
  const program = vertexShader && fragmentShader && gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
    -1, -1, 0, 0, 0, 1, -1, 0, 1, 0, -1, 1, 0, 0, 1,
    -1, 1, 0, 0, 1, 1, -1, 0, 1, 0, 1, 1, 0, 1, 1,
  ]), gl.STATIC_DRAW);

  const aPos = gl.getAttribLocation(program, 'aPos');
  const aUV = gl.getAttribLocation(program, 'aUV0');
  const uStart = gl.getUniformLocation(program, '_Start');
  const uEnd = gl.getUniformLocation(program, '_End');
  const uDepth = gl.getUniformLocation(program, '_Depth');
  const uProgress = gl.getUniformLocation(program, '_Progress');
  const uGlobal = gl.getUniformLocation(program, '_Global');
  const uPush = gl.getUniformLocation(program, '_Push');
  const uTime = gl.getUniformLocation(program, '_Time');
  const uFrame = gl.getUniformLocation(program, '_Frame');
  const uAspect = gl.getUniformLocation(program, '_AspectRatio');
  const uTextureAspect = gl.getUniformLocation(program, '_TextureAspect');

  const makeTexture = () => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 22, 26, 255]));
    return texture;
  };

  const upload = (texture, source) => {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  };

  const colorTextures = SCENES.map(() => makeTexture());
  const depthTextures = SCENES.map(() => makeTexture());

  SCENES.forEach((scene, index) => {
    const image = new Image();
    image.onload = () => {
      upload(colorTextures[index], image);
      if (scene.depth) {
        const depthImage = new Image();
        depthImage.onload = () => upload(depthTextures[index], depthImage);
        depthImage.onerror = () => upload(depthTextures[index], depthCanvasFrom(image));
        depthImage.src = scene.depth;
      } else {
        upload(depthTextures[index], depthCanvasFrom(image));
      }
      if (index === 0) finishLoader();
    };
    image.src = scene.src;
  });

  let frame = 0;
  const state = { journey: 0, push: 0 };

  const render = (now) => {
    const width = target.clientWidth;
    const height = target.clientHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (target.width !== Math.round(width * dpr) || target.height !== Math.round(height * dpr)) {
      target.width = Math.round(width * dpr);
      target.height = Math.round(height * dpr);
    }

    const position = clamp(state.journey, 0, SCENES.length - 1);
    const index = Math.min(SCENES.length - 2, Math.floor(position));
    const local = clamp(position - index);

    gl.viewport(0, 0, target.width, target.height);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(aUV);
    gl.vertexAttribPointer(aUV, 2, gl.FLOAT, false, 20, 12);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, colorTextures[index]);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, colorTextures[index + 1]);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, depthTextures[index + 1]);

    gl.uniform1i(uStart, 0);
    gl.uniform1i(uEnd, 1);
    gl.uniform1i(uDepth, 2);
    gl.uniform1f(uProgress, local);
    gl.uniform1f(uGlobal, position / (SCENES.length - 1));
    gl.uniform1f(uPush, state.push);
    gl.uniform1f(uTime, now / 1000);
    gl.uniform1f(uFrame, frame);
    gl.uniform1f(uAspect, width / Math.max(height, 1));
    gl.uniform1f(uTextureAspect, 1);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
    frame += 1;
    requestAnimationFrame(render);
  };
  requestAnimationFrame(render);

  return {
    set(journey, push) {
      state.journey = journey;
      state.push = push;
    },
  };
}

/* ---------------------------------------------------------------- emblem */
function createEmblem(target) {
  const gl = target.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
  if (!gl) return { set() {} };

  const vertexSource = `attribute vec3 aPos; attribute vec2 aUV0; varying vec2 vUV;
    void main(void) { vUV = vec2(aUV0.x, 1.0 - aUV0.y); gl_Position = vec4(aPos, 1.0); }`;
  const fragmentSource = `precision mediump float;
    uniform sampler2D _Tex; uniform float _Time; uniform float _Opacity; varying vec2 vUV;
    void main(void) {
      vec2 uv = vUV + vec2(0.0, sin(_Time * 0.7) * 0.0035);
      vec3 colour = texture2D(_Tex, uv).rgb;
      float green = colour.g - max(colour.r, colour.b);
      float alpha = 1.0 - smoothstep(0.05, 0.22, green);
      vec3 keyed = vec3(colour.r, min(colour.g, max(colour.r, colour.b) + 0.03), colour.b);
      float shimmer = 0.9 + 0.1 * sin(_Time * 1.3 + vUV.x * 7.0);
      gl_FragColor = vec4(keyed * shimmer, alpha * _Opacity);
    }`;

  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSource));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource));
  gl.linkProgram(program);
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
    -1, -1, 0, 0, 0, 1, -1, 0, 1, 0, -1, 1, 0, 0, 1,
    -1, 1, 0, 0, 1, 1, -1, 0, 1, 0, 1, 1, 0, 1, 1,
  ]), gl.STATIC_DRAW);

  const aPos = gl.getAttribLocation(program, 'aPos');
  const aUV = gl.getAttribLocation(program, 'aUV0');
  const uTex = gl.getUniformLocation(program, '_Tex');
  const uTime = gl.getUniformLocation(program, '_Time');
  const uOpacity = gl.getUniformLocation(program, '_Opacity');

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawGreenScreenEmblem());

  const state = { opacity: 0 };
  const start = performance.now();

  const render = () => {
    const width = target.clientWidth;
    const height = target.clientHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (target.width !== Math.round(width * dpr) || target.height !== Math.round(height * dpr)) {
      target.width = Math.round(width * dpr);
      target.height = Math.round(height * dpr);
    }
    gl.viewport(0, 0, target.width, target.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(aUV);
    gl.vertexAttribPointer(aUV, 2, gl.FLOAT, false, 20, 12);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(uTex, 0);
    gl.uniform1f(uTime, (performance.now() - start) / 1000);
    gl.uniform1f(uOpacity, state.opacity);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    requestAnimationFrame(render);
  };
  requestAnimationFrame(render);

  return {
    set(opacity) {
      state.opacity = opacity;
    },
  };
}

/* ------------------------------------------------------------------ audio */
const audio = new Audio('audio/ambient.ogg');
audio.loop = true;
audio.volume = 0.45;
const soundButton = root.querySelector('[data-sound]');
let soundOn = false;
soundButton.addEventListener('click', () => {
  if (soundOn) {
    audio.pause();
    soundOn = false;
    soundButton.setAttribute('aria-pressed', 'false');
    return;
  }
  audio.play().then(() => {
    soundOn = true;
    soundButton.setAttribute('aria-pressed', 'true');
  }).catch(() => {});
});

/* --------------------------------------------------------------- progress */
let progress = 0;
let leaving = false;

function leave() {
  if (leaving) return;
  leaving = true;
  window.location.href = REDIRECT;
}

root.querySelector('[data-skip]').addEventListener('click', leave);
root.querySelectorAll('[data-enter]').forEach((button) => {
  button.addEventListener('click', () => {
    if (progress < 0.49) {
      scrollToProgress(0.505);
      return;
    }
    leave();
  });
});

const track = root.querySelector('.intro-track');
function scrollToProgress(value) {
  const scrollable = track.offsetHeight - window.innerHeight;
  window.scrollTo({ top: scrollable * value, behavior: 'smooth' });
}

function measure() {
  const scrollable = track.offsetHeight - window.innerHeight;
  const top = track.getBoundingClientRect().top;
  progress = scrollable > 0 ? clamp(-top / scrollable) : 0;

  const journey = sceneJourney(progress);
  backdrop?.set(journey, scenePush(progress));
  emblem?.set(clamp((progress - 0.812) / 0.06));

  STAGES.forEach((stage, index) => {
    const opacity = windowOpacity(progress, stage.from, stage.to);
    const element = nodes[index];
    element.style.opacity = String(opacity);
    element.style.visibility = opacity > 0.01 ? 'visible' : 'hidden';
  });

  veil.style.opacity = String(clamp((progress - 0.955) / 0.045));

  if (progress >= 0.985) leave();
}

const backdrop = reduced ? null : createBackdrop(canvas);
const emblem = reduced ? { set() {} } : createEmblem(emblemCanvas);
if (reduced) {
  shell.style.backgroundImage = 'url(images/palace-throne.webp)';
  shell.style.backgroundSize = 'cover';
  shell.style.backgroundPosition = 'center';
  canvas.style.display = 'none';
  finishLoader();
}

let ticking = false;
window.addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    measure();
  });
}, { passive: true });
window.addEventListener('resize', measure);

measure();
