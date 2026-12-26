export type IntroPhase =
  | 'walk-in'
  | 'chomp-r'
  | 'chomp-e'
  | 'chomp-x'
  | 'chomp-media'
  | 'roar-settle'
  | 'interactive';

export type StationId =
  | 'overview'
  | 'services'
  | 'craft'
  | 'brands'
  | 'case-studies'
  | 'views'
  | 'contact';

export interface StationCameraPreset {
  id: StationId;
  code: string;
  label: string;
  shortLabel: string;
  subtitle: string;
  cameraPos: [number, number, number];
  lookAt: [number, number, number];
  plinthPos: [number, number, number];
  plinthYaw: number;
}

export interface IntroFrameState {
  phase: IntroPhase;
  elapsed: number;
  progress: number;
  trexX: number;
  trexZ: number;
  trexYaw: number;
  trexBobY: number;
  stridePhase: number;
  strideAmplitude: number;
  jawAngle: number;
  headPitch: number;
  torsoPitch: number;
  tailYaw: number;
  armSwing: number;
  letterScales: {
    r: number;
    e: number;
    x: number;
    media: number;
  };
  crumbTriggers: {
    r: boolean;
    e: boolean;
    x: boolean;
    media: boolean;
  };
  shockwaveStepIndex: number;
  flameIntensity: number;
  isBreathingFire: boolean;
  cameraPos: [number, number, number];
  lookAt: [number, number, number];
}

export const INTRO_TOTAL_DURATION = 6.2;

export const STATION_PRESETS: StationCameraPreset[] = [
  {
    id: 'overview',
    code: '00',
    label: 'Overview',
    shortLabel: 'Overview',
    subtitle: 'Rex Media Interactive Profile',
    cameraPos: [0, 3.3, 10.6],
    lookAt: [0, 1.5, 0],
    plinthPos: [0, 0, 0],
    plinthYaw: 0,
  },
  {
    id: 'services',
    code: '01',
    label: 'Services and Reels',
    shortLabel: 'Services',
    subtitle: '8 Core Services and 11 Clickable Reels',
    cameraPos: [-5.8, 3.2, 6.2],
    lookAt: [-9.2, 2.0, 2.8],
    plinthPos: [-10.8, 0, 2.2],
    plinthYaw: 1.05,
  },
  {
    id: 'craft',
    code: '02',
    label: 'Multiple Niches',
    shortLabel: 'Niches',
    subtitle: 'Automotive, Editorial, Horology, Fashion, Dining and More',
    cameraPos: [-4.8, 3.1, 1.2],
    lookAt: [-8.0, 2.0, -5.2],
    plinthPos: [-9.0, 0, -7.2],
    plinthYaw: 0.62,
  },
  {
    id: 'brands',
    code: '03',
    label: 'Partner Brands',
    shortLabel: 'Brands',
    subtitle: '34+ Global and Regional Brand Partners',
    cameraPos: [-1.8, 3.1, -2.8],
    lookAt: [-3.4, 2.0, -9.2],
    plinthPos: [-3.6, 0, -11.4],
    plinthYaw: 0.22,
  },
  {
    id: 'case-studies',
    code: '04',
    label: 'Case Studies',
    shortLabel: 'Case Studies',
    subtitle: 'Verified Growth Stories and Before After',
    cameraPos: [1.8, 3.1, -2.8],
    lookAt: [3.4, 2.0, -9.2],
    plinthPos: [3.6, 0, -11.4],
    plinthYaw: -0.22,
  },
  {
    id: 'views',
    code: '05',
    label: '70.3M+ Views',
    shortLabel: '70.3M+ Views',
    subtitle: '47 Verified View Count Snapshots 2024 to 2025',
    cameraPos: [4.8, 3.1, 1.2],
    lookAt: [8.0, 2.0, -5.2],
    plinthPos: [9.0, 0, -7.2],
    plinthYaw: -0.62,
  },
  {
    id: 'contact',
    code: '06',
    label: 'Contact Rex Media',
    shortLabel: 'Contact',
    subtitle: 'contact@rexmedia.ae and WhatsApp',
    cameraPos: [5.8, 3.2, 6.2],
    lookAt: [9.2, 2.0, 2.8],
    plinthPos: [10.8, 0, 2.2],
    plinthYaw: -1.05,
  },
];

export function getStationPreset(id: StationId): StationCameraPreset {
  return STATION_PRESETS.find((s) => s.id === id) ?? STATION_PRESETS[0];
}

export function shouldAutoSkipIntro(search: string): boolean {
  if (!search) return false;
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
  const val = params.get('autostart');
  return val === '1' || val === 'true';
}

/**
 * Adapts vertical FOV for narrow portrait screens (phones/foldables) while
 * keeping desktop/landscape framing locked at baseFov (44 deg).
 */
