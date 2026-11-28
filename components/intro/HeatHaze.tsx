"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

/**
 * Heat haze and blowing sand behind the opener, in one fragment shader.
 *
 * Two dune bands sit low on the screen; their edges are read through a
 * shimmer — two octaves of value noise rising over time nudge the lookup by a
 * fraction of a percent, which is what hot air does to a horizon. Over it,
 * specks of sand drift left to right on a slow wobble, never brighter than
 * 0.18. Plain WebGL1 and one triangle that covers the screen: no library, a
 * few kilobytes. Capped at 1.5x pixel density, since it is soft by design.
 *
 * Without WebGL, or with reduced motion, it renders nothing and the loader's
 * SVG contour lines and CSS sun stand alone. It stops with the loader.
 */

const VERTEX = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAGMENT = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 q = uv * vec2(uRes.x / uRes.y, 1.0);

  // The shimmer: noise rising through the air, bending what is behind it.
  float n = noise(q * 6.0 + vec2(0.0, -uTime * 0.6))
          + 0.5 * noise(q * 13.0 + vec2(uTime * 0.2, -uTime * 1.1));
  vec2 w = uv + vec2(n - 0.75) * 0.004;

  // Two dune bands near the foot of the screen.
  float far = 0.24 + 0.04 * sin(w.x * 6.0 + 0.6) + 0.02 * sin(w.x * 13.0 + 1.3);
  float near = 0.15 + 0.035 * sin(w.x * 4.0 + 2.1) + 0.015 * sin(w.x * 17.0);
  vec3 ground = vec3(0.086, 0.063, 0.043);
  vec3 dune = vec3(0.122, 0.086, 0.059);
  vec3 night = vec3(0.055, 0.039, 0.027);
  vec3 col = ground;
  col = mix(col, dune, smoothstep(far + 0.004, far - 0.004, w.y));
  col = mix(col, night, smoothstep(near + 0.004, near - 0.004, w.y));

  // Sand: sparse specks carried left to right on a slow wobble.
  vec2 drift = gl_FragCoord.xy + vec2(-uTime * 70.0, sin(uTime * 0.8 + gl_FragCoord.x * 0.004) * 10.0);
  vec2 cell = floor(drift / 4.0);
  float speck = step(0.9965, hash(cell)) * (0.5 + 0.5 * hash(cell + 7.0));
  col += vec3(0.85, 0.6, 0.38) * speck * 0.18;

  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

export default function HeatHaze() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el || prefersReducedMotion()) return;
    const gl = el.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vs || !fs || !program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    // One triangle larger than the screen covers every pixel.
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(program, "uRes");
    const uTime = gl.getUniformLocation(program, "uTime");

    const resize = () => {
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      const r = el.getBoundingClientRect();
      el.width = Math.max(1, Math.round(r.width * dpr));
      el.height = Math.max(1, Math.round(r.height * dpr));
      gl.viewport(0, 0, el.width, el.height);
      gl.uniform2f(uRes, el.width, el.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    el.dataset.ready = "true";
    const tick = (time: number) => {
      gl.uniform1f(uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      ro.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return <canvas ref={canvas} className="heat-haze" aria-hidden="true" />;
}
