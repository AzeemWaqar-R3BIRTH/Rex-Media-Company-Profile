import * as THREE from 'three';
import type { IntroFrameState } from './introChoreography';

export interface TrexRig {
  root: THREE.Group;
  hipsPivot: THREE.Group;
  torsoGroup: THREE.Group;
  tailPivot: THREE.Group;
  neckPivot: THREE.Group;
  lowerJawPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  mouthAnchor: THREE.Object3D;
  mouthAimTarget: THREE.Object3D;
  dispose: () => void;
}

export interface RexWordMonument {
  root: THREE.Group;
  letterR: THREE.Group;
  letterE: THREE.Group;
  letterX: THREE.Group;
  mediaGroup: THREE.Group;
  getWorldPositionForPart: (part: 'r' | 'e' | 'x' | 'media') => THREE.Vector3;
  dispose: () => void;
}

export interface CrumbBurstSystem {
  mesh: THREE.InstancedMesh;
  spawnBurst: (origin: THREE.Vector3, count?: number) => void;
  update: (delta: number) => void;
  reset: () => void;
  dispose: () => void;
}

export interface FlameBreathSystem {
  group: THREE.Group;
  update: (
    delta: number,
    flameIntensity: number,
    mouthAnchor: THREE.Object3D,
    mouthAimTarget: THREE.Object3D
  ) => void;
  reset: () => void;
  dispose: () => void;
}

/**
 * Helper to create centered extruded silhouette along Z-axis (depth = X width for side-profile shapes,
 * rotated +90deg around Y so side silhouette spans Z-Y and extrudes symmetrically along X).
 */
function createSideExtrudedGeometry(
  points: [number, number][],
  halfThickness: number,
  bevelSize = 0.028
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) {
    shape.lineTo(points[i][0], points[i][1]);
  }
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: halfThickness * 2,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize: bevelSize * 0.85,
    bevelSegments: 2,
    curveSegments: 1,
  });

  // ExtrudeGeometry spans XY with Z depth [0..depth].
  // Shift Z to center [-halfThickness..+halfThickness], then rotate +PI/2 around Y
  // so old +X becomes -Z (wait: rotateY(-PI/2): old +X -> +Z, old Z -> -X).
  // Wait: RotateY(-PI/2): x' = z, z' = +x! Let's use rotateY(-Math.PI / 2) so 2D X maps to +Z (forward)!
  geom.translate(0, 0, -halfThickness);
  geom.rotateY(-Math.PI / 2);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds the articulated multi-part Origami 3D T-Rex mascot matching Rex Media's logo silhouette.
 * Local forward axis = +Z, ground contact at y = 0.
 */
