import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  INTRO_TOTAL_DURATION,
  computeResponsiveCameraFov,
  computeResponsiveDistanceScale,
  evaluateIntroState,
  type IntroPhase,
} from '../three/introChoreography';
import {
  applyTrexPose,
  createCrumbBurstSystem,
  createFlameBreathSystem,
  createOrigamiTrexRig,
  createRexWordMonument,
} from '../three/trexModel';
import { createExhibitionStage } from '../three/companyProfileStage';

interface ThreeProfileCanvasProps {
  introSkipped: boolean;
  introRunId: number;
  onIntroPhaseChange?: (phase: IntroPhase) => void;
  onIntroComplete?: () => void;
}

function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const unmasked = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '') : '';
    const basic = String(gl.getParameter(gl.RENDERER) || '');
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(`${unmasked} ${basic}`);
  } catch {
    return false;
  }
}

function scaleCameraFromLookAt(
  cameraPos: [number, number, number],
  lookAt: [number, number, number],
  distanceScale: number
): [number, number, number] {
  if (distanceScale === 1) return cameraPos;
  return [
    lookAt[0] + (cameraPos[0] - lookAt[0]) * distanceScale,
    lookAt[1] + (cameraPos[1] - lookAt[1]) * distanceScale,
    lookAt[2] + (cameraPos[2] - lookAt[2]) * distanceScale,
  ];
}

