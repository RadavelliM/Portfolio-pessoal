import { useEffect, useRef } from "react";
import type { HTMLAttributes } from "react";
import { Renderer, Program, Mesh, Triangle } from "ogl";
import type { Renderer as OglRenderer } from "ogl";
import "./galaxy.css";

const MAX_COLORS = 4;
const INTRO_SECONDS = 2.2;

const vertexShader = `
attribute vec2 position;

void main() {
  gl_Position = vec4(position, 0, 1);
}
`;

const fragmentShader = (layers: number) => `
precision highp float;

#define NUM_LAYERS ${layers}
#define STAR_COLOR_CUTOFF 0.2
#define MAT45 mat2(0.7071, -0.7071, 0.7071, 0.7071)
#define PERIOD 3.0

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uFocal;
uniform vec2 uRotation;
uniform float uRotationAngle;
uniform float uGloss;
uniform float uDepth;
uniform float uDensity;
uniform float uHueShift;
uniform float uSpeed;
uniform vec2 uMouse;
uniform float uGlowIntensity;
uniform float uSaturation;
uniform bool uMouseRepulsion;
uniform float uTwinkleIntensity;
uniform float uRepulsionStrength;
uniform float uMouseActiveFactor;
uniform float uAutoCenterRepulsion;
uniform bool uTransparent;
uniform vec3 uColors[${MAX_COLORS}];
uniform float uColorCount;
uniform float uWarp;
uniform float uReveal;

float Hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float tri(float x) {
  return abs(fract(x) * 2.0 - 1.0);
}

float tris(float x) {
  float t = fract(x);
  return 1.0 - smoothstep(0.0, 1.0, abs(2.0 * t - 1.0));
}

float trisn(float x) {
  float t = fract(x);
  return 2.0 * (1.0 - smoothstep(0.0, 1.0, abs(2.0 * t - 1.0))) - 1.0;
}

vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

vec3 starColor(vec2 si, float seed) {
  if (uColorCount > 0.0) {
    float pick = floor(Hash21(si + 7.0) * uColorCount);
    if (pick < 0.5) return uColors[0];
    if (pick < 1.5) return uColors[1];
    if (pick < 2.5) return uColors[2];
    return uColors[3];
  }
  float red = smoothstep(STAR_COLOR_CUTOFF, 1.0, Hash21(si + 1.0)) + STAR_COLOR_CUTOFF;
  float blu = smoothstep(STAR_COLOR_CUTOFF, 1.0, Hash21(si + 3.0)) + STAR_COLOR_CUTOFF;
  float grn = min(red, blu) * seed;
  vec3 base = vec3(red, grn, blu);

  float hue = atan(base.g - base.r, base.b - base.r) / (2.0 * 3.14159) + 0.5;
  hue = fract(hue + uHueShift / 360.0);
  float sat = length(base - vec3(dot(base, vec3(0.299, 0.587, 0.114)))) * uSaturation;
  float val = max(max(base.r, base.g), base.b);
  return hsv2rgb(vec3(hue, sat, val));
}

float Star(vec2 uv, float flare, vec2 radial) {
  float stretch = 1.0 + uWarp * 5.0;
  float along = dot(uv, radial);
  float squash = 1.0 - 1.0 / (stretch * stretch);
  float d = sqrt(max(dot(uv, uv) - squash * along * along, 0.0));
  float m = (0.05 * uGlowIntensity) / (d * pow(stretch, 0.6));
  float rays = smoothstep(0.0, 1.0, 1.0 - abs(uv.x * uv.y * 1000.0));
  m += rays * flare * uGlowIntensity;
  uv *= MAT45;
  rays = smoothstep(0.0, 1.0, 1.0 - abs(uv.x * uv.y * 1000.0));
  m += rays * 0.3 * flare * uGlowIntensity;
  m *= smoothstep(1.0, 0.2, d);
  return m;
}

vec3 StarLayer(vec2 uv, vec2 radial) {
  vec3 col = vec3(0.0);

  vec2 gv = fract(uv) - 0.5;
  vec2 id = floor(uv);

  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 offset = vec2(float(x), float(y));
      vec2 si = id + offset;
      float seed = Hash21(si);

      vec2 pad = vec2(tris(seed * 34.0 + uTime * uSpeed / 10.0), tris(seed * 38.0 + uTime * uSpeed / 30.0)) - 0.5;
      vec2 p = gv - offset - pad;

      if (dot(p, p) >= 1.0) continue;

      float size = fract(seed * 345.32);
      float flareSize = smoothstep(0.9, 1.0, size) * tri(uGloss / (PERIOD * seed + 1.0));
      float star = Star(p, flareSize, radial);

      float twinkle = trisn(uTime * uSpeed + seed * 6.2831) * 0.5 + 1.0;
      star *= mix(1.0, twinkle, uTwinkleIntensity);

      col += star * size * starColor(si, seed);
    }
  }

  return col;
}

void main() {
  vec2 focalPx = uFocal * uResolution;
  vec2 uv = (gl_FragCoord.xy - focalPx) / uResolution.y;

  if (uAutoCenterRepulsion > 0.0) {
    float centerDist = length(uv);
    uv += normalize(uv) * (uAutoCenterRepulsion / (centerDist + 0.1)) * 0.05;
  } else if (uMouseRepulsion) {
    vec2 mousePosUV = (uMouse * uResolution - focalPx) / uResolution.y;
    float mouseDist = length(uv - mousePosUV);
    vec2 repulsion = normalize(uv - mousePosUV) * (uRepulsionStrength / (mouseDist + 0.1));
    uv += repulsion * 0.05 * uMouseActiveFactor;
  } else {
    uv += (uMouse - vec2(0.5)) * 0.1 * uMouseActiveFactor;
  }

  float c = cos(uRotationAngle);
  float s = sin(uRotationAngle);
  mat2 spin = mat2(uRotation.x, -uRotation.y, uRotation.y, uRotation.x) * mat2(c, -s, s, c);
  vec2 radial = spin * (uv / max(length(uv), 0.0001));
  uv = spin * uv;

  vec3 col = vec3(0.0);

  for (int k = 0; k < NUM_LAYERS; k++) {
    float i = float(k) / float(NUM_LAYERS);
    float depth = fract(i + uDepth);
    float scale = mix(20.0 * uDensity, 0.5 * uDensity, depth);
    float fade = depth * smoothstep(1.0, 0.9, depth);
    col += StarLayer(uv * scale + i * 453.32, radial) * fade;
  }
  col *= uReveal;

  if (uTransparent) {
    float alpha = min(smoothstep(0.0, 0.3, length(col)), 1.0);
    gl_FragColor = vec4(col, alpha);
  } else {
    gl_FragColor = vec4(col, 1.0);
  }
}
`;

