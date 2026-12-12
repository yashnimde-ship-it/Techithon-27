"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Wrapped backdrop (D-020, D-022). Measured from Spotify Wrapped 2026 frames: a neutral charcoal
 * stage (#1e1e20, not purple-black) with "thermal" bands — each band runs through a whole colour
 * ramp (dark → violet → blue → cyan → near-white → lime → green → dark) instead of one flat colour.
 * Built as a gradient map: a wobbly distance field from an off-screen anchor is mapped through a
 * per-slide ramp in a tiny WebGL shader (no library). Our own ramps and shapes; no Spotify assets.
 * One canvas for the whole story: it dips and swaps when the look changes. Static with reduced
 * motion; CSS fallback without WebGL.
 */

export type AuraFocus = "edges" | "top" | "bottom" | "full" | "haze";

/** Per-slide ramps: six stops between two dark ends (index 3 is the bright core). */
export const AURAS = {
  grape: ["#3a1fd1", "#4d7dff", "#7fe6ff", "#f2fdff", "#b6f36a", "#2fcf7a"],
  sunset: ["#6a1fb8", "#ff3d7f", "#ff8a3d", "#fff1d6", "#ffd23f", "#ff5a5f"],
  mint: ["#1b3fa8", "#29b6f6", "#6ff2d0", "#f4fff9", "#a6ff7a", "#7d5cff"],
  candy: ["#5b2bd6", "#ff4fb8", "#ff9ad5", "#fff3fb", "#7fe0ff", "#4f6bff"],
  ocean: ["#2440d8", "#3fa9ff", "#8af0ff", "#f3fdff", "#6dffb0", "#ff5fa8"],
  lilac: ["#4b2fd6", "#8a6bff", "#c9a8ff", "#f7f0ff", "#ff7ac2", "#5bd6ff"],
};

export const STAGE_BG = "#1e1e20";

const MODES: Record<AuraFocus, number> = { edges: 0, top: 1, bottom: 2, full: 3, haze: 4 };

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAG = `precision highp float;
uniform vec2 uRes;uniform float uTime;uniform vec3 uRamp[6];uniform float uMode;uniform float uFade;uniform float uEnergy;
const vec3 BG=vec3(0.118,0.118,0.125);
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
vec3 ramp(float x){
 vec3 c=BG;
 // dark gap, then the ramp, then dark again: bands read as separate ripples
 c=mix(c,uRamp[0],smoothstep(.0,.12,x));
 c=mix(c,uRamp[1],smoothstep(.12,.22,x));
 c=mix(c,uRamp[2],smoothstep(.22,.32,x));
 c=mix(c,uRamp[3],smoothstep(.32,.40,x));
 c=mix(c,uRamp[4],smoothstep(.40,.50,x));
 c=mix(c,uRamp[5],smoothstep(.50,.62,x));
 c=mix(c,BG,smoothstep(.62,.80,x));
 return c;}
vec3 bands(vec2 p,vec2 a,float reach,float freq,float t){
 vec2 q=p-a;q.x*=1.35;
 float d=length(q),ang=atan(q.y,q.x);
 float w=.035*sin(3.*ang+t*.5)+.025*sin(5.*ang-t*.37+1.3)+.07*(noise(q*2.4+vec2(t*.07,-t*.05))-.5);
 w*=.8+uEnergy;
 float b=fract((d+w)*freq-t*.11);
 float m=1.-smoothstep(reach-.32,reach,d);
 return mix(BG,ramp(b),m);}
void main(){
 vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y;
 float t=uTime;vec3 col=BG;
 if(uMode<.5){vec3 a=bands(p,vec2(.04,.58),.42,3.2,t);vec3 b=bands(p,vec2(-.04,-.58),.42,3.2,t+7.);col=max(a,b);}
 else if(uMode<1.5){col=bands(p,vec2(0.,.56),.62,3.,t);}
 else if(uMode<2.5){col=bands(p,vec2(0.,-.56),.62,3.,t);}
 else if(uMode<3.5){col=bands(p,vec2(0.,-.04),1.4,2.6,t);col=mix(BG,col,smoothstep(.16,.42,length(p*vec2(1.,1.2))));}
 else{
  float n=noise(p*1.6+vec2(t*.05,t*.03));
  vec3 h=mix(uRamp[0],uRamp[1],smoothstep(-.5,.5,p.y+.35*(n-.5)));
  h=mix(h,uRamp[2],.35*smoothstep(.2,.9,noise(p*2.2-t*.04)));
  col=mix(BG,h*.92,smoothstep(.62,-.15,-p.y*.6+abs(p.x)*.3+.05));
  col=max(col,bands(p,vec2(0.,-.62),.36,3.2,t)*.9);}
 col+=(hash(gl_FragCoord.xy+fract(t))-.5)*.025;
 gl_FragColor=vec4(mix(BG,col,uFade),1.);}`;

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

type GLState = {
  gl: WebGLRenderingContext;
  u: Record<string, WebGLUniformLocation | null>;
};

// One GL setup per canvas: React's dev double-mount must reuse it, not build a second one
const cache = new WeakMap<HTMLCanvasElement, GLState>();

function setup(canvas: HTMLCanvasElement): GLState | null {
  const hit = cache.get(canvas);
  if (hit && !hit.gl.isContextLost()) return hit;
  const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: false });
  if (!gl) return null;
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const v = sh(gl.VERTEX_SHADER, VERT);
  const f = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!v || !f) return null;
  const prog = gl.createProgram()!;
  gl.attachShader(prog, v);
  gl.attachShader(prog, f);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(["uRes", "uTime", "uRamp", "uMode", "uFade", "uEnergy"].map((n) => [n, gl.getUniformLocation(prog, n)]));
  const state = { gl, u };
  cache.set(canvas, state);
  return state;
}

