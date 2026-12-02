import { useEffect, useRef, useState, useCallback } from 'react';
import { Renderer, Triangle, Program, Mesh, Texture } from 'ogl';

import './MorphSlider.css';

// MorphSlider — card WebGL del paseo de recuerdos.
// Mapa de índices (3 fuentes, 1 verdad por momento):
// - engine.current ... posición dentro de `items` (solo imágenes), la mueve el morph.
// - current (MemoryLane) posición dentro de `memories` (imágenes + videos).
// - sliderPos ........ imageEntries.findIndex(memIdx === current); -1 = vista video.
// Reglas: startIndex es SOLO inicial (no reactivo); navegar = engine.goToIndex().
// announce() solo vive en commit(): el current de React se actualiza al terminar el morph.

const TRANSITIONS = { melt: 0, ripple: 1, shear: 2, swirl: 3 };

// Tween rAF propio (~20 líneas): gsap pesaba ~70kB por 3 tweens triviales.
function easeFromString(name) {
  if (name === 'power2.out') return (t) => 1 - (1 - t) * (1 - t);
  if (name === 'power2.inOut') return (t) => (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) * (-2 * t + 2)) / 2);
  return (t) => t;
}
const easeOut = (t) => 1 - (1 - t) * (1 - t);

function tweenValue(target, prop, from, to, duration, easeFn, onComplete) {
  const start = performance.now();
  let raf = 0;
  let dead = false;
  const step = (now) => {
    if (dead) return;
    const t = Math.min((now - start) / (duration * 1000), 1);
    target[prop] = from + (to - from) * easeFn(t);
    if (t < 1) {
      raf = requestAnimationFrame(step);
    } else if (onComplete) {
      onComplete();
    }
  };
  target[prop] = from;
  raf = requestAnimationFrame(step);
  return { kill() { dead = true; cancelAnimationFrame(raf); } };
}

const vertexShader = `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragmentShader = `
precision highp float;

uniform sampler2D tCurrent;
uniform sampler2D tNext;
uniform vec2 uResolution;
uniform vec2 uCurrentSize;
uniform vec2 uNextSize;
uniform float uProgress;
uniform float uDir;
uniform int uMode;
uniform float uIntensity;
uniform float uScale;
uniform float uAberration;
uniform float uDrift;
uniform float uTime;
uniform float uReduce;
uniform vec2 uPointer;
uniform vec3 uOverlay;

varying vec2 vUv;

const float PI = 3.14159265359;

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p *= 2.0;
    a *= 0.5;
  }
  return v;
}

mat2 rot(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}

vec2 coverUV(vec2 uv, vec2 res, vec2 img) {
  float rA = res.x / max(res.y, 1.0);
  float iA = img.x / max(img.y, 1.0);
  vec2 s = vec2(1.0);
  float ratio = rA / max(iA, 0.0001);
  if (ratio > 1.0) {
    s.y = 1.0 / ratio;
  } else {
    s.x = ratio;
  }
  return (uv - 0.5) * s + 0.5;
}