export type GalaxyDirection = "forward" | "backward";

export type GalaxyProps = HTMLAttributes<HTMLDivElement> & {
    focal?: [number, number];
    rotation?: [number, number];
    starSpeed?: number;
    density?: number;
    hueShift?: number;
    disableAnimation?: boolean;
    speed?: number;
    mouseInteraction?: boolean;
    glowIntensity?: number;
    saturation?: number;
    mouseRepulsion?: boolean;
    repulsionStrength?: number;
    twinkleIntensity?: number;
    rotationSpeed?: number;
    autoCenterRepulsion?: number;
    transparent?: boolean;
    direction?: GalaxyDirection;
    intro?: boolean;
    starColors?: string[];
    layers?: number;
    dpr?: number;
};

function parseColors(colors: string[]) {
    const out = new Float32Array(MAX_COLORS * 3);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return out.fill(1);
    colors.forEach((color, i) => {
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = "#fff";
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
        const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
        out.set([r / 255, g / 255, b / 255], i * 3);
    });
    return out;
}

const isTouchDevice = () => window.matchMedia("(pointer: coarse)").matches;

export default function Galaxy({
    focal = [0.5, 0.5],
    rotation = [1.0, 0.0],
    starSpeed = 0.5,
    density = 1,
    hueShift = 140,
    disableAnimation = false,
    speed = 1.0,
    mouseInteraction = true,
    glowIntensity = 0.3,
    saturation = 0.0,
    mouseRepulsion = true,
    repulsionStrength = 2,
    twinkleIntensity = 0.3,
    rotationSpeed = 0.1,
    autoCenterRepulsion = 0,
    transparent = true,
    direction = "forward",
    intro = true,
    starColors,
    layers,
    dpr,
    className,
    ...rest
}: GalaxyProps) {
    const ctnDom = useRef<HTMLDivElement>(null);
    const settings = {
        focal,
        rotation,
        starSpeed,
        density,
        hueShift,
        disableAnimation,
        speed,
        mouseInteraction,
        glowIntensity,
        saturation,
        mouseRepulsion,
        repulsionStrength,
        twinkleIntensity,
        rotationSpeed,
        autoCenterRepulsion,
        direction,
        intro,
        starColors,
        dpr
    };
    const settingsRef = useRef(settings);

    useEffect(() => {
        settingsRef.current = settings;
    });

    useEffect(() => {
        const ctn = ctnDom.current;
        if (!ctn) return;

        let renderer: OglRenderer;
        try {
            renderer = new Renderer({
                alpha: transparent,
                premultipliedAlpha: false,
                antialias: false,
                depth: false
            });
        } catch {
            return;
        }
        const gl = renderer.gl;

        if (transparent) {
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
            gl.clearColor(0, 0, 0, 0);
        } else {
            gl.clearColor(0, 0, 0, 1);
        }

        const touch = isTouchDevice();
        const layerCount = Math.round(
            Math.min(8, Math.max(1, layers ?? (touch ? 3 : 4)))
        );
        const initial = settingsRef.current;

        const uniforms = {
            uTime: { value: 0 },
            uResolution: { value: new Float32Array(2) },
            uFocal: { value: new Float32Array(initial.focal) },
            uRotation: { value: new Float32Array(initial.rotation) },
            uRotationAngle: { value: 0 },
            uGloss: { value: 0 },
            uDepth: { value: 0 },
            uDensity: { value: initial.density },
            uHueShift: { value: initial.hueShift },
            uSpeed: { value: initial.speed },
            uMouse: { value: new Float32Array([0.5, 0.5]) },
            uGlowIntensity: { value: initial.glowIntensity },
            uSaturation: { value: initial.saturation },
            uMouseRepulsion: { value: initial.mouseRepulsion },
            uTwinkleIntensity: { value: initial.twinkleIntensity },
            uRepulsionStrength: { value: initial.repulsionStrength },
            uMouseActiveFactor: { value: 0 },
            uAutoCenterRepulsion: { value: initial.autoCenterRepulsion },
            uTransparent: { value: transparent },
            uColors: { value: new Array<number>(MAX_COLORS * 3).fill(0) },
            uColorCount: { value: 0 },
            uWarp: { value: 0 },
            uReveal: { value: 1 }
        };

        const program = new Program(gl, {
            vertex: vertexShader,
            fragment: fragmentShader(layerCount),
            uniforms
        });
        const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;
        const state = {
            time: 0,
            gloss: initial.disableAnimation ? initial.starSpeed : 0,
            depth: initial.disableAnimation
                ? initial.starSpeed * initial.speed
                : 0,
            boost: 0,
            progress: initial.intro && !reducedMotion ? 0 : 1
        };
        const target = { x: 0.5, y: 0.5, active: 0 };
        const mouse = { x: 0.5, y: 0.5, active: 0 };

        let frameId = 0;
        let last = 0;
        let visible = true;
        let colorKey = "";

        function update(now: number) {
            frameId = requestAnimationFrame(update);
            const s = settingsRef.current;
            const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
            last = now;

            if (state.progress < 1) {
                state.progress = Math.min(
                    1,
                    state.progress + dt / INTRO_SECONDS
                );
                state.boost = Math.max(
                    state.boost,
                    (1 - state.progress) ** 2 * 1.4
                );
            }

            const motion = s.disableAnimation ? 0 : 1;
            const flight =
                (s.starSpeed / 10) * (s.direction === "backward" ? -1 : 1);
            state.time += dt * motion;
            state.gloss += dt * flight * motion;
            state.depth +=
                dt * flight * s.speed * motion * (1 + state.boost * 14);
            state.boost *= Math.exp(-dt * 1.3);
            if (state.boost < 0.001) state.boost = 0;

            const follow = 1 - Math.exp(-dt / 0.325);
            const active = s.mouseInteraction ? target.active : 0;
            mouse.x += (target.x - mouse.x) * follow;
            mouse.y += (target.y - mouse.y) * follow;
            mouse.active += (active - mouse.active) * follow;

            const colors = s.starColors?.slice(0, MAX_COLORS) ?? [];
            const key = colors.join("|");
            if (key !== colorKey) {
                colorKey = key;
                uniforms.uColors.value = Array.from(parseColors(colors));
                uniforms.uColorCount.value = colors.length;
            }

            const fade = Math.min(1, state.progress / 0.35);
            uniforms.uReveal.value = fade * fade * (3 - 2 * fade);
            uniforms.uWarp.value = state.boost;
            uniforms.uTime.value = state.time;
            uniforms.uRotationAngle.value = state.time * s.rotationSpeed;
            uniforms.uGloss.value = state.gloss;
            uniforms.uDepth.value = state.depth;
            uniforms.uFocal.value.set(s.focal);
            uniforms.uRotation.value.set(s.rotation);
            uniforms.uDensity.value = s.density;
            uniforms.uHueShift.value = s.hueShift;
            uniforms.uSpeed.value = s.speed;
            uniforms.uMouse.value[0] = mouse.x;
            uniforms.uMouse.value[1] = mouse.y;
            uniforms.uMouseActiveFactor.value = mouse.active;
            uniforms.uGlowIntensity.value = s.glowIntensity;
            uniforms.uSaturation.value = s.saturation;
            uniforms.uMouseRepulsion.value = s.mouseRepulsion;
            uniforms.uTwinkleIntensity.value = s.twinkleIntensity;
            uniforms.uRepulsionStrength.value = s.repulsionStrength;
            uniforms.uAutoCenterRepulsion.value = s.autoCenterRepulsion;

            renderer.render({ scene: mesh });
        }

        function setRunning(run: boolean) {
            if (run && !frameId) {
                last = 0;
                frameId = requestAnimationFrame(update);
            } else if (!run && frameId) {
                cancelAnimationFrame(frameId);
                frameId = 0;
            }
        }
        const syncRunning = () => setRunning(visible && !document.hidden);

        let width = 0;
        let height = 0;
        let ratio = 0;
        function resize() {
            const nextRatio =
                settingsRef.current.dpr ??
                Math.min(window.devicePixelRatio, touch ? 0.75 : 1);
            const w = ctn!.offsetWidth;
            const h = ctn!.offsetHeight;
            if (w === width && h === height && nextRatio === ratio) return;
            width = w;
            height = h;
            ratio = nextRatio;

            renderer.setSize(w * ratio, h * ratio);
            gl.canvas.style.width = `${w}px`;
            gl.canvas.style.height = `${h}px`;
            uniforms.uResolution.value[0] = gl.canvas.width;
            uniforms.uResolution.value[1] = gl.canvas.height;
            renderer.render({ scene: mesh });
        }

        function handlePointerMove(e: PointerEvent) {
            const rect = ctn!.getBoundingClientRect();
            target.x = (e.clientX - rect.left) / rect.width;
            target.y = 1 - (e.clientY - rect.top) / rect.height;
            target.active = 1;
        }
        function handlePointerLeave() {
            target.active = 0;
        }
        function handlePointerEnd(e: PointerEvent) {
            if (e.pointerType !== "mouse") target.active = 0;
        }

        const resizeObserver = new ResizeObserver(resize);
        const intersection = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            syncRunning();
        });

        gl.canvas.style.display = "block";
        ctn.appendChild(gl.canvas);
        resize();
        resizeObserver.observe(ctn);
        intersection.observe(ctn);
        document.addEventListener("visibilitychange", syncRunning);
        ctn.addEventListener("pointermove", handlePointerMove);
        ctn.addEventListener("pointerdown", handlePointerMove);
        ctn.addEventListener("pointerleave", handlePointerLeave);
        ctn.addEventListener("pointerup", handlePointerEnd);
        ctn.addEventListener("pointercancel", handlePointerEnd);
        syncRunning();

        return () => {
            setRunning(false);
            resizeObserver.disconnect();
            intersection.disconnect();
            document.removeEventListener("visibilitychange", syncRunning);
            ctn.removeEventListener("pointermove", handlePointerMove);
            ctn.removeEventListener("pointerdown", handlePointerMove);
            ctn.removeEventListener("pointerleave", handlePointerLeave);
            ctn.removeEventListener("pointerup", handlePointerEnd);
            ctn.removeEventListener("pointercancel", handlePointerEnd);
            if (gl.canvas.parentNode === ctn) {
                ctn.removeChild(gl.canvas);
            }
            gl.getExtension("WEBGL_lose_context")?.loseContext();
        };
    }, [transparent, layers, dpr]);

    return (
        <div
            ref={ctnDom}
            className={`galaxy-container${className ? ` ${className}` : ""}`}
            {...rest}
        />
    );
}
