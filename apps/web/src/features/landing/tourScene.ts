/*
 * TourScene — the light layer behind the 3D product tour (branch design/landing-ui-3d, story pass).
 *
 * One small WebGL canvas BEHIND the live HTML panels: soft volumetric haze, a beam of light over the
 * focused panel, a floor reflection glow and sparse drifting particles (bokeh), all tinted by the
 * current chapter and shifted a little by the camera (parallax). Text never goes through WebGL.
 *
 * Cheap on purpose: rendered at ~half resolution and upscaled by CSS (it is all soft light), one
 * full-screen fragment pass + one point pass, and the loop only runs while the tour is on screen and
 * the tab is visible. `create()` returns null when WebGL is missing or fails, and the caller keeps
 * the CSS look. `onSlow` is called once if the device sustains a low frame rate, so the caller can
 * switch the page to its lite tier.
 */

export interface SceneState {
  /** chapter tint, 0..255 per channel */
  tint: [number, number, number];
  /** focus point in canvas CSS pixels */
  fx: number;
  fy: number;
  /** camera yaw / pitch in degrees */
  yaw: number;
  pitch: number;
  /** 0 at a chapter, 1 mid-move */
  arc: number;
  /** 1 while the stage is rising into view */
  rise: number;
}

const VS_QUAD = `attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

const FS_QUAD = `precision mediump float;
varying vec2 v;
uniform vec2 uRes; uniform float uT; uniform vec3 uTint; uniform vec2 uF; uniform vec2 uCam; uniform float uArc; uniform float uRise;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * n(p); p = p * 2.03 + 11.7; a *= .5; } return s; }
void main(){
  float asp = uRes.x / uRes.y;
  vec2 uv = v; vec2 q = vec2(uv.x * asp, uv.y);
  vec2 f = vec2(uF.x * asp, uF.y);
  vec2 cam = uCam * vec2(.010, .008);
  // base: deep ink with a slightly lifted top
  vec3 col = mix(vec3(.012, .014, .024), vec3(.030, .036, .058), smoothstep(.0, 1., uv.y));
  // haze: slow fbm, brighter around the focus, drifting against the camera
  float fog = fbm(q * 2.2 + vec2(uT * .018, -uT * .010) - cam * 3.);
  float fog2 = fbm(q * 5.5 - vec2(uT * .03, uT * .012) - cam * 6.);
  float d = length(q - f);
  float halo = exp(-d * d * 2.4);
  vec3 tint = uTint;
  col += tint * (fog * .10 + fog2 * .035) * (.35 + halo * 1.1);
  col += tint * halo * .13 * (.85 + uArc * .3);
  // beam of top light over the focus, with dust streaks
  float bx = (q.x - f.x - cam.x * 2.) / (.06 + (1. - uv.y) * .32);
  float beam = exp(-bx * bx * 2.) * smoothstep(.15, 1., uv.y) * (.55 + .45 * fbm(vec2(q.x * 9., uv.y * 1.5 - uT * .05)));
  col += mix(tint, vec3(1., .94, .82), .35) * beam * .085;
  // floor: a horizon low on screen, a soft reflection of the light under the focus
  float hz = .2 + uRise * .06 + cam.y * .5;
  float below = smoothstep(hz + .02, hz - .16, uv.y);
  float rx = (q.x - f.x) * 1.4;
  float refl = exp(-rx * rx * 3.) * exp(-(hz - uv.y) * 9.) * below;
  float smear = .7 + .3 * fbm(vec2(q.x * 3., uv.y * 22. + uT * .02));
  col += tint * refl * .34 * smear;
  col = mix(col, col * .45 + vec3(.003, .004, .007), below * .55);
  // vignette + film grain (breaks banding on the soft gradients)
  float vg = smoothstep(1.25, .35, length((uv - .5) * vec2(asp * .9, 1.15)));
  col *= .45 + .55 * vg;
  col += (h(uv * uRes + uT) - .5) * .012;
  gl_FragColor = vec4(col, 1.);
}`;

const VS_PTS = `attribute vec4 a; // x, y, z (0..1 depth), seed
uniform float uT; uniform vec2 uCam; uniform vec2 uRes; uniform float uPx;
varying float vA; varying float vS;
void main(){
  float z = a.z;
  float t = uT * (.006 + a.w * .01);
  vec2 p = vec2(fract(a.x + t * .35 + sin(uT * .11 + a.w * 6.28) * .02), fract(a.y + t));
  p = p * 2.2 - 1.1;
  p += uCam * vec2(.010, -.008) * (1.2 - z) * 3.;
  gl_Position = vec4(p, 0., 1.);
  float near = 1. - z;
  gl_PointSize = uPx * (1. + near * near * 3.2);
  vA = (.1 + near * .3) * (.65 + .35 * sin(uT * (.6 + a.w) + a.w * 40.));
  vS = near;
}`;

const FS_PTS = `precision mediump float;
uniform vec3 uTint; varying float vA; varying float vS;
void main(){
  vec2 c = gl_PointCoord - .5; float r = length(c);
  float soft = smoothstep(.5, .0, r);
  float core = smoothstep(.22, .0, r);
  vec3 col = mix(uTint, vec3(1., .95, .84), .45 + core * .4);
  gl_FragColor = vec4(col * (soft * .55 + core * .45) * vA, 1.);
}`;

function compile(gl: WebGLRenderingContext, vs: string, fs: string) {
  const mk = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) throw new Error("shader");
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? "compile");
    return sh;
  };
  const prog = gl.createProgram();
  if (!prog) throw new Error("program");
  gl.attachShader(prog, mk(gl.VERTEX_SHADER, vs));
  gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? "link");
  return prog;
}

export interface TourScene {
  set(s: Partial<SceneState>): void;
  /** start / stop the loop (tour on screen and tab visible) */
  active(on: boolean): void;
  resize(): void;
  destroy(): void;
}

export function createTourScene(canvas: HTMLCanvasElement, opts: { particles: number; onSlow?: () => void; watchFps?: boolean }): TourScene | null {
  let gl: WebGLRenderingContext | null = null;
  try {
    gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: "low-power" }) as WebGLRenderingContext | null;
  } catch {
    gl = null;
  }
  if (!gl) return null;
  let quad: WebGLProgram, pts: WebGLProgram;
  try {
    quad = compile(gl, VS_QUAD, FS_QUAD);
    pts = compile(gl, VS_PTS, FS_PTS);
  } catch {
    return null;
  }
  const g = gl;
  const qb = g.createBuffer();
  g.bindBuffer(g.ARRAY_BUFFER, qb);
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), g.STATIC_DRAW);
  // particles: deterministic pseudo-random field (same look on every load)
  const N = Math.max(0, opts.particles);
  const data = new Float32Array(N * 4);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < N; i++) { data[i * 4] = rnd(); data[i * 4 + 1] = rnd(); data[i * 4 + 2] = Math.pow(rnd(), 0.7); data[i * 4 + 3] = rnd(); }
  const pb = g.createBuffer();
  g.bindBuffer(g.ARRAY_BUFFER, pb);
  g.bufferData(g.ARRAY_BUFFER, data, g.STATIC_DRAW);

  const U = (p: WebGLProgram, n: string) => g.getUniformLocation(p, n);
  const uq = { res: U(quad, "uRes"), t: U(quad, "uT"), tint: U(quad, "uTint"), f: U(quad, "uF"), cam: U(quad, "uCam"), arc: U(quad, "uArc"), rise: U(quad, "uRise") };
  const up = { t: U(pts, "uT"), cam: U(pts, "uCam"), res: U(pts, "uRes"), px: U(pts, "uPx"), tint: U(pts, "uTint") };
  const aq = g.getAttribLocation(quad, "p");
  const ap = g.getAttribLocation(pts, "a");

  const SCALE = 0.5; // half resolution: it is all soft light
  const st: SceneState = { tint: [233, 196, 92], fx: 0, fy: 0, yaw: 0, pitch: 0, arc: 0, rise: 0 };
  const cur = { r: 233, g: 196, b: 92, fx: -1, fy: -1, yaw: 0, pitch: 0 };
  let cssW = 1, cssH = 1;
  let raf = 0, on = false, dead = false;
  const t0 = performance.now();
  // frame-rate watch: after a warm-up, a sustained low rate switches the page to lite
  let last = 0, n = 0, slowFrames = 0, sum = 0, watched = !opts.watchFps;

  const resize = () => {
    cssW = Math.max(1, canvas.clientWidth); cssH = Math.max(1, canvas.clientHeight);
    const w = Math.round(cssW * SCALE), h = Math.round(cssH * SCALE);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    g.viewport(0, 0, w, h);
  };

  const frame = (now: number) => {
    raf = 0;
    if (!on || dead) return;
    if (!watched && last) {
      const dt = now - last;
      if (++n > 24) { sum += dt; if (dt > 50) slowFrames++; }
      if (n >= 24 + 60) {
        watched = true;
        if (sum / 60 > 40 || slowFrames > 15) { opts.onSlow?.(); return; }
      }
    }
    // frame-rate independent easing: a slow frame moves the light as far as its real duration says
    const fdt = last ? Math.min(0.3, (now - last) / 1000) : 1 / 60;
    last = now;
    const k = 1 - Math.exp(-fdt * 3.7), kc = 1 - Math.exp(-fdt * 7.7);
    cur.r += (st.tint[0] - cur.r) * k; cur.g += (st.tint[1] - cur.g) * k; cur.b += (st.tint[2] - cur.b) * k;
    if (cur.fx < 0) { cur.fx = st.fx; cur.fy = st.fy; }
    cur.fx += (st.fx - cur.fx) * k; cur.fy += (st.fy - cur.fy) * k;
    cur.yaw += (st.yaw - cur.yaw) * kc; cur.pitch += (st.pitch - cur.pitch) * kc;
    const t = (now - t0) / 1000;
    g.disable(g.BLEND);
    g.useProgram(quad);
    g.bindBuffer(g.ARRAY_BUFFER, qb);
    g.enableVertexAttribArray(aq);
    g.vertexAttribPointer(aq, 2, g.FLOAT, false, 0, 0);
    g.uniform2f(uq.res, canvas.width, canvas.height);
    g.uniform1f(uq.t, t);
    g.uniform3f(uq.tint, cur.r / 255, cur.g / 255, cur.b / 255);
    g.uniform2f(uq.f, cur.fx / cssW, 1 - cur.fy / cssH);
    g.uniform2f(uq.cam, cur.yaw, cur.pitch);
    g.uniform1f(uq.arc, st.arc);
    g.uniform1f(uq.rise, st.rise);
    g.drawArrays(g.TRIANGLES, 0, 6);
    g.disableVertexAttribArray(aq);
    if (N) {
      g.enable(g.BLEND);
      g.blendFunc(g.ONE, g.ONE);
      g.useProgram(pts);
      g.bindBuffer(g.ARRAY_BUFFER, pb);
      g.enableVertexAttribArray(ap);
      g.vertexAttribPointer(ap, 4, g.FLOAT, false, 0, 0);
      g.uniform1f(up.t, t);
      g.uniform2f(up.cam, cur.yaw, cur.pitch);
      g.uniform2f(up.res, canvas.width, canvas.height);
      g.uniform1f(up.px, Math.max(1, canvas.height / 450));
      g.uniform3f(up.tint, cur.r / 255, cur.g / 255, cur.b / 255);
      g.drawArrays(g.POINTS, 0, N);
      g.disableVertexAttribArray(ap);
    }
    raf = requestAnimationFrame(frame);
  };

  const lost = (e: Event) => { e.preventDefault(); dead = true; canvas.dataset.glLost = "1"; };
  canvas.addEventListener("webglcontextlost", lost);
  resize();

  return {
    set(s) { Object.assign(st, s); },
    active(v) {
      if (dead) return;
      if (v === on) return;
      on = v;
      if (on) { last = 0; resize(); if (!raf) raf = requestAnimationFrame(frame); }
      else if (raf) { cancelAnimationFrame(raf); raf = 0; }
    },
    resize,
    destroy() {
      on = false; dead = true;
      if (raf) cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", lost);
      g.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