function draw(s: GLState, w: number, h: number, o: { time: number; ramp: string[]; mode: number; fade: number; energy: number }) {
  const { gl, u } = s;
  gl.viewport(0, 0, w, h);
  gl.uniform2f(u.uRes, w, h);
  gl.uniform1f(u.uTime, o.time);
  gl.uniform3fv(u.uRamp, new Float32Array(o.ramp.flatMap(hex)));
  gl.uniform1f(u.uMode, o.mode);
  gl.uniform1f(u.uFade, o.fade);
  gl.uniform1f(u.uEnergy, o.energy);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

/** One-off render for the share poster (returns null without WebGL). */
export function paintAura(w: number, h: number, ramp: string[], focus: AuraFocus = "full", time = 11): HTMLCanvasElement | null {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const s = setup(c);
  if (!s) return null;
  draw(s, w, h, { time, ramp, mode: MODES[focus], fade: 1, energy: 0.35 });
  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  out.getContext("2d")!.drawImage(c, 0, 0);
  s.gl.getExtension("WEBGL_lose_context")?.loseContext();
  return out;
}

/**
 * Reusable renderer for the story video (D-048): one GL canvas, drawn again for each frame time.
 * Returns null without WebGL. Call dispose() when done.
 */
export function auraPainter(w: number, h: number, ramp: string[], focus: AuraFocus = "edges") {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const s = setup(c);
  if (!s) return null;
  return {
    canvas: c,
    /** Draws the aura at `time` seconds; copy the canvas right away (the buffer isn't preserved). */
    frame: (time: number) => draw(s, w, h, { time, ramp, mode: MODES[focus], fade: 1, energy: 0.35 }),
    dispose: () => s.gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

/** CSS fallback when WebGL is unavailable */
const fallback = (ramp: string[]) =>
  `radial-gradient(ellipse 90% 40% at 50% 0%, ${ramp[2]}, ${ramp[0]} 45%, transparent 70%), radial-gradient(ellipse 90% 40% at 50% 100%, ${ramp[4]}, ${ramp[1]} 45%, transparent 70%)`;

export function Aura({ palette, focus = "edges", hidden = false, className = "absolute inset-0" }: { palette?: string[]; focus?: AuraFocus; hidden?: boolean; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const want = useRef({ ramp: palette ?? AURAS.grape, mode: MODES[focus], hidden });
  const [noGL, setNoGL] = useState(false);

  useEffect(() => {
    want.current = { ramp: palette ?? want.current.ramp, mode: MODES[focus], hidden };
  }, [palette, focus, hidden]);

  useEffect(() => {
    const el = canvas.current!;
    const s = setup(el);
    if (!s) {
      setNoGL(true);
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cur = { ramp: want.current.ramp, mode: want.current.mode, fade: 0, energy: 0.35 };
    let raf = 0;
    const t0 = performance.now() - 9000; // start mid-motion, not from a symmetric frame

    const size = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 2) * 0.6; // smooth field: render small, scale up
      el.width = Math.max(1, Math.round(el.clientWidth * scale));
      el.height = Math.max(1, Math.round(el.clientHeight * scale));
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);

    const frame = (now: number) => {
      const w = want.current;
      const changed = w.ramp !== cur.ramp || w.mode !== cur.mode;
      // dip to the charcoal, swap the look at the bottom, rise again
      const target = w.hidden || changed ? 0 : 1;
      cur.fade += (target - cur.fade) * (reduce ? 1 : target ? 0.06 : 0.2);
      if (changed && cur.fade < 0.04) {
        cur.ramp = w.ramp;
        cur.mode = w.mode;
      }
      cur.energy += (0.35 - cur.energy) * 0.03;
      draw(s, el.width, el.height, { time: reduce ? 9 : (now - t0) / 1000, ...cur });
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    // the bands swell when you drag a finger across the story
    const host = el.parentElement!;
    let last = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      const v = Math.hypot(e.clientX - last.x, e.clientY - last.y);
      last = { x: e.clientX, y: e.clientY };
      if (!reduce) cur.energy = Math.min(1.4, cur.energy + v * 0.004);
    };
    host.addEventListener("pointermove", onMove);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      host.removeEventListener("pointermove", onMove);
      // no loseContext(): the browser frees it with the canvas, and a dev re-mount reuses it
    };
  }, []);

  if (noGL)
    return <div aria-hidden="true" className={`pointer-events-none transition-opacity duration-500 ${className} ${hidden ? "opacity-0" : "opacity-80"}`} style={{ background: fallback(palette ?? AURAS.grape) }} />;
  return <canvas ref={canvas} aria-hidden="true" className={`pointer-events-none size-full ${className}`} />;
}
