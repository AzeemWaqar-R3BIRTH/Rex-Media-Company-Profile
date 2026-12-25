import * as THREE from 'three';

export interface ExhibitionStage {
  root: THREE.Group;
  shockwaveRing: THREE.Mesh;
  update: (delta: number, elapsed: number) => void;
  triggerStepRipple: (x: number, z: number) => void;
  dispose: () => void;
}

function createShowroomFloorTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;
  const radial = ctx.createRadialGradient(cx, cy, 40, cx, cy, size * 0.5);
  radial.addColorStop(0, '#074B47');
  radial.addColorStop(0.35, '#033432');
  radial.addColorStop(0.75, '#012120');
  radial.addColorStop(1, '#011615');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(240, 237, 229, 0.08)';
  ctx.lineWidth = 1.5;
  [140, 240, 345, 440].forEach((r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Clean minimalist studio stage focused purely on the Origami T-Rex and REX MEDIA wordmark.
 */
export function createExhibitionStage(): ExhibitionStage {
  const root = new THREE.Group();
  root.name = 'RexStudioStage';

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  // Studio floor
  const floorTex = trackTex(createShowroomFloorTexture());
  const floorGeo = trackGeo(new THREE.CircleGeometry(36, 48));
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.72,
      metalness: 0.14,
    })
  );
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.position.y = -0.18;
  floorMesh.receiveShadow = true;
  root.add(floorMesh);

  // Central pedestal (top flush at y = 0 for clean T-Rex grounding)
  const obsidianMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x032422,
      roughness: 0.34,
      metalness: 0.35,
    })
  );
  const brassTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc9a96e,
      roughness: 0.24,
      metalness: 0.85,
    })
  );
  const topStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x053a38,
      roughness: 0.56,
      metalness: 0.18,
    })
  );

  const lowerStepGeo = trackGeo(new THREE.CylinderGeometry(4.3, 4.55, 0.09, 48));
  const lowerStep = new THREE.Mesh(lowerStepGeo, obsidianMat);
  lowerStep.position.y = -0.135;
  lowerStep.receiveShadow = true;
  root.add(lowerStep);

  const upperStepGeo = trackGeo(new THREE.CylinderGeometry(3.45, 3.65, 0.09, 48));
  const upperStep = new THREE.Mesh(upperStepGeo, topStoneMat);
  upperStep.position.y = -0.045;
  upperStep.receiveShadow = true;
  root.add(upperStep);

  const trimRingGeo = trackGeo(new THREE.TorusGeometry(3.46, 0.024, 10, 56));
  trimRingGeo.rotateX(Math.PI / 2);
  const trimRing = new THREE.Mesh(trimRingGeo, brassTrimMat);
  trimRing.position.y = 0.0;
  root.add(trimRing);

  // Footstep ripple ring
  const shockGeo = trackGeo(new THREE.RingGeometry(0.32, 0.44, 40));
  shockGeo.rotateX(-Math.PI / 2);
  const shockMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xf0ede5,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const shockwaveRing = new THREE.Mesh(shockGeo, shockMat);
  shockwaveRing.position.y = 0.015;
  root.add(shockwaveRing);

  let rippleAge = 1;

  // Subtle spatial depth dust motes
  const moteCount = 90;
  const motePositions = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 3.2 + Math.random() * 12;
    motePositions[i * 3] = Math.cos(angle) * radius;
    motePositions[i * 3 + 1] = 0.6 + Math.random() * 6;
    motePositions[i * 3 + 2] = Math.sin(angle) * radius;
  }
  const moteGeo = trackGeo(new THREE.BufferGeometry());
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const moteMat = trackMat(
    new THREE.PointsMaterial({
      color: 0xdbeae8,
      size: 0.055,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    })
  );
  const motes = new THREE.Points(moteGeo, moteMat);
  root.add(motes);

  return {
    root,
    shockwaveRing,
    triggerStepRipple: (x, z) => {
      shockwaveRing.position.x = x;
      shockwaveRing.position.z = z;
      shockwaveRing.scale.setScalar(0.6);
      shockMat.opacity = 0.45;
      rippleAge = 0;
    },
    update: (delta, elapsed) => {
      motes.rotation.y = elapsed * 0.018;

      if (rippleAge < 0.48) {
        rippleAge += delta;
        const p = Math.min(1, rippleAge / 0.48);
        shockwaveRing.scale.setScalar(0.6 + p * 2.2);
        shockMat.opacity = 0.42 * (1 - p);
      } else {
        shockMat.opacity = 0;
      }
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