void main() {
  float p = clamp(uProgress, 0.0, 1.0);
  float env = sin(p * PI);

  vec2 uv = vUv;

  uv += vec2(sin(uTime * 0.25 + uv.y * 4.0), cos(uTime * 0.22 + uv.x * 4.0)) * uDrift * 0.008;
  uv = (uv - 0.5) * (1.0 - uDrift * 0.02 * sin(uTime * 0.4)) + 0.5;

  vec2 uvC = uv;
  vec2 uvN = uv;
  float m = smoothstep(0.0, 1.0, p);

  if (uReduce < 0.5) {
    if (uMode == 3) {
      vec2 c = uv - 0.5;
      float r = length(c);
      float ang = env * uIntensity * 3.5 * (1.0 - r);
      uvC = rot(ang) * c + 0.5;
      uvN = rot(-ang) * c + 0.5;
      m = smoothstep(0.0, 1.0, p);
    } else if (uMode == 1) {
      float d = distance(uv, uPointer);
      float ring = p * 1.6;
      float wave = sin((d - ring) * 30.0) * env;
      vec2 dir = normalize(uv - uPointer + 1e-4);
      vec2 disp = dir * wave * uIntensity * 0.25;
      uvC = uv + disp;
      uvN = uv + disp * 0.6;
      m = 1.0 - smoothstep(ring - 0.03, ring + 0.03, d);
    } else if (uMode == 2) {
      float slices = 14.0;
      float row = floor(uv.y * slices);
      float rnd = hash11(row);
      vec2 disp = vec2((rnd - 0.5) * env * uIntensity * 0.6, 0.0);
      uvC = uv + disp;
      uvN = uv + disp;
      float localX = uDir > 0.0 ? uv.x : 1.0 - uv.x;
      float th = p * 1.5 - 0.25 + (rnd - 0.5) * 0.25;
      m = 1.0 - smoothstep(th - 0.06, th + 0.06, localX);
    } else {
      float nn = fbm(uv * uScale + uTime * 0.03);
      float warp = fbm(uv * uScale * 1.7 - uTime * 0.02);
      vec2 g = vec2(nn, warp) - 0.5;
      uvC = uv + g * uIntensity * 0.5 * p;
      uvN = uv - g * uIntensity * 0.5 * (1.0 - p);
      m = smoothstep(nn - 0.15, nn + 0.15, p);
    }
  }

  vec2 sC = coverUV(uvC, uResolution, uCurrentSize);
  vec2 sN = coverUV(uvN, uResolution, uNextSize);

  float ca = uReduce < 0.5 ? uAberration * env * 0.03 : 0.0;

  vec3 colC = vec3(
    texture2D(tCurrent, sC + vec2(ca, 0.0)).r,
    texture2D(tCurrent, sC).g,
    texture2D(tCurrent, sC - vec2(ca, 0.0)).b
  );
  vec3 colN = vec3(
    texture2D(tNext, sN + vec2(ca, 0.0)).r,
    texture2D(tNext, sN).g,
    texture2D(tNext, sN - vec2(ca, 0.0)).b
  );

  vec3 col = mix(colC, colN, m);

  float vig = smoothstep(1.25, 0.25, length(uv - 0.5));
  col = mix(col, uOverlay, (1.0 - vig) * 0.28);

  gl_FragColor = vec4(col, 1.0);
}
`;

function makeFallbackTexture(gl) {
  const size = 4;
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    data[i * 4] = 24;
    data[i * 4 + 1] = 24;
    data[i * 4 + 2] = 28;
    data[i * 4 + 3] = 255;
  }
  return new Texture(gl, { image: data, width: size, height: size, generateMipmaps: false });
}

function hexToRgb(hex) {
  let h = (hex || '#000000').replace('#', '');
  if (h.length === 3) {
    h = h
      .split('')
      .map((c) => c + c)
      .join('');
  }
  const n = parseInt(h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

class MorphEngine {
  constructor(container, { items, startIndex, reducedMotion, getOptions, onIndexChange, dprCap, active }) {
    this.container = container;
    this.items = items;
    this.getOptions = getOptions;
    this.onIndexChange = onIndexChange;
    this.reducedMotion = reducedMotion;

    this.current = startIndex;
    this.animating = false;
    this.dragging = false;
    this.dragDir = 0;
    this.shownIndex = startIndex;
    this.tween = null;
    this.lastT = 0;
    this.raf = 0;
    this.active = active !== false;
    this.pendingIndex = null;

    this.renderer = new Renderer({
      alpha: false,
      antialias: true,
      dpr: Math.min(window.devicePixelRatio || 1, dprCap),
    });
    this.gl = this.renderer.gl;
    this.gl.clearColor(0.05, 0.05, 0.06, 1);

    this.canvas = this.gl.canvas;
    this.canvas.className = 'morph-slider-canvas';
    container.appendChild(this.canvas);

    this.geometry = new Triangle(this.gl);

    this.textures = this.items.map(() => makeFallbackTexture(this.gl));
    this.sizes = this.items.map(() => [1, 1]);

    const opts = this.getOptions();
    this.program = new Program(this.gl, {
      vertex: vertexShader,
      fragment: fragmentShader,
      uniforms: {
        tCurrent: { value: this.textures[this.current] },
        tNext: { value: this.textures[this.current] },
        uResolution: { value: [1, 1] },
        uCurrentSize: { value: this.sizes[this.current] },
        uNextSize: { value: this.sizes[this.current] },
        uProgress: { value: 0 },
        uDir: { value: 1 },
        uMode: { value: TRANSITIONS[opts.transition] ?? 0 },
        uIntensity: { value: opts.intensity },
        uScale: { value: opts.scale },
        uAberration: { value: opts.aberration },
        uDrift: { value: opts.drift },
        uTime: { value: 0 },
        uReduce: { value: reducedMotion ? 1 : 0 },
        uPointer: { value: [0.5, 0.5] },
        uOverlay: { value: hexToRgb(opts.overlayColor) },
      },
    });

    this.mesh = new Mesh(this.gl, { geometry: this.geometry, program: this.program });

    this.boundContextLost = this.onContextLost.bind(this);
    this.canvas.addEventListener('webglcontextlost', this.boundContextLost, false);
    this.boundContextRestored = this.onContextRestored.bind(this);
    this.canvas.addEventListener('webglcontextrestored', this.boundContextRestored, false);

    this.boundVis = this.onVisibility.bind(this);
    document.addEventListener('visibilitychange', this.boundVis, false);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();

    this.loadTextures();

    this.boundLoop = this.loop.bind(this);
    if (this.active) this.raf = requestAnimationFrame(this.boundLoop);
  }

  loadTextures() {
    this.items.forEach((item, index) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = item.image;
      img.onload = () => {
        if (!this.program) return;
        const texture = new Texture(this.gl, { generateMipmaps: false });
        texture.image = img;
        this.textures[index] = texture;
        this.sizes[index] = [img.naturalWidth || 1, img.naturalHeight || 1];
        if (index === this.current) {
          this.program.uniforms.tCurrent.value = texture;
          this.program.uniforms.uCurrentSize.value = this.sizes[index];
        }
      };
      img.onerror = () => {
        if (typeof import.meta !== 'undefined' && import.meta.env?.DEV) {
          console.warn('[MorphSlider] no cargó imagen', index, item.image);
        }
      };
    });
  }

  resize() {
    const rect = this.container.getBoundingClientRect();
    const w = Math.max(rect.width, 1);
    const h = Math.max(rect.height, 1);
    this.renderer.setSize(w, h);
    this.program.uniforms.uResolution.value = [this.gl.canvas.width, this.gl.canvas.height];
  }

  syncOptions() {
    const opts = this.getOptions();
    this.program.uniforms.uMode.value = TRANSITIONS[opts.transition] ?? 0;
    this.program.uniforms.uIntensity.value = opts.intensity;
    this.program.uniforms.uScale.value = opts.scale;
    this.program.uniforms.uAberration.value = opts.aberration;
    this.program.uniforms.uDrift.value = opts.drift;
    this.program.uniforms.uOverlay.value = hexToRgb(opts.overlayColor);
  }

  onVisibility() {
    if (document.hidden) {
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = 0;
    } else if (this.active && !this.raf && this.program) {
      this.lastT = 0;
      this.raf = requestAnimationFrame(this.boundLoop);
    }
  }

  // Pausa lógica (vista video encima): frena RAF sin destruir el contexto.
  setActive(v) {
    this.active = v;
    if (!v) {
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = 0;
    } else if (!this.raf && this.program && !document.hidden) {
      this.lastT = 0;
      this.raf = requestAnimationFrame(this.boundLoop);
    }
  }

  loop(t) {
    if (!this.active) {
      this.raf = 0;
      return;
    }
    this.raf = requestAnimationFrame(this.boundLoop);
    // Regla proyecto: ningún canvas a 60fps si 30fps se ve igual.
    if (t - this.lastT < 33) return;
    this.lastT = t;
    this.program.uniforms.uTime.value = t * 0.001;
    if (!this.dragging && !this.animating) this.syncOptions();
    this.renderer.render({ scene: this.mesh });
  }

  wrap(i) {
    const n = this.items.length;
    return ((i % n) + n) % n;
  }

  killTween() {
    if (this.tween) {
      this.tween.kill();
      this.tween = null;
    }
  }

  prepareTarget(target, dir) {
    this.program.uniforms.tCurrent.value = this.textures[this.current];
    this.program.uniforms.uCurrentSize.value = this.sizes[this.current];
    this.program.uniforms.tNext.value = this.textures[target];
    this.program.uniforms.uNextSize.value = this.sizes[target];
    this.program.uniforms.uDir.value = dir;
  }

  // Entrada única de animación: si hay morph/drag en curso, encola en vez de dropear
  // (fix desync: flechas rápidas ya no pierden el destino ni revierten el current).
  requestAnimate(target, dir, duration, easeFn) {
    target = this.wrap(target);
    if (this.animating || this.dragging) {
      this.pendingIndex = target;
      return;
    }
    this.pendingIndex = null;
    this.syncOptions();
    this.prepareTarget(target, dir);
    this.animating = true;
    this.killTween();
    this.tween = tweenValue(this.program.uniforms.uProgress, 'value', 0, 1, duration, easeFn, () =>
      this.commit(target),
    );
  }

  consumePending() {
    if (this.pendingIndex != null) {
      const p = this.pendingIndex;
      this.pendingIndex = null;
      if (p !== this.current) this.goToIndex(p);
    }
  }

  goTo(dir) {
    if (this.items.length < 2) return;
    const opts = this.getOptions();
    let target = this.current + dir;
    if (!opts.loop) {
      if (target < 0 || target > this.items.length - 1) return;
    }
    const duration = this.reducedMotion ? Math.min(opts.duration, 0.4) : opts.duration;
    this.requestAnimate(target, dir, duration, easeFromString(opts.ease));
  }

  // Salto a índice arbitrario (navegación por flechas del padre).
  goToIndex(target) {
    if (this.items.length < 2) return;
    const n = this.items.length;
    const opts = this.getOptions();
    if (!opts.loop) {
      if (target < 0 || target > n - 1) return;
    }
    target = this.wrap(target);
    if (target === this.current && !this.animating && !this.dragging) return;
    // dir por distancia circular: 3→0 con n=4 va +1, no -3.
    const fwd = (target - this.current + n) % n;
    const dir = fwd <= n / 2 ? 1 : -1;
    const duration = this.reducedMotion ? Math.min(opts.duration, 0.4) : opts.duration;
    this.requestAnimate(target, dir, duration, easeFromString(opts.ease));
  }

  announce(index) {
    if (index === this.shownIndex) return;
    this.shownIndex = index;
    if (this.onIndexChange) this.onIndexChange(index);
  }

  commit(target) {
    this.current = target;
    this.program.uniforms.tCurrent.value = this.textures[target];
    this.program.uniforms.uCurrentSize.value = this.sizes[target];
    this.program.uniforms.uProgress.value = 0;
    this.animating = false;
    this.tween = null;
    this.announce(target);
    this.consumePending();
  }

  next() {
    this.goTo(1);
  }

  prev() {
    this.goTo(-1);
  }

  setPointer(x, y) {
    this.program.uniforms.uPointer.value = [x, y];
  }

  beginDrag() {
    if (this.animating || this.items.length < 2) return false;
    this.dragging = true;
    this.dragDir = 0;
    this.syncOptions();
    return true;
  }

  drag(ndx) {
    if (!this.dragging) return;
    const opts = this.getOptions();
    const dir = ndx < 0 ? 1 : -1;
    if (!opts.loop) {
      const raw = this.current + dir;
      if (raw < 0 || raw > this.items.length - 1) {
        this.program.uniforms.uProgress.value = 0;
        return;
      }
    }
    if (dir !== this.dragDir) {
      this.dragDir = dir;
      this.prepareTarget(this.wrap(this.current + dir), dir);
    }
    const progress = Math.min(Math.abs(ndx), 1);
    this.program.uniforms.uProgress.value = progress;
  }

  endDrag() {
    if (!this.dragging) return;
    this.dragging = false;
    const p = this.program.uniforms.uProgress.value;
    if (this.dragDir === 0) return;
    const target = this.wrap(this.current + this.dragDir);
    const duration = this.reducedMotion ? 0.3 : 0.5;
    this.animating = true;
    this.killTween();
    if (p > 0.4) {
      this.tween = tweenValue(this.program.uniforms.uProgress, 'value', p, 1, duration, easeOut, () =>
        this.commit(target),
      );
    } else {
      this.tween = tweenValue(this.program.uniforms.uProgress, 'value', p, 0, duration, easeOut, () => {
        this.animating = false;
        this.tween = null;
        this.consumePending();
      });
    }
  }

  onContextLost(e) {
    e.preventDefault();
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  onContextRestored() {
    if (!this.program) return;
    this.resize();
    this.loadTextures();
    if (this.active && !this.raf && !document.hidden) {
      this.lastT = 0;
      this.raf = requestAnimationFrame(this.boundLoop);
    }
  }

  destroy() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.killTween();
    this.resizeObserver.disconnect();
    document.removeEventListener('visibilitychange', this.boundVis, false);
    this.canvas.removeEventListener('webglcontextlost', this.boundContextLost, false);
    this.canvas.removeEventListener('webglcontextrestored', this.boundContextRestored, false);
    this.textures.forEach((tex) => {
      if (tex && tex.texture) this.gl.deleteTexture(tex.texture);
    });
    if (this.program && this.program.program) this.gl.deleteProgram(this.program.program);
    const ext = this.gl.getExtension('WEBGL_lose_context');
    if (ext) ext.loseContext();
    if (this.canvas.parentNode) this.canvas.parentNode.removeChild(this.canvas);
    this.program = null;
  }
}

export default function MorphSlider({
  items = [],
  startIndex = 0,
  transition = 'melt',
  duration = 1.1,
  ease = 'power2.inOut',
  intensity = 0.55,
  scale = 2.4,
  aberration = 0.35,
  drift = 0.4,
  autoplay = false,
  autoplayDelay = 4,
  loop = true,
  radius = 16,
  overlayColor = '#000000',
  showCaptions = false,
  showControls = false,
  showIndicators = false,
  className = '',
  engineRef = null,
  onIndexChange = null,
  onTap = null,
  active = true,
  ...props
}) {
  const containerRef = useRef(null);
  const innerRef = useRef(null);
  const [index, setIndex] = useState(startIndex);
  const [hovering, setHovering] = useState(false);

  const optsRef = useRef();
  optsRef.current = { transition, duration, ease, intensity, scale, aberration, drift, overlayColor, loop };

  const indexCbRef = useRef(onIndexChange);
  indexCbRef.current = onIndexChange;

  useEffect(() => {
    if (!containerRef.current || items.length === 0) return undefined;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const engine = new MorphEngine(containerRef.current, {
      items,
      startIndex: Math.max(0, Math.min(startIndex, items.length - 1)),
      reducedMotion,
      dprCap: 1.5,
      active,
      getOptions: () => optsRef.current,
      onIndexChange: (i) => {
        setIndex(i);
        if (indexCbRef.current) indexCbRef.current(i);
      },
    });
    innerRef.current = engine;
    if (engineRef) engineRef.current = engine;
    setIndex(engine.current);

    return () => {
      engine.destroy();
      innerRef.current = null;
      if (engineRef) engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  const handleNext = useCallback(() => innerRef.current?.next(), []);
  const handlePrev = useCallback(() => innerRef.current?.prev(), []);

  // Pausa el canvas cuando el padre lo tapa (vista video): sin destruir el contexto.
  useEffect(() => {
    if (innerRef.current) innerRef.current.setActive(active);
  }, [active]);

  useEffect(() => {
    if (!autoplay || hovering) return undefined;
    const id = setTimeout(() => innerRef.current?.next(), Math.max(autoplayDelay, 1) * 1000);
    return () => clearTimeout(id);
  }, [autoplay, autoplayDelay, hovering, index]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    let startX = 0;
    let startY = 0;
    let downT = 0;
    let width = 1;
    let active = false;
    let moved = false;

    const onDown = (e) => {
      const rect = el.getBoundingClientRect();
      width = rect.width || 1;
      startX = e.clientX;
      startY = e.clientY;
      downT = performance.now();
      moved = false;
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      innerRef.current?.setPointer(px, 1 - py);
      active = innerRef.current?.beginDrag() ?? false;
      if (active && el.setPointerCapture) {
        try {
          el.setPointerCapture(e.pointerId);
        } catch {}
      }
    };
    const onMove = (e) => {
      if (!active) return;
      if (Math.abs(e.clientX - startX) + Math.abs(e.clientY - startY) > 8) moved = true;
      const ndx = (e.clientX - startX) / width;
      innerRef.current?.drag(ndx);
    };
    const onUp = (e) => {
      // Nota: tap durante un morph en curso se ignora (beginDrag bloquea) — aceptado por diseño.
      if (!active) return;
      active = false;
      innerRef.current?.endDrag();
      if (!moved && performance.now() - downT < 400 && onTap) onTap(e);
    };

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);

    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onKeyDown = useCallback(
    (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    },
    [handleNext, handlePrev],
  );

  const hasCaptions = items.some((item) => item.caption);

  return (
    <div
      {...props}
      className={`morph-slider ${className}`.trim()}
      style={{
        borderRadius: `${radius}px`,
        '--ms-swap': `${(duration * 0.66).toFixed(3)}s`,
        '--ms-dot': `${(duration * 0.45).toFixed(3)}s`,
      }}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      <div
        ref={containerRef}
        className="morph-slider-stage"
        role="group"
        aria-roledescription="carousel"
        aria-label="Paseo de recuerdos"
        tabIndex={0}
        onKeyDown={onKeyDown}
      />

      {/* Destello gold en cada cambio: key={index} re-dispara la animación. */}
      <div key={index} className="morph-slider-flash" aria-hidden="true" />

      {showCaptions && hasCaptions && (
        <div className="morph-slider-caption" aria-live="polite">
          {items.map((item, i) =>
            item.caption ? (
              <span
                key={i}
                aria-hidden={i === index ? undefined : true}
                className={`morph-slider-caption-text ${i === index ? 'is-active' : ''}`}
              >
                {item.caption}
              </span>
            ) : null,
          )}
        </div>
      )}

      {showControls && (
        <div className="morph-slider-controls">
          <button type="button" className="morph-slider-btn" aria-label="Anterior" onClick={handlePrev}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path
                d="M15 5l-7 7 7 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button type="button" className="morph-slider-btn" aria-label="Siguiente" onClick={handleNext}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path
                d="M9 5l7 7-7 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      )}

      {showIndicators && (
        <div className="morph-slider-indicators" role="tablist" aria-label="Recuerdos">
          {items.map((item, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Ir al recuerdo ${i + 1}`}
              className={`morph-slider-dot ${i === index ? 'is-active' : ''}`}
              onClick={() => {
                const engine = innerRef.current;
                if (!engine || i === index) return;
                engine.goToIndex(i);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
