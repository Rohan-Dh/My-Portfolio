/** Observed interaction timings from the reference; artwork and renderer are local. */
export const HERO_SCENE = {
  entrance: 1900, idleDelay: 2600, radius: 90, mobileRadius: 65,
  idleRadiusScale: 0.6, outsideRadius: 25, mobileOutsideRadius: 18, magnification: 1.12, shockLifetime: 1.8, shockSpeed: 720,
  backgroundGap: 6.5, portraitGap: 2.4,
} as const;

export interface ScenePointer { x: number; y: number; dx: number; dy: number; movedAt: number; overControl: boolean }
export interface SceneState {
  startedAt: number;
  pointer: ScenePointer | null;
  inside: boolean;
  navigation: boolean;
  mode: "idle" | "pointer" | "control" | "navigation";
  lens: { x: number; y: number; vx: number; vy: number; scale: number; spring: number; radiusScale: number };
  shock: { x: number; y: number; at: number; count: number };
  intro: number;
  scroll: number;
}

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const focusPoint = (width: number, height: number) => width < 760
  ? { x: width * 0.52, y: height * 0.82 }
  : { x: width * 0.675, y: height * 0.37 };

export function createSceneState(width: number, height: number, now: number): SceneState {
  const focus = focusPoint(width, height);
  return {
    startedAt: now, pointer: null, inside: false, navigation: false, mode: "idle",
    lens: { ...focus, vx: 0, vy: 0, scale: 0, spring: 0, radiusScale: HERO_SCENE.idleRadiusScale },
    shock: { x: -10000, y: -10000, at: -100, count: 0 }, intro: 0, scroll: 0,
  };
}

export function moveScenePointer(state: SceneState, x: number, y: number, now: number, overControl: boolean, pointerType: string) {
  if (pointerType === "touch") return;
  const old = state.pointer;
  state.pointer = { x, y, dx: (old?.dx ?? 0) + (old ? x - old.x : 0), dy: (old?.dy ?? 0) + (old ? y - old.y : 0), movedAt: now, overControl };
  state.inside = true;
}

export function pressScene(state: SceneState, x: number, y: number, now: number, pointerType: string, interactive: boolean): boolean {
  if (pointerType === "touch" || interactive) return false;
  state.shock = { x, y, at: (now - state.startedAt) / 1000, count: state.shock.count + 1 };
  state.lens.spring += 0.35;
  return true;
}

export function stepScene(state: SceneState, width: number, height: number, now: number, delta: number, scroll: number, portraitAt?: (x: number, y: number) => boolean) {
  const frames = clamp(delta / (1000 / 60), 0.05, 3);
  const seconds = Math.max(0, (now - state.startedAt) / 1000);
  state.intro = clamp((now - state.startedAt) / HERO_SCENE.entrance);
  state.scroll = clamp(scroll);
  const pointer = state.pointer;
  const idle = !state.inside || !pointer || now - pointer.movedAt > HERO_SCENE.idleDelay;
  const focus = focusPoint(width, height);
  let x = focus.x + 110 * Math.sin(seconds * 0.45);
  let y = focus.y + 90 * Math.sin(seconds * 0.71 + 0.6);
  let visible = state.intro > 0.6 ? 1 : 0;
  state.mode = "idle";
  if (!idle && pointer) {
    x = pointer.x; y = pointer.y;
    visible = pointer.overControl ? 0 : 1;
    state.mode = pointer.overControl ? "control" : "pointer";
  }
  if (state.navigation) {
    x = state.lens.x; y = state.lens.y; visible = 0; state.mode = "navigation";
  }
  const follow = 1 - Math.pow(0.76, frames);
  const oldX = state.lens.x, oldY = state.lens.y;
  state.lens.x += (x - state.lens.x) * follow;
  state.lens.y += (y - state.lens.y) * follow;
  const radiusScale = portraitAt && !portraitAt(state.lens.x, state.lens.y)
    ? width < 760 ? HERO_SCENE.mobileOutsideRadius / HERO_SCENE.mobileRadius : HERO_SCENE.outsideRadius / HERO_SCENE.radius
    : state.mode === "idle" ? HERO_SCENE.idleRadiusScale : 1;
  state.lens.radiusScale += (radiusScale - state.lens.radiusScale) * follow;
  const velocityBlend = 1 - Math.pow(0.7, frames);
  state.lens.vx += ((state.lens.x - oldX) / frames - state.lens.vx) * velocityBlend;
  state.lens.vy += ((state.lens.y - oldY) / frames - state.lens.vy) * velocityBlend;
  const steps = Math.ceil(frames), part = frames / steps;
  for (let i = 0; i < steps; i++) {
    state.lens.spring += (visible - state.lens.scale) * 0.16 * part;
    state.lens.spring *= Math.pow(0.7, part);
    state.lens.scale = clamp(state.lens.scale + state.lens.spring * part, 0, 1.4);
  }
}

/** Crop our own photograph so its eye line occupies the same visual region as the reference. */
export function portraitPlacement(width: number, height: number, imageWidth: number, imageHeight: number) {
  const mobile = width < 760;
  const h = height * (mobile ? 1.35 : 1.8);
  const w = h * imageWidth / imageHeight;
  return { x: width * (mobile ? 0.64 : 0.76) - w * 0.5, y: height * (mobile ? 0.81 : 0.35) - h * 0.208, width: w, height: h };
}