export function ThreeProfileCanvas({
  introSkipped,
  introRunId,
  onIntroPhaseChange,
  onIntroComplete,
}: ThreeProfileCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const introSkippedRef = useRef<boolean>(introSkipped);
  const [webglFallback, setWebglFallback] = useState(false);

  const callbacksRef = useRef({
    onIntroPhaseChange,
    onIntroComplete,
  });
  callbacksRef.current = {
    onIntroPhaseChange,
    onIntroComplete,
  };

  useEffect(() => {
    introSkippedRef.current = introSkipped;
  }, [introSkipped]);

  const resetIntroRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    if (introRunId > 0) {
      resetIntroRef.current?.();
    }
  }, [introRunId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const probeCanvas = document.createElement('canvas');
    const probeGl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!probeGl) {
      setWebglFallback(true);
      callbacksRef.current.onIntroPhaseChange?.('interactive');
      callbacksRef.current.onIntroComplete?.();
      return;
    }

    let disposed = false;
    let isHeroVisible = true;
    let isPausedOffscreen = false;
    let frameHandle: number | ReturnType<typeof setTimeout> = 0;
    let syncTimer: ReturnType<typeof setTimeout> | null = null;
    const isSoftwareGl = detectSoftwareWebGL(probeGl);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFallback(true);
      callbacksRef.current.onIntroPhaseChange?.('interactive');
      callbacksRef.current.onIntroComplete?.();
      return;
    }

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-label', 'Rex Media Interactive 3D Company Profile');

    container.appendChild(renderer.domElement);

    const width = Math.max(1, container.clientWidth || window.innerWidth);
    const height = Math.max(1, container.clientHeight || window.innerHeight);
    renderer.setSize(width, height, false);

    let aspect = width / height;
    let distanceScale = computeResponsiveDistanceScale(aspect);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x011a19);
    scene.fog = new THREE.FogExp2(0x011a19, 0.032);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();

    const startSettled = introSkippedRef.current || prefersReducedMotion;
    const camera = new THREE.PerspectiveCamera(
      computeResponsiveCameraFov(aspect),
      aspect,
      0.1,
      90
    );
    const initialIntro = evaluateIntroState(startSettled ? INTRO_TOTAL_DURATION : 0);
    const initialScaledCam = scaleCameraFromLookAt(
      initialIntro.cameraPos,
      initialIntro.lookAt,
      distanceScale
    );
    camera.position.set(...initialScaledCam);

    const orbit = new OrbitControls(camera, renderer.domElement);
    orbit.target.set(...initialIntro.lookAt);
    orbit.enableDamping = !isSoftwareGl;
    orbit.dampingFactor = 0.07;
    orbit.enablePan = false;
    orbit.enableZoom = false;
    orbit.minDistance = 5.4 * distanceScale;
    orbit.maxDistance = 18.0 * distanceScale;
    orbit.minPolarAngle = 0.25;
    orbit.maxPolarAngle = Math.PI * 0.465;

    // Allow vertical touch swipes on phones/tablets to scroll the page smoothly
    // while horizontal touch drags orbit the 3D scene.
    renderer.domElement.style.touchAction = 'pan-y';

    const hemiLight = new THREE.HemisphereLight(0xd9efec, 0x032422, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.35);
    keyLight.position.set(8.5, 13, 9.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 36;
      keyLight.shadow.camera.left = -12;
      keyLight.shadow.camera.right = 12;
      keyLight.shadow.camera.top = 12;
      keyLight.shadow.camera.bottom = -12;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7be0d4, 1.15);
    rimLight.position.set(-9, 6, -8);
    scene.add(rimLight);

    const stage = createExhibitionStage();
    scene.add(stage.root);

    const trex = createOrigamiTrexRig();
    scene.add(trex.root);

    const monument = createRexWordMonument();
    scene.add(monument.root);

    const crumbs = createCrumbBurstSystem(96);
    scene.add(crumbs.mesh);

    const flameBreath = createFlameBreathSystem(180);
    scene.add(flameBreath.group);

    let introElapsed = startSettled ? INTRO_TOTAL_DURATION : 0;
    let introFinishedNotified = startSettled;
    let lastPhase: IntroPhase = initialIntro.phase;
    let lastStepIndex = -1;
    let burstFired = {
      r: startSettled,
      e: startSettled,
      x: startSettled,
      media: startSettled,
    };

    if (startSettled) {
      callbacksRef.current.onIntroPhaseChange?.('interactive');
      callbacksRef.current.onIntroComplete?.();
    }

    resetIntroRef.current = () => {
      introElapsed = prefersReducedMotion ? INTRO_TOTAL_DURATION : 0;
      introFinishedNotified = prefersReducedMotion;
      lastPhase = prefersReducedMotion ? 'interactive' : 'walk-in';
      lastStepIndex = -1;
      burstFired = {
        r: prefersReducedMotion,
        e: prefersReducedMotion,
        x: prefersReducedMotion,
        media: prefersReducedMotion,
      };
      crumbs.reset();
      flameBreath.reset();
      monument.letterR.scale.setScalar(1);
      monument.letterE.scale.setScalar(1);
      monument.letterX.scale.setScalar(1);
      monument.mediaGroup.scale.setScalar(1);
      monument.root.visible = !prefersReducedMotion;
      callbacksRef.current.onIntroPhaseChange?.(lastPhase);
    };

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || disposed) return;
      const w = Math.max(1, entry.contentRect.width);
      const h = Math.max(1, entry.contentRect.height);
      const nextAspect = w / h;
      const prevDistanceScale = distanceScale;
      aspect = nextAspect;
      distanceScale = computeResponsiveDistanceScale(nextAspect);

      camera.aspect = nextAspect;
      camera.fov = computeResponsiveCameraFov(nextAspect);
      camera.updateProjectionMatrix();
      orbit.minDistance = 5.4 * distanceScale;
      orbit.maxDistance = 18.0 * distanceScale;

      if (
        introFinishedNotified &&
        Math.abs(distanceScale - prevDistanceScale) > 0.001
      ) {
        const ratio = distanceScale / prevDistanceScale;
        const offset = camera.position.clone().sub(orbit.target).multiplyScalar(ratio);
        camera.position.copy(orbit.target).add(offset);
      }

      renderer.setSize(w, h, false);
    });
    ro.observe(container);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      if (typeof frameHandle === 'number') cancelAnimationFrame(frameHandle);
      if (syncTimer) clearTimeout(syncTimer);
      setWebglFallback(true);
    };
    const onContextRestored = () => {
      setWebglFallback(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const afterDraw = (next: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameHandle = requestAnimationFrame(next);
        return;
      }
      gl.flush();
      const deadline = performance.now() + 80;
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const status = gl.clientWaitSync(sync, 0, 0);
        if (
          status === gl.ALREADY_SIGNALED ||
          status === gl.CONDITION_SATISFIED ||
          performance.now() >= deadline
        ) {
          gl.deleteSync(sync);
          const breathMs = introFinishedNotified ? 55 : 22;
          syncTimer = setTimeout(() => {
            if (!disposed) {
              frameHandle = requestAnimationFrame(next);
            }
          }, breathMs);
          return;
        }
        syncTimer = setTimeout(poll, 4);
      };
      syncTimer = setTimeout(poll, 0);
    };

    let lastTime = performance.now();

    const tick = () => {
      if (disposed) return;
      if (!isHeroVisible) {
        isPausedOffscreen = true;
        return;
      }
      isPausedOffscreen = false;

      const now = performance.now();
      const wallDelta = Math.max(0.001, (now - lastTime) / 1000);
      const rawDelta = Math.min(0.05, wallDelta);
      const introDelta = Math.min(0.25, wallDelta);
      lastTime = now;

      if ((introSkippedRef.current || prefersReducedMotion) && introElapsed < INTRO_TOTAL_DURATION) {
        introElapsed = INTRO_TOTAL_DURATION;
        burstFired = { r: true, e: true, x: true, media: true };
      } else {
        introElapsed += introDelta;
      }

      const introState = evaluateIntroState(introElapsed);
      const scaledCamPos = scaleCameraFromLookAt(
        introState.cameraPos,
        introState.lookAt,
        distanceScale
      );

      if (introState.phase !== lastPhase) {
        lastPhase = introState.phase;
        callbacksRef.current.onIntroPhaseChange?.(introState.phase);
      }

      if (introState.phase === 'interactive' && !introFinishedNotified) {
        introFinishedNotified = true;
        camera.position.set(...scaledCamPos);
        orbit.target.set(...introState.lookAt);
        callbacksRef.current.onIntroComplete?.();
      }

      applyTrexPose(trex, introState);
      trex.root.updateMatrixWorld(true);

      if (
        introState.shockwaveStepIndex >= 0 &&
        introState.shockwaveStepIndex !== lastStepIndex
      ) {
        lastStepIndex = introState.shockwaveStepIndex;
        stage.triggerStepRipple(introState.trexX, introState.trexZ);
      }

      const checkPartBurst = (part: 'r' | 'e' | 'x' | 'media') => {
        if (introState.crumbTriggers[part] && !burstFired[part]) {
          burstFired[part] = true;
          crumbs.spawnBurst(monument.getWorldPositionForPart(part), part === 'media' ? 30 : 22);
        }
      };
      checkPartBurst('r');
      checkPartBurst('e');
      checkPartBurst('x');
      checkPartBurst('media');

      monument.letterR.scale.setScalar(Math.max(0.0001, introState.letterScales.r));
      monument.letterR.visible = introState.letterScales.r > 0.01;
      monument.letterE.scale.setScalar(Math.max(0.0001, introState.letterScales.e));
      monument.letterE.visible = introState.letterScales.e > 0.01;
      monument.letterX.scale.setScalar(Math.max(0.0001, introState.letterScales.x));
      monument.letterX.visible = introState.letterScales.x > 0.01;
      monument.mediaGroup.scale.setScalar(Math.max(0.0001, introState.letterScales.media));
      monument.mediaGroup.visible = introState.letterScales.media > 0.01;
      monument.root.visible =
        monument.letterR.visible ||
        monument.letterE.visible ||
        monument.letterX.visible ||
        monument.mediaGroup.visible;

      crumbs.update(rawDelta);
      flameBreath.update(
        rawDelta,
        introState.flameIntensity,
        trex.mouthAnchor,
        trex.mouthAimTarget
      );

      if (introState.phase !== 'interactive') {
        orbit.enabled = false;
        camera.position.set(...scaledCamPos);
        orbit.target.set(...introState.lookAt);
        camera.lookAt(orbit.target);
      } else {
        orbit.enabled = true;
        orbit.update();
      }

      stage.update(rawDelta, now * 0.001);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameHandle = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry || disposed) return;
        isHeroVisible = entry.isIntersecting;
        if (isHeroVisible && isPausedOffscreen) {
          isPausedOffscreen = false;
          lastTime = performance.now();
          if (isSoftwareGl) {
            tick();
          } else {
            frameHandle = requestAnimationFrame(tick);
          }
        }
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    if (isSoftwareGl) {
      tick();
    } else {
      frameHandle = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      if (typeof frameHandle === 'number') cancelAnimationFrame(frameHandle);
      if (syncTimer) clearTimeout(syncTimer);
      io.disconnect();
      ro.disconnect();
      orbit.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      stage.dispose();
      trex.dispose();
      monument.dispose();
      crumbs.dispose();
      flameBreath.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="three-profile-canvas"
      className="absolute inset-0 z-0 h-full w-full overflow-hidden bg-[#011A19] touch-pan-y"
    >
      {webglFallback && (
        <div
          aria-label="Rex Media Studio Mascot"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center bg-radial from-[#074B47] via-[#022422] to-[#011A19]"
        >
          <svg
            width="180"
            height="152"
            viewBox="0 0 64 54"
            fill="none"
            aria-hidden="true"
            className="w-36 sm:w-44 h-auto drop-shadow-2xl"
          >
            <polygon
              points="8,14 14,4 16,18 28,22 39,10 56,10 59,23 47,23 55,29 50,33 41,28 36,36 28,46 18,40 16,52 10,32 2,22"
              fill="#F0EDE5"
            />
            <polygon points="37,33 44,38 42,41 35,36" fill="#B8D6D3" />
          </svg>
          <p className="mt-5 font-display text-3xl sm:text-5xl font-bold tracking-[0.14em] text-[#F0EDE5]">
            REX MEDIA
          </p>
        </div>
      )}
    </div>
  );
}