export function createOrigamiTrexRig(): TrexRig {
  const root = new THREE.Group();
  root.name = 'RexMediaMascot';

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const track = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Distinct PBR material surfaces with >= 0.30 roughness spread
  const ivoryMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf0ede5,
      roughness: 0.62,
      metalness: 0.05,
      flatShading: true,
    })
  );

  const creamFoldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe3dfd3,
      roughness: 0.56,
      metalness: 0.08,
      flatShading: true,
    })
  );

  const tealJointMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x043937,
      roughness: 0.28,
      metalness: 0.42,
      flatShading: true,
    })
  );

  const brassAccentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd4b26f,
      roughness: 0.22,
      metalness: 0.85,
    })
  );

  const hipsPivot = new THREE.Group();
  hipsPivot.position.set(0, 1.04, 0);
  root.add(hipsPivot);

  // Torso group angled upward-forward matching origami chest profile
  const torsoGroup = new THREE.Group();
  hipsPivot.add(torsoGroup);

  const torsoGeo = track(
    createSideExtrudedGeometry(
      [
        [-0.44, -0.34],
        [0.24, -0.18],
        [0.64, 0.52],
        [0.42, 0.94],
        [-0.14, 0.56],
        [-0.58, 0.14],
      ],
      0.34,
      0.03
    )
  );
  const torsoMesh = new THREE.Mesh(torsoGeo, ivoryMat);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  torsoGroup.add(torsoMesh);

  // Origami spine crest accent strips (teal metal contrast)
  const dorsalGeo = track(
    createSideExtrudedGeometry(
      [
        [-0.46, 0.14],
        [-0.16, 0.52],
        [0.36, 0.92],
        [0.26, 0.98],
        [-0.24, 0.6],
        [-0.56, 0.22],
      ],
      0.11,
      0.015
    )
  );
  const dorsalMesh = new THREE.Mesh(dorsalGeo, tealJointMat);
  dorsalMesh.castShadow = true;
  torsoGroup.add(dorsalMesh);

  // Tail pivot attached cleanly at hip rear (-Z)
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.04, -0.4);
  torsoGroup.add(tailPivot);

  const tailBaseGeo = track(
    createSideExtrudedGeometry(
      [
        [0.06, -0.26],
        [0.06, 0.2],
        [-0.78, 0.56],
        [-0.68, 0.14],
      ],
      0.24,
      0.024
    )
  );
  const tailBaseMesh = new THREE.Mesh(tailBaseGeo, ivoryMat);
  tailBaseMesh.castShadow = true;
  tailPivot.add(tailBaseMesh);

  // Sharp swept origami tail tip pointing upward-back like logo
  const tailTipGeo = track(
    createSideExtrudedGeometry(
      [
        [-0.66, 0.16],
        [-0.78, 0.56],
        [-1.08, 1.38],
        [-0.9, 0.62],
      ],
      0.13,
      0.018
    )
  );
  const tailTipMesh = new THREE.Mesh(tailTipGeo, creamFoldMat);
  tailTipMesh.castShadow = true;
  tailPivot.add(tailTipMesh);

  // Neck + Upper Head pivot at top-front of chest
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.86, 0.48);
  torsoGroup.add(neckPivot);

  // Geometric upper skull & flat boxy snout
  const upperHeadGeo = track(
    createSideExtrudedGeometry(
      [
        [-0.22, -0.14],
        [-0.08, 0.58],
        [0.72, 0.58],
        [0.88, 0.12],
        [0.24, 0.08],
        [0.14, -0.12],
      ],
      0.29,
      0.025
    )
  );
  const upperHeadMesh = new THREE.Mesh(upperHeadGeo, ivoryMat);
  upperHeadMesh.castShadow = true;
  upperHeadMesh.receiveShadow = true;
  neckPivot.add(upperHeadMesh);

  // Dark inner upper palate for dramatic V-jaw silhouette
  const palateGeo = track(
    createSideExtrudedGeometry(
      [
        [0.18, 0.04],
        [0.84, 0.11],
        [0.76, 0.17],
        [0.22, 0.12],
      ],
      0.22,
      0.01
    )
  );
  const palateMesh = new THREE.Mesh(palateGeo, tealJointMat);
  neckPivot.add(palateMesh);

  // Subtle geometric eye slits (left & right side of upper head)
  const eyeGeo = track(new THREE.BoxGeometry(0.66, 0.085, 0.12));
  const eyeMesh = new THREE.Mesh(eyeGeo, tealJointMat);
  eyeMesh.position.set(0, 0.36, 0.24);
  neckPivot.add(eyeMesh);

  // Hinged Lower Jaw (rotates +X to snap wide open)
  const lowerJawPivot = new THREE.Group();
  lowerJawPivot.position.set(0, 0.03, 0.16);
  neckPivot.add(lowerJawPivot);

  // Mouth anchors inside neckPivot for firing flames cleanly along the jaw center
  const mouthAnchor = new THREE.Object3D();
  mouthAnchor.position.set(0, -0.02, 0.56);
  neckPivot.add(mouthAnchor);

  const mouthAimTarget = new THREE.Object3D();
  mouthAimTarget.position.set(0, -0.1, 1.56);
  neckPivot.add(mouthAimTarget);

  const lowerJawGeo = track(
    createSideExtrudedGeometry(
      [
        [-0.06, -0.16],
        [0.64, -0.12],
        [0.52, -0.26],
        [-0.1, -0.24],
      ],
      0.23,
      0.02
    )
  );
  const lowerJawMesh = new THREE.Mesh(lowerJawGeo, creamFoldMat);
  lowerJawMesh.castShadow = true;
  lowerJawPivot.add(lowerJawMesh);

  // Tiny origami T-Rex forelimbs (left & right)
  const armGeo = track(
    createSideExtrudedGeometry(
      [
        [-0.06, 0.05],
        [0.34, -0.18],
        [0.24, -0.32],
        [-0.08, -0.08],
      ],
      0.075,
      0.014
    )
  );

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.34, 0.42, 0.38);
  torsoGroup.add(leftArmPivot);
  const leftArmMesh = new THREE.Mesh(armGeo, ivoryMat);
  leftArmMesh.castShadow = true;
  leftArmPivot.add(leftArmMesh);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.34, 0.42, 0.38);
  torsoGroup.add(rightArmPivot);
  const rightArmMesh = new THREE.Mesh(armGeo, ivoryMat);
  rightArmMesh.castShadow = true;
  rightArmPivot.add(rightArmMesh);

  // Articulated Hind Legs grounded precisely to y = 0 (hips at y = 1.04)
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.32, 0.02, -0.04);

    // Hip cylindrical accent cap
    const hipCapGeo = track(new THREE.CylinderGeometry(0.16, 0.16, 0.18, 6));
    hipCapGeo.rotateZ(Math.PI * 0.5);
    const hipCap = new THREE.Mesh(hipCapGeo, tealJointMat);
    legPivot.add(hipCap);

    // Angular origami thigh + shin + sharp claw-foot reaching down to -1.06 (world y = 0)
    const thighShinGeo = track(
      createSideExtrudedGeometry(
        [
          [-0.18, 0.14],
          [0.24, -0.08],
          [0.06, -0.56],
          [0.28, -0.98],
          [0.54, -1.05],
          [-0.04, -1.06],
          [-0.22, -0.54],
        ],
        0.13,
        0.02
      )
    );
    const legMesh = new THREE.Mesh(thighShinGeo, side === -1 ? creamFoldMat : ivoryMat);
    legMesh.castShadow = true;
    legMesh.receiveShadow = true;
    legPivot.add(legMesh);

    return legPivot;
  };

  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);
  hipsPivot.add(leftLegPivot);
  hipsPivot.add(rightLegPivot);

  return {
    root,
    hipsPivot,
    torsoGroup,
    tailPivot,
    neckPivot,
    lowerJawPivot,
    leftLegPivot,
    rightLegPivot,
    leftArmPivot,
    rightArmPivot,
    mouthAnchor,
    mouthAimTarget,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

/**
 * Applies deterministic IntroFrameState pose onto the articulated Origami T-Rex.
 */
export function applyTrexPose(rig: TrexRig, state: IntroFrameState): void {
  rig.root.position.set(state.trexX, state.trexBobY, state.trexZ);
  rig.root.rotation.y = state.trexYaw;

  rig.torsoGroup.rotation.x = state.torsoPitch;
  rig.neckPivot.rotation.x = state.headPitch;
  rig.lowerJawPivot.rotation.x = state.jawAngle;
  rig.tailPivot.rotation.y = state.tailYaw;

  const legSwing = Math.sin(state.stridePhase) * 0.52 * state.strideAmplitude;
  rig.leftLegPivot.rotation.x = legSwing;
  rig.rightLegPivot.rotation.x = -legSwing;

  rig.leftArmPivot.rotation.x = -state.armSwing;
  rig.rightArmPivot.rotation.x = state.armSwing;
}

/**
 * Helper to create crisp flat-sided geometric 3D Shape letters matching image_f2da9d99.png
 */
function createLetterMesh(
  shapes: THREE.Shape[],
  material: THREE.Material,
  depth = 0.36,
  geometries: THREE.BufferGeometry[]
): THREE.Mesh {
  const geo = new THREE.ExtrudeGeometry(shapes, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.02,
    bevelSegments: 1,
    curveSegments: 6,
  });
  geo.translate(0, 0, -depth * 0.5);
  geo.computeVertexNormals();
  geometries.push(geo);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function shapeRect(x: number, y: number, w: number, h: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(x, y);
  s.lineTo(x + w, y);
  s.lineTo(x + w, y + h);
  s.lineTo(x, y + h);
  s.closePath();
  return s;
}

function buildLetterR(): THREE.Shape[] {
  const outer = new THREE.Shape();
  // Clean bold sans geometric R (0..1.1 wide, 0..1.65 tall)
  outer.moveTo(0, 0);
  outer.lineTo(0.28, 0);
  outer.lineTo(0.28, 0.68);
  outer.lineTo(0.54, 0.68);
  outer.lineTo(0.84, 0);
  outer.lineTo(1.16, 0);
  outer.lineTo(0.82, 0.72);
  outer.quadraticCurveTo(1.1, 0.84, 1.1, 1.18);
  outer.quadraticCurveTo(1.1, 1.65, 0.58, 1.65);
  outer.lineTo(0, 1.65);
  outer.closePath();

  const hole = new THREE.Path();
  hole.moveTo(0.28, 0.94);
  hole.lineTo(0.56, 0.94);
  hole.quadraticCurveTo(0.82, 0.94, 0.82, 1.17);
  hole.quadraticCurveTo(0.82, 1.39, 0.56, 1.39);
  hole.lineTo(0.28, 1.39);
  hole.closePath();
  outer.holes.push(hole);
  return [outer];
}

function buildLetterE(): THREE.Shape[] {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(1.02, 0);
  s.lineTo(1.02, 0.27);
  s.lineTo(0.28, 0.27);
  s.lineTo(0.28, 0.7);
  s.lineTo(0.92, 0.7);
  s.lineTo(0.92, 0.96);
  s.lineTo(0.28, 0.96);
  s.lineTo(0.28, 1.38);
  s.lineTo(1.0, 1.38);
  s.lineTo(1.0, 1.65);
  s.lineTo(0, 1.65);
  s.closePath();
  return [s];
}

function buildLetterX(): THREE.Shape[] {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(0.32, 0);
  s.lineTo(0.58, 0.58);
  s.lineTo(0.84, 0);
  s.lineTo(1.16, 0);
  s.lineTo(0.75, 0.84);
  s.lineTo(1.14, 1.65);
  s.lineTo(0.82, 1.65);
  s.lineTo(0.58, 1.1);
  s.lineTo(0.34, 1.65);
  s.lineTo(0.02, 1.65);
  s.lineTo(0.41, 0.84);
  s.closePath();
  return [s];
}

/**
 * Builds crisp 3D monument blocks for "REX" + "MEDIA ———" positioned in center-right
 * for the T-Rex to walk across and devour sequentially.
 */
export function createRexWordMonument(): RexWordMonument {
  const root = new THREE.Group();
  root.name = 'RexWordMonument';

  const geometries: THREE.BufferGeometry[] = [];
  const letterMat = new THREE.MeshStandardMaterial({
    color: 0xf0ede5,
    roughness: 0.45,
    metalness: 0.08,
  });
  const mediaMat = new THREE.MeshStandardMaterial({
    color: 0xcbe2df,
    roughness: 0.42,
    metalness: 0.14,
  });

  const makePart = (
    name: string,
    shapes: THREE.Shape[],
    xPos: number,
    yPos: number,
    mat: THREE.Material,
    depth: number
  ): THREE.Group => {
    const g = new THREE.Group();
    g.name = name;
    g.position.set(xPos, yPos, 0);
    const mesh = createLetterMesh(shapes, mat, depth, geometries);
    g.add(mesh);
    root.add(g);
    return g;
  };

  const letterR = makePart('WordLetterR', buildLetterR(), -0.1, 0.88, letterMat, 0.42);
  const letterE = makePart('WordLetterE', buildLetterE(), 1.45, 0.88, letterMat, 0.42);
  const letterX = makePart('WordLetterX', buildLetterX(), 2.9, 0.88, letterMat, 0.42);

  // MEDIA ——— bar sub-group below REX
  const mediaGroup = new THREE.Group();
  mediaGroup.name = 'WordMediaSubhead';
  mediaGroup.position.set(0.0, 0.25, 0.06);
  root.add(mediaGroup);

  const mediaShapes: THREE.Shape[] = [
    // M
    (() => {
      const m = new THREE.Shape();
      m.moveTo(0, 0);
      m.lineTo(0.07, 0);
      m.lineTo(0.07, 0.3);
      m.lineTo(0.17, 0.12);
      m.lineTo(0.27, 0.3);
      m.lineTo(0.27, 0);
      m.lineTo(0.34, 0);
      m.lineTo(0.34, 0.42);
      m.lineTo(0.26, 0.42);
      m.lineTo(0.17, 0.24);
      m.lineTo(0.08, 0.42);
      m.lineTo(0, 0.42);
      m.closePath();
      return m;
    })(),
    // E
    shapeRect(0.55, 0, 0.07, 0.42),
    shapeRect(0.62, 0.35, 0.19, 0.07),
    shapeRect(0.62, 0.18, 0.16, 0.07),
    shapeRect(0.62, 0, 0.19, 0.07),
    // D
    (() => {
      const d = new THREE.Shape();
      d.moveTo(1.02, 0);
      d.lineTo(1.2, 0);
      d.quadraticCurveTo(1.33, 0, 1.33, 0.21);
      d.quadraticCurveTo(1.33, 0.42, 1.2, 0.42);
      d.lineTo(1.02, 0.42);
      d.closePath();
      const dh = new THREE.Path();
      dh.moveTo(1.09, 0.07);
      dh.lineTo(1.18, 0.07);
      dh.quadraticCurveTo(1.26, 0.07, 1.26, 0.21);
      dh.quadraticCurveTo(1.26, 0.35, 1.18, 0.35);
      dh.lineTo(1.09, 0.35);
      dh.closePath();
      d.holes.push(dh);
      return d;
    })(),
    // I
    shapeRect(1.55, 0, 0.07, 0.42),
    // A
    (() => {
      const a = new THREE.Shape();
      a.moveTo(1.82, 0);
      a.lineTo(1.9, 0);
      a.lineTo(1.94, 0.12);
      a.lineTo(2.04, 0.12);
      a.lineTo(2.08, 0);
      a.lineTo(2.16, 0);
      a.lineTo(2.03, 0.42);
      a.lineTo(1.95, 0.42);
      a.closePath();
      const ah = new THREE.Path();
      ah.moveTo(1.96, 0.19);
      ah.lineTo(2.02, 0.19);
      ah.lineTo(1.99, 0.32);
      ah.closePath();
      a.holes.push(ah);
      return a;
    })(),
    // Long signature bar extending right
    shapeRect(2.38, 0.18, 1.7, 0.055),
  ];

  const mediaMesh = createLetterMesh(mediaShapes, mediaMat, 0.22, geometries);
  mediaGroup.add(mediaMesh);

  const centers: Record<'r' | 'e' | 'x' | 'media', THREE.Vector3> = {
    r: new THREE.Vector3(0.45, 1.7, 0),
    e: new THREE.Vector3(1.95, 1.7, 0),
    x: new THREE.Vector3(3.45, 1.7, 0),
    media: new THREE.Vector3(1.8, 0.52, 0.1),
  };

  return {
    root,
    letterR,
    letterE,
    letterX,
    mediaGroup,
    getWorldPositionForPart: (part) => centers[part].clone(),
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      letterMat.dispose();
      mediaMat.dispose();
    },
  };
}

