import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  INTRO_TOTAL_DURATION,
  evaluateIntroState,
  type IntroPhase,
} from '../three/introChoreography';
import {
  applyTrexPose,
  createCrumbBurstSystem,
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

export function ThreeProfileCanvas({
  introSkipped,
  introRunId,
  onIntroPhaseChange,
  onIntroComplete,
}: ThreeProfileCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const introSkippedRef = useRef<boolean>(introSkipped);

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

    let disposed = false;
    let isHeroVisible = true;
    let isPausedOffscreen = false;
    let frameHandle: number | ReturnType<typeof setTimeout> = 0;
    let syncTimer: ReturnType<typeof setTimeout> | null = null;

    const probeCanvas = document.createElement('canvas');
    const probeGl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    const isSoftwareGl = probeGl ? detectSoftwareWebGL(probeGl) : false;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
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

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x011a19);
    scene.fog = new THREE.FogExp2(0x011a19, 0.032);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 90);
    const initialIntro = evaluateIntroState(introSkippedRef.current ? INTRO_TOTAL_DURATION : 0);
    camera.position.set(...initialIntro.cameraPos);

    const orbit = new OrbitControls(camera, renderer.domElement);
    orbit.target.set(...initialIntro.lookAt);
    orbit.enableDamping = !isSoftwareGl;
    orbit.dampingFactor = 0.07;
    orbit.enablePan = false;
    orbit.enableZoom = false;
    orbit.minDistance = 5.4;
    orbit.maxDistance = 18.0;
    orbit.minPolarAngle = 0.25;
    orbit.maxPolarAngle = Math.PI * 0.465;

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

    let introElapsed = introSkippedRef.current ? INTRO_TOTAL_DURATION : 0;
    let introFinishedNotified = introSkippedRef.current;
    let lastPhase: IntroPhase = initialIntro.phase;
    let lastStepIndex = -1;
    let burstFired = {
      r: introSkippedRef.current,
      e: introSkippedRef.current,
      x: introSkippedRef.current,
      media: introSkippedRef.current,
    };

    resetIntroRef.current = () => {
      introElapsed = 0;
      introFinishedNotified = false;
      lastPhase = 'walk-in';
      lastStepIndex = -1;
      burstFired = { r: false, e: false, x: false, media: false };
      crumbs.reset();
      monument.letterR.scale.setScalar(1);
      monument.letterE.scale.setScalar(1);
      monument.letterX.scale.setScalar(1);
      monument.mediaGroup.scale.setScalar(1);
      monument.root.visible = true;
      callbacksRef.current.onIntroPhaseChange?.('walk-in');
    };

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || disposed) return;
      const w = Math.max(1, entry.contentRect.width);
      const h = Math.max(1, entry.contentRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    ro.observe(container);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      if (typeof frameHandle === 'number') cancelAnimationFrame(frameHandle);
      if (syncTimer) clearTimeout(syncTimer);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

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
      const rawDelta = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (introSkippedRef.current && introElapsed < INTRO_TOTAL_DURATION) {
        introElapsed = INTRO_TOTAL_DURATION;
        burstFired = { r: true, e: true, x: true, media: true };
      } else {
        introElapsed += rawDelta;
      }

      const introState = evaluateIntroState(introElapsed);

      if (introState.phase !== lastPhase) {
        lastPhase = introState.phase;
        callbacksRef.current.onIntroPhaseChange?.(introState.phase);
      }

      if (introState.phase === 'interactive' && !introFinishedNotified) {
        introFinishedNotified = true;
        camera.position.set(...introState.cameraPos);
        orbit.target.set(...introState.lookAt);
        callbacksRef.current.onIntroComplete?.();
      }

      applyTrexPose(trex, introState);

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

      if (introState.phase !== 'interactive') {
        orbit.enabled = false;
        camera.position.set(...introState.cameraPos);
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
      stage.dispose();
      trex.dispose();
      monument.dispose();
      crumbs.dispose();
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
      className="absolute inset-0 z-0 h-full w-full overflow-hidden bg-[#011A19]"
    />
  );
}