export function computeResponsiveCameraFov(aspect: number, baseFov = 44): number {
  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : 1.6;
  if (safeAspect >= 1.15) {
    return baseFov;
  }
  const t = clamp01((1.15 - safeAspect) / (1.15 - 0.42));
  return Math.round((baseFov + t * 22) * 10) / 10;
}

/**
 * Gently pulls the camera back on narrow portrait viewports so the full
 * T-Rex walk-in and REX MEDIA wordmark never clip at left/right edges.
 */
export function computeResponsiveDistanceScale(aspect: number): number {
  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : 1.6;
  if (safeAspect >= 1.1) {
    return 1;
  }
  const t = clamp01((1.1 - safeAspect) / (1.1 - 0.42));
  return Math.round((1 + t * 0.56) * 1000) / 1000;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpVec3(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

/**
 * Computes jaw snap curve around a chomp peak time:
 * opens wide just before impact, clamps shut sharply at `biteTime`.
 */
function computeBiteJaw(t: number, biteTime: number): { jaw: number; head: number; torso: number } {
  const openStart = biteTime - 0.34;
  const closeEnd = biteTime + 0.16;
  if (t < openStart || t > closeEnd) {
    return { jaw: 0.08, head: 0, torso: 0 };
  }
  if (t < biteTime) {
    const p = smoothstep(openStart, biteTime - 0.05, t);
    return {
      jaw: lerp(0.1, 0.78, p),
      head: lerp(0.0, -0.22, p),
      torso: lerp(0.0, -0.1, p),
    };
  }
  const snap = smoothstep(biteTime, biteTime + 0.09, t);
  const recover = smoothstep(biteTime + 0.09, closeEnd, t);
  return {
    jaw: lerp(0.78, 0.02, snap) + recover * 0.06,
    head: lerp(-0.22, 0.24, snap) * (1 - recover),
    torso: lerp(-0.1, 0.16, snap) * (1 - recover),
  };
}

/**
 * Deterministic choreography for the Rex Media Origami T-Rex intro:
 * 0.00 - 1.75s: walk-in from left frame (-10.4 -> -1.55)
 * 1.75 - 2.60s: chomp-r (R at x = 0.25)
 * 2.60 - 3.45s: chomp-e (E at x = 1.85)
 * 3.45 - 4.30s: chomp-x (X at x = 3.45)
 * 4.30 - 5.20s: chomp-media (MEDIA line swept below)
 * 5.20 - 6.20s: roar-settle (steps back to x = 0, turns smoothly forward, celebrates)
 * >= 6.20s: interactive settled state
 */
export function evaluateIntroState(elapsedRaw: number): IntroFrameState {
  const t = Math.max(0, elapsedRaw);
  const progress = clamp01(t / INTRO_TOTAL_DURATION);

  const biteR = 2.22;
  const biteE = 3.05;
  const biteX = 3.88;
  const biteMedia = 4.78;

  let phase: IntroPhase = 'interactive';
  if (t < 1.75) phase = 'walk-in';
  else if (t < 2.6) phase = 'chomp-r';
  else if (t < 3.45) phase = 'chomp-e';
  else if (t < 4.3) phase = 'chomp-x';
  else if (t < 5.2) phase = 'chomp-media';
  else if (t < INTRO_TOTAL_DURATION) phase = 'roar-settle';

  let trexX = 0;
  let trexZ = 0;
  let trexYaw = 0.28;
  let strideAmplitude = 0;
  let stridePhase = t * 9.2;

  if (t < 1.75) {
    const p = smoothstep(0, 1.75, t);
    trexX = lerp(-10.4, -1.35, p);
    trexYaw = Math.PI * 0.5;
    strideAmplitude = 1 - smoothstep(1.45, 1.75, t) * 0.65;
  } else if (t < 2.6) {
    const p = smoothstep(1.75, 2.25, t);
    trexX = lerp(-1.35, -0.55, p);
    trexYaw = Math.PI * 0.5;
    strideAmplitude = p < 0.8 ? 0.45 : 0.1;
  } else if (t < 3.45) {
    const p = smoothstep(2.6, 3.08, t);
    trexX = lerp(-0.55, 1.05, p);
    trexYaw = Math.PI * 0.5;
    strideAmplitude = p < 0.8 ? 0.55 : 0.1;
  } else if (t < 4.3) {
    const p = smoothstep(3.45, 3.92, t);
    trexX = lerp(1.05, 2.65, p);
    trexYaw = Math.PI * 0.5;
    strideAmplitude = p < 0.8 ? 0.55 : 0.1;
  } else if (t < 5.2) {
    const p = smoothstep(4.3, 4.95, t);
    trexX = lerp(2.65, 1.4, p);
    trexZ = lerp(0, 0.35, Math.sin(p * Math.PI));
    trexYaw = lerp(Math.PI * 0.5, Math.PI * 0.32, p);
    strideAmplitude = 0.5;
  } else if (t < INTRO_TOTAL_DURATION) {
    const p = smoothstep(5.2, INTRO_TOTAL_DURATION, t);
    trexX = lerp(1.4, 0, p);
    trexZ = lerp(0.15, 0, p);
    trexYaw = lerp(Math.PI * 0.32, 0.88, p);
    strideAmplitude = (1 - p) * 0.4;
  } else {
    trexX = 0;
    trexZ = 0;
    trexYaw = 0.88;
    strideAmplitude = 0;
    stridePhase = 0;
  }

  // Footstep shockwave integer triggers during walk-in
  const shockwaveStepIndex = t < 1.75 ? Math.floor((t * 9.2) / Math.PI) : -1;

  // Jaw / Head / Torso animation per phase
  const bR = computeBiteJaw(t, biteR);
  const bE = computeBiteJaw(t, biteE);
  const bX = computeBiteJaw(t, biteX);
  const bM = computeBiteJaw(t, biteMedia);

  let jawAngle = 0.14;
  let headPitch = 0;
  let torsoPitch = 0;

  let flameIntensity = 0;

  if (phase === 'roar-settle') {
    const roarP = Math.sin(smoothstep(5.22, 6.1, t) * Math.PI);
    jawAngle = lerp(0.14, 0.72, roarP);
    headPitch = lerp(0, -0.34, roarP);
    torsoPitch = lerp(0, -0.14, roarP);
    flameIntensity = Math.pow(roarP, 0.65);
  } else if (phase === 'interactive') {
    const idleCycle = t - INTRO_TOTAL_DURATION;
    jawAngle = 0.16 + Math.sin(idleCycle * 1.9) * 0.04;
    headPitch = Math.sin(idleCycle * 1.3) * 0.03;
    torsoPitch = Math.sin(idleCycle * 1.3 - 0.5) * 0.02;
  } else {
    jawAngle = Math.max(0.12, bR.jaw, bE.jaw, bX.jaw, bM.jaw);
    headPitch = bR.head + bE.head + bX.head + bM.head;
    torsoPitch = bR.torso + bE.torso + bX.torso + bM.torso;
  }

  const trexBobY =
    phase === 'interactive'
      ? Math.sin((t - INTRO_TOTAL_DURATION) * 2.1) * 0.035
      : Math.abs(Math.sin(stridePhase)) * 0.16 * strideAmplitude;

  const tailYaw =
    phase === 'interactive'
      ? Math.sin((t - INTRO_TOTAL_DURATION) * 1.7) * 0.09
      : Math.sin(stridePhase * 0.5) * 0.22;

  const armSwing =
    phase === 'interactive'
      ? Math.sin((t - INTRO_TOTAL_DURATION) * 2.1) * 0.06
      : Math.sin(stridePhase) * 0.25 * strideAmplitude;

  // Letter vanish scales cleanly snapped when chomp lands
  const scaleR = t < biteR ? 1 : 1 - smoothstep(biteR, biteR + 0.14, t);
  const scaleE = t < biteE ? 1 : 1 - smoothstep(biteE, biteE + 0.14, t);
  const scaleX = t < biteX ? 1 : 1 - smoothstep(biteX, biteX + 0.14, t);
  const scaleMedia = t < biteMedia ? 1 : 1 - smoothstep(biteMedia, biteMedia + 0.2, t);

  // Dynamic camera tracks left-to-center during walk & chomp, then pulls back into overview
  let cameraPos: [number, number, number] = [0, 3.3, 10.6];
  let lookAt: [number, number, number] = [0, 1.5, 0];

  if (t < 4.95) {
    const camTrack = smoothstep(0, 4.95, t);
    cameraPos = lerpVec3([-1.2, 2.35, 9.2], [1.85, 2.45, 8.8], camTrack);
    lookAt = lerpVec3([0.2, 1.55, 0], [1.35, 1.45, 0], camTrack);
  } else if (t < INTRO_TOTAL_DURATION) {
    const settleP = smoothstep(4.95, INTRO_TOTAL_DURATION, t);
    cameraPos = lerpVec3([1.85, 2.45, 8.8], [0, 3.3, 10.6], settleP);
    lookAt = lerpVec3([1.35, 1.45, 0], [0, 1.5, 0], settleP);
  }

  return {
    phase,
    elapsed: t,
    progress,
    trexX,
    trexZ,
    trexYaw,
    trexBobY,
    stridePhase,
    strideAmplitude,
    jawAngle,
    headPitch,
    torsoPitch,
    tailYaw,
    armSwing,
    letterScales: {
      r: scaleR,
      e: scaleE,
      x: scaleX,
      media: scaleMedia,
    },
    crumbTriggers: {
      r: t >= biteR,
      e: t >= biteE,
      x: t >= biteX,
      media: t >= biteMedia,
    },
    shockwaveStepIndex,
    flameIntensity,
    isBreathingFire: flameIntensity > 0.08,
    cameraPos,
    lookAt,
  };
}