/**
 * InstancedMesh ivory origami crumb burst system (frustumCulled = false)
 * fired on every T-Rex chomp impact.
 */
export function createCrumbBurstSystem(maxParticles = 96): CrumbBurstSystem {
  const geo = new THREE.OctahedronGeometry(0.11, 0);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xf0ede5,
    roughness: 0.48,
    metalness: 0.1,
    flatShading: true,
  });

  const mesh = new THREE.InstancedMesh(geo, mat, maxParticles);
  mesh.frustumCulled = false;
  mesh.castShadow = true;

  interface Particle {
    active: boolean;
    pos: THREE.Vector3;
    vel: THREE.Vector3;
    rot: THREE.Euler;
    rotVel: THREE.Vector3;
    age: number;
    life: number;
  }

  const particles: Particle[] = Array.from({ length: maxParticles }, () => ({
    active: false,
    pos: new THREE.Vector3(0, -10, 0),
    vel: new THREE.Vector3(),
    rot: new THREE.Euler(),
    rotVel: new THREE.Vector3(),
    age: 0,
    life: 1.1,
  }));

  const dummy = new THREE.Object3D();
  let cursor = 0;

  // Hide all initially
  dummy.scale.setScalar(0);
  dummy.updateMatrix();
  for (let i = 0; i < maxParticles; i += 1) {
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;

  const spawnBurst = (origin: THREE.Vector3, count = 22) => {
    for (let i = 0; i < count; i += 1) {
      const p = particles[cursor];
      cursor = (cursor + 1) % maxParticles;
      p.active = true;
      p.age = 0;
      p.life = 0.75 + Math.random() * 0.55;
      p.pos.copy(origin).add(
        new THREE.Vector3(
          (Math.random() - 0.5) * 0.5,
          (Math.random() - 0.5) * 0.6,
          (Math.random() - 0.5) * 0.3
        )
      );
      p.vel.set(
        (Math.random() - 0.35) * 4.5,
        1.8 + Math.random() * 3.4,
        (Math.random() - 0.5) * 4.2
      );
      p.rot.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      p.rotVel.set(
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10
      );
    }
  };

  const update = (delta: number) => {
    const dt = Math.min(delta, 0.05);
    let dirty = false;
    for (let i = 0; i < maxParticles; i += 1) {
      const p = particles[i];
      if (!p.active) continue;
      dirty = true;
      p.age += dt;
      if (p.age >= p.life) {
        p.active = false;
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        continue;
      }
      p.vel.y -= 13.5 * dt;
      p.pos.addScaledVector(p.vel, dt);
      if (p.pos.y < 0.05) {
        p.pos.y = 0.05;
        p.vel.y = Math.abs(p.vel.y) * 0.32;
        p.vel.x *= 0.75;
        p.vel.z *= 0.75;
      }
      p.rot.x += p.rotVel.x * dt;
      p.rot.y += p.rotVel.y * dt;
      p.rot.z += p.rotVel.z * dt;
      const scale = Math.max(0, 1 - p.age / p.life) * 1.15;
      dummy.position.copy(p.pos);
      dummy.rotation.copy(p.rot);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    if (dirty) {
      mesh.instanceMatrix.needsUpdate = true;
    }
  };

  const reset = () => {
    dummy.scale.setScalar(0);
    dummy.updateMatrix();
    for (let i = 0; i < maxParticles; i += 1) {
      particles[i].active = false;
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };

  return {
    mesh,
    spawnBurst,
    update,
    reset,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

/**
 * InstancedMesh + glowing origami cone flame-breath particle system fired
 * from the T-Rex's open jaws after devouring REX MEDIA. Zero per-frame heap allocations.
 */
export function createFlameBreathSystem(maxParticles = 180): FlameBreathSystem {
  const group = new THREE.Group();
  group.name = 'TrexFlameBreath';

  const particleGeo = new THREE.OctahedronGeometry(0.19, 0);
  const particleMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    toneMapped: false,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const mesh = new THREE.InstancedMesh(particleGeo, particleMat, maxParticles);
  mesh.frustumCulled = false;

  const makeFlameCone = (radius: number, length: number, colorHex: number, opacity: number) => {
    const geo = new THREE.ConeGeometry(radius, length, 6);
    geo.translate(0, length * 0.5, 0);
    geo.rotateX(Math.PI * 0.5);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      toneMapped: false,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const m = new THREE.Mesh(geo, mat);
    m.visible = false;
    m.frustumCulled = false;
    group.add(m);
    return { geo, mat, mesh: m };
  };

  // Three nested flame tongues shooting directly out of the open mouth
  const innerCoreCone = makeFlameCone(0.18, 1.5, 0xfff5b0, 0.9);
  const midFlameCone = makeFlameCone(0.32, 2.35, 0xff7b00, 0.65);
  const outerAuraCone = makeFlameCone(0.46, 3.0, 0xe02800, 0.35);

  // White-hot throat flash orb inside the jaw gap
  const throatGeo = new THREE.OctahedronGeometry(0.24, 0);
  const throatMat = new THREE.MeshBasicMaterial({
    color: 0xfff6c2,
    toneMapped: false,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const throatGlowMesh = new THREE.Mesh(throatGeo, throatMat);
  throatGlowMesh.visible = false;
  throatGlowMesh.frustumCulled = false;
  group.add(throatGlowMesh);

  const mouthLight = new THREE.PointLight(0xff6b1a, 0, 14, 1.25);
  group.add(mouthLight);
  group.add(mesh);

  interface FlameParticle {
    active: boolean;
    isEmber: boolean;
    pos: THREE.Vector3;
    vel: THREE.Vector3;
    rot: THREE.Euler;
    rotVel: THREE.Vector3;
    age: number;
    life: number;
    baseScale: number;
  }

  const particles: FlameParticle[] = Array.from({ length: maxParticles }, () => ({
    active: false,
    isEmber: false,
    pos: new THREE.Vector3(0, -10, 0),
    vel: new THREE.Vector3(),
    rot: new THREE.Euler(),
    rotVel: new THREE.Vector3(),
    age: 0,
    life: 0.5,
    baseScale: 1,
  }));

  // Pre-allocated scratch math objects (zero allocations in update)
  const _origin = new THREE.Vector3();
  const _aim = new THREE.Vector3();
  const _dir = new THREE.Vector3();
  const _upRef = new THREE.Vector3(0, 1, 0);
  const _perpU = new THREE.Vector3();
  const _perpV = new THREE.Vector3();
  const _zAxis = new THREE.Vector3(0, 0, 1);
  const _velDir = new THREE.Vector3();
  const _quat = new THREE.Quaternion();
  const _dummy = new THREE.Object3D();
  const _color = new THREE.Color();
  const _cWhiteHot = new THREE.Color(0xfff7bf);
  const _cGold = new THREE.Color(0xffb319);
  const _cOrange = new THREE.Color(0xff5500);
  const _cCrimson = new THREE.Color(0xd91c00);
  const _cEmber = new THREE.Color(0x520d00);

  _dummy.scale.setScalar(0);
  _dummy.updateMatrix();
  for (let i = 0; i < maxParticles; i += 1) {
    mesh.setMatrixAt(i, _dummy.matrix);
    mesh.setColorAt(i, _cOrange);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

  let cursor = 0;
  let emitAcc = 0;
  let flickerClock = 0;

  const spawnOne = (isEmber: boolean, intensity: number, subAge: number) => {
    const p = particles[cursor];
    cursor = (cursor + 1) % maxParticles;
    p.active = true;
    p.isEmber = isEmber;
    p.age = subAge;
    p.life = isEmber ? 0.65 + Math.random() * 0.45 : 0.42 + Math.random() * 0.28;
    p.baseScale = isEmber
      ? 0.3 + Math.random() * 0.24
      : (0.88 + Math.random() * 0.65) * (0.7 + 0.35 * intensity);

    const jitterR = isEmber ? 0.18 : 0.12;
    p.pos
      .copy(_origin)
      .addScaledVector(_perpU, (Math.random() - 0.5) * jitterR)
      .addScaledVector(_perpV, (Math.random() - 0.5) * jitterR);

    const speed = isEmber
      ? 6.0 + Math.random() * 4.4
      : (5.8 + Math.random() * 3.6) * (0.75 + 0.25 * intensity);
    const spread = isEmber ? 0.46 : 0.28;

    p.vel
      .copy(_dir)
      .addScaledVector(_perpU, (Math.random() - 0.5) * spread)
      .addScaledVector(_perpV, (Math.random() - 0.5) * spread)
      .normalize()
      .multiplyScalar(speed);

    // Substep particle forward by subAge so low-FPS frames produce a continuous unbroken stream
    p.pos.addScaledVector(p.vel, subAge);

    p.rot.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    p.rotVel.set(
      (Math.random() - 0.5) * 9,
      (Math.random() - 0.5) * 9,
      (Math.random() - 0.5) * 9
    );
  };

  const update = (
    delta: number,
    flameIntensity: number,
    mouthAnchor: THREE.Object3D,
    mouthAimTarget: THREE.Object3D
  ) => {
    const dt = Math.min(delta, 0.05);
    flickerClock += dt;

    if (flameIntensity > 0.04) {
      mouthAnchor.getWorldPosition(_origin);
      mouthAimTarget.getWorldPosition(_aim);
      _dir.subVectors(_aim, _origin).normalize();

      _perpU.crossVectors(_dir, _upRef);
      if (_perpU.lengthSq() < 0.0001) {
        _perpU.set(1, 0, 0);
      } else {
        _perpU.normalize();
      }
      _perpV.crossVectors(_dir, _perpU).normalize();

      const flickerA = 0.92 + 0.14 * Math.sin(flickerClock * 43);
      const flickerB = 0.92 + 0.16 * Math.cos(flickerClock * 59);
      _quat.setFromUnitVectors(_zAxis, _dir);

      const updateCone = (
        cone: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial },
        wBase: number,
        lBase: number,
        flicker: number,
        maxOpacity: number
      ) => {
        cone.mesh.visible = true;
        cone.mesh.position.copy(_origin);
        cone.mesh.quaternion.copy(_quat);
        const w = wBase * (0.55 + 0.55 * flameIntensity) * flicker;
        const l = lBase * (0.45 + 0.72 * flameIntensity) * flicker;
        cone.mesh.scale.set(w, w, l);
        cone.mat.opacity = Math.min(maxOpacity, maxOpacity * (0.3 + flameIntensity * 0.7));
      };

      updateCone(innerCoreCone, 1, 1, flickerA, 0.92);
      updateCone(midFlameCone, 1, 1, flickerB, 0.68);
      updateCone(outerAuraCone, 1, 1, 0.96 + 0.1 * Math.sin(flickerClock * 31), 0.36);

      throatGlowMesh.visible = true;
      throatGlowMesh.position.copy(_origin).addScaledVector(_dir, 0.08);
      throatGlowMesh.rotation.set(flickerClock * 8, flickerClock * 12, 0);
      throatGlowMesh.scale.setScalar((0.72 + 0.58 * flameIntensity) * flickerA);
      throatMat.opacity = Math.min(0.95, 0.3 + flameIntensity * 0.65);

      mouthLight.position.copy(_origin).addScaledVector(_dir, 0.6);
      mouthLight.intensity = flameIntensity * (7.5 + flickerA * 2.5);

      emitAcc += dt * (45 + 165 * flameIntensity);
      const toSpawn = Math.min(16, Math.floor(emitAcc));
      emitAcc -= toSpawn;
      for (let s = 0; s < toSpawn; s += 1) {
        const subAge = toSpawn > 1 ? (s / toSpawn) * dt : 0;
        spawnOne(Math.random() < 0.24, flameIntensity, subAge);
      }
    } else {
      innerCoreCone.mesh.visible = false;
      midFlameCone.mesh.visible = false;
      outerAuraCone.mesh.visible = false;
      throatGlowMesh.visible = false;
      mouthLight.intensity = Math.max(0, mouthLight.intensity - dt * 28);
      emitAcc = 0;
    }

    let matrixDirty = false;
    let colorDirty = false;

    for (let i = 0; i < maxParticles; i += 1) {
      const p = particles[i];
      if (!p.active) continue;
      matrixDirty = true;
      colorDirty = true;
      p.age += dt;
      if (p.age >= p.life) {
        p.active = false;
        _dummy.scale.setScalar(0);
        _dummy.updateMatrix();
        mesh.setMatrixAt(i, _dummy.matrix);
        continue;
      }

      const lifeT = p.age / p.life;
      const drag = Math.max(0.1, 1 - (p.isEmber ? 1.6 : 1.15) * dt);
      p.vel.multiplyScalar(drag);
      p.vel.y += (p.isEmber ? 7.2 : 4.8) * dt;
      p.pos.addScaledVector(p.vel, dt);

      if (p.isEmber) {
        p.rot.x += p.rotVel.x * dt;
        p.rot.y += p.rotVel.y * dt;
        p.rot.z += p.rotVel.z * dt;
        const s = p.baseScale * (1 - lifeT * 0.72);
        _dummy.position.copy(p.pos);
        _dummy.rotation.copy(p.rot);
        _dummy.scale.setScalar(Math.max(0.001, s));
      } else {
        const envelope =
          lifeT < 0.25 ? 0.65 + (lifeT / 0.25) * 0.75 : 1.4 * (1 - (lifeT - 0.25) / 0.75);
        const w = Math.max(0.001, p.baseScale * envelope);
        _dummy.position.copy(p.pos);
        _velDir.copy(p.vel);
        if (_velDir.lengthSq() > 0.001) {
          _velDir.normalize();
          _dummy.quaternion.setFromUnitVectors(_zAxis, _velDir);
        }
        _dummy.scale.set(w, w, w * 2.15);
      }
      _dummy.updateMatrix();
      mesh.setMatrixAt(i, _dummy.matrix);

      if (lifeT < 0.16) {
        _color.lerpColors(_cWhiteHot, _cGold, lifeT / 0.16);
      } else if (lifeT < 0.46) {
        _color.lerpColors(_cGold, _cOrange, (lifeT - 0.16) / 0.3);
      } else if (lifeT < 0.78) {
        _color.lerpColors(_cOrange, _cCrimson, (lifeT - 0.46) / 0.32);
      } else {
        _color.lerpColors(_cCrimson, _cEmber, (lifeT - 0.78) / 0.22);
      }
      mesh.setColorAt(i, _color);
    }

    if (matrixDirty) {
      mesh.instanceMatrix.needsUpdate = true;
    }
    if (colorDirty && mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  };

  const reset = () => {
    innerCoreCone.mesh.visible = false;
    midFlameCone.mesh.visible = false;
    outerAuraCone.mesh.visible = false;
    throatGlowMesh.visible = false;
    mouthLight.intensity = 0;
    emitAcc = 0;
    _dummy.scale.setScalar(0);
    _dummy.updateMatrix();
    for (let i = 0; i < maxParticles; i += 1) {
      particles[i].active = false;
      mesh.setMatrixAt(i, _dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };

  return {
    group,
    update,
    reset,
    dispose: () => {
      particleGeo.dispose();
      particleMat.dispose();
      innerCoreCone.geo.dispose();
      innerCoreCone.mat.dispose();
      midFlameCone.geo.dispose();
      midFlameCone.mat.dispose();
      outerAuraCone.geo.dispose();
      outerAuraCone.mat.dispose();
      throatGeo.dispose();
      throatMat.dispose();
    },
  };
}
