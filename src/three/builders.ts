import * as THREE from 'three';
import { createMeadowNoiseTexture, createThaiSignTexture } from './textures';

export interface SceneBuildContext {
  windowGlowMaterials: THREE.MeshStandardMaterial[];
  lampBulbMaterials: THREE.MeshStandardMaterial[];
  lampLights: THREE.PointLight[];
  animatedObjects: {
    waterMeshes: THREE.Mesh[];
    frogs: THREE.Object3D[];
    fireflies: THREE.Points | null;
    fireflyBaseY: Float32Array | null;
    canopies: THREE.Object3D[];
  };
  clickableGroups: Map<string, THREE.Object3D>;
}

function mat(
  color: number,
  roughness = 0.78,
  metalness = 0.04,
  flatShading = true
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    flatShading,
  });
}

function tagClickable(obj: THREE.Object3D, locationId: string, ctx: SceneBuildContext) {
  obj.userData.locationId = locationId;
  obj.traverse((child) => {
    child.userData.locationId = locationId;
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  ctx.clickableGroups.set(locationId, obj);
}

function enableShadows(obj: THREE.Object3D, cast = true, receive = true) {
  obj.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
}

/**
 * Low-poly cute rounded/faceted tree builder
 */
export function buildLowPolyTree(
  scale = 1,
  foliageColor = 0x3ea849,
  variant: 'round' | 'layered' | 'giant' = 'round'
): THREE.Group {
  const group = new THREE.Group();
  const trunkMat = mat(0x7c4d2b, 0.9);
  const leafMat = mat(foliageColor, 0.72);
  const leafMatLight = mat(
    new THREE.Color(foliageColor).offsetHSL(0.02, 0.05, 0.08).getHex(),
    0.72
  );

  if (variant === 'giant') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.72, 2.8, 7), trunkMat);
    trunk.position.y = 1.4;
    group.add(trunk);

    // Exposed root buttresses
    for (let i = 0; i < 4; i++) {
      const root = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.55, 0.8), trunkMat);
      const a = (i * Math.PI) / 2 + 0.4;
      root.position.set(Math.cos(a) * 0.5, 0.24, Math.sin(a) * 0.5);
      root.rotation.y = -a;
      group.add(root);
    }

    const clusters: Array<[number, number, number, number, boolean]> = [
      [0, 3.7, 0, 2.25, false],
      [-1.35, 3.25, 0.75, 1.45, true],
      [1.35, 3.3, -0.7, 1.48, false],
      [0.4, 3.35, 1.35, 1.4, true],
      [-0.5, 3.4, -1.3, 1.38, false],
      [0.1, 4.95, 0.1, 1.42, true],
    ];
    for (const [x, y, z, r, light] of clusters) {
      const crown = new THREE.Mesh(
        new THREE.DodecahedronGeometry(r, 0),
        light ? leafMatLight : leafMat
      );
      crown.position.set(x, y, z);
      crown.rotation.set(x * 0.3, y * 0.4, z * 0.2);
      group.add(crown);
    }
  } else if (variant === 'layered') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.35, 1.8, 6), trunkMat);
    trunk.position.y = 0.9;
    group.add(trunk);

    const tiers = [
      { y: 2.0, r: 1.35, h: 1.5, m: leafMat },
      { y: 2.95, r: 1.05, h: 1.35, m: leafMatLight },
      { y: 3.75, r: 0.72, h: 1.15, m: leafMat },
    ];
    for (const t of tiers) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 7), t.m);
      cone.position.y = t.y;
      cone.rotation.y = t.y * 0.6;
      group.add(cone);
    }
  } else {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, 1.7, 6), trunkMat);
    trunk.position.y = 0.85;
    group.add(trunk);

    const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.18, 0), leafMat);
    c1.position.set(0, 2.35, 0);
    const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.84, 0), leafMatLight);
    c2.position.set(0.6, 2.05, 0.42);
    const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.76, 0), leafMat);
    c3.position.set(-0.58, 2.1, -0.35);
    group.add(c1, c2, c3);
  }

  group.scale.setScalar(scale);
  enableShadows(group);
  return group;
}

/**
 * Build expansive terrain + central stone path + rolling outer hills + Klhong Sai Kai canal
 */
export function buildWorldTerrain(ctx: SceneBuildContext): THREE.Group {
  const group = new THREE.Group();
  const meadowTex = createMeadowNoiseTexture();

  // Main ground meadow
  const groundMat = new THREE.MeshStandardMaterial({
    map: meadowTex,
    color: 0x84d468,
    roughness: 0.92,
    metalness: 0.0,
  });
  const mainGround = new THREE.Mesh(new THREE.CircleGeometry(135, 48), groundMat);
  mainGround.rotation.x = -Math.PI / 2;
  mainGround.receiveShadow = true;
  group.add(mainGround);

  // Subtle compound grass base slightly elevated for crisp border feel
  const compoundPad = new THREE.Mesh(
    new THREE.BoxGeometry(43.5, 0.08, 34.5),
    mat(0x7ccf62, 0.9)
  );
  compoundPad.position.set(0, 0.02, 0);
  compoundPad.receiveShadow = true;
  group.add(compoundPad);

  // Distant low-poly hills around horizon (so 360 orbit feels like a complete world)
  const hillColors = [0x65b856, 0x56a64d, 0x70c15e];
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2;
    const dist = 62 + (i % 3) * 14;
    const radius = 14 + (i % 4) * 5;
    const height = 6 + (i % 3) * 4.5;
    const hill = new THREE.Mesh(
      new THREE.ConeGeometry(radius, height, 6),
      mat(hillColors[i % hillColors.length], 0.92)
    );
    hill.position.set(Math.cos(angle) * dist, height * 0.42, Math.sin(angle) * dist);
    hill.rotation.y = angle;
    hill.receiveShadow = true;
    group.add(hill);
  }

  // Background horizon trees outside fence
  const bgPositions: Array<[number, number, number]> = [
    [-28, -22, 1.3],
    [-16, -24, 1.1],
    [0, -25, 1.4],
    [16, -24, 1.2],
    [29, -18, 1.35],
    [30, 4, 1.15],
    [28, 22, 1.25],
    [-29, 18, 1.2],
    [-29, -4, 1.3],
  ];
  for (const [x, z, s] of bgPositions) {
    const t = buildLowPolyTree(s, x > 0 ? 0x3b9b47 : 0x45ab52, s > 1.25 ? 'layered' : 'round');
    t.position.set(x, 0, z);
    group.add(t);
  }

  // Central Walkway (from entrance gate Northward)
  const pathMat = mat(0xe8dec3, 0.88);
  const borderMat = mat(0xc7b690, 0.88);
  const centralPath = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 27.6), pathMat);
  centralPath.position.set(0, 0.05, 3.0);
  centralPath.receiveShadow = true;
  group.add(centralPath);

  // Path edge curbs
  for (const side of [-1.7, 1.7]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 27.6), borderMat);
    curb.position.set(side, 0.06, 3.0);
    curb.receiveShadow = true;
    group.add(curb);
  }

  // Front approach road outside gate
  const approachPath = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.07, 6.5), pathMat);
  approachPath.position.set(0, 0.04, 19.8);
  approachPath.receiveShadow = true;
  group.add(approachPath);

  // Stepping stone path on left side linking buildings & inner plots
  const stoneMat = mat(0xd8ceb4, 0.85);
  for (let z = -12.5; z <= 12.5; z += 1.5) {
    const step = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.06, 6), stoneMat);
    step.position.set(-13.3 + Math.sin(z * 0.7) * 0.25, 0.06, z);
    step.receiveShadow = true;
    group.add(step);
  }
  // Cross connectors from central walkway to left & right gardens
  for (let x = -12.5; x <= -2.5; x += 1.45) {
    const step = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.06, 6), stoneMat);
    step.position.set(x, 0.06, 5.2);
    step.receiveShadow = true;
    group.add(step);
  }
  for (let x = 2.6; x <= 9.5; x += 1.4) {
    const step = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.06, 6), stoneMat);
    step.position.set(x, 0.06, 3.2);
    step.receiveShadow = true;
    group.add(step);
  }

  return group;
}

/**
 * Build wooden picket fences along South edge (with gate gap) and East edge
 */
export function buildPerimeterFences(): THREE.Group {
  const group = new THREE.Group();
  const postMat = mat(0x7c4a26, 0.88);
  const railMat = mat(0x9a6235, 0.85);

  const addFenceSegment = (x1: number, z1: number, x2: number, z2: number) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const length = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);

    const seg = new THREE.Group();
    seg.position.set(x1, 0, z1);
    seg.rotation.y = angle;

    const posts = Math.max(2, Math.floor(length / 1.8) + 1);
    for (let i = 0; i < posts; i++) {
      const t = i / (posts - 1);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.05, 0.18), postMat);
      post.position.set(0, 0.52, t * length);
      seg.add(post);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.14, 4), postMat);
      cap.position.set(0, 1.1, t * length);
      cap.rotation.y = Math.PI / 4;
      seg.add(cap);
    }

    for (const ry of [0.38, 0.78]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, length), railMat);
      rail.position.set(0, ry, length / 2);
      seg.add(rail);
    }

    enableShadows(seg);
    group.add(seg);
  };

  // South front fence (split by central entrance gate [-3.1, 3.1])
  addFenceSegment(-20.8, 16.5, -3.1, 16.5);
  addFenceSegment(3.1, 16.5, 20.8, 16.5);

  // East right fence (along far right edge from front to back)
  addFenceSegment(20.8, 16.5, 20.8, -16.2);

  // Light rear & west boundary rail posts so 360° view stays grounded
  addFenceSegment(-20.8, -16.2, 20.8, -16.2);
  addFenceSegment(-20.8, 16.5, -20.8, -16.2);

  return group;
}

/**
 * Entrance Gate Arch ("ประตูทางเข้า") + Lanterns
 */
export function buildEntranceGate(ctx: SceneBuildContext): THREE.Group {
  const group = new THREE.Group();
  group.position.set(0, 0, 16.5);

  const stoneMat = mat(0xe6dcc8, 0.85);
  const darkStoneMat = mat(0xb8a88e, 0.88);
  const woodMat = mat(0x6e3d1e, 0.82);
  const roofMat = mat(0xa93c28, 0.75);

  // Left & Right gate pillars
  for (const side of [-2.85, 2.85]) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.6, 0.95), darkStoneMat);
    base.position.set(side, 0.3, 0);
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.7, 3.1, 0.7), stoneMat);
    col.position.set(side, 1.9, 0);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.25, 0.9), darkStoneMat);
    cap.position.set(side, 3.52, 0);
    group.add(base, col, cap);

    // Pillar lantern glowing at night
    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.25, 6), woodMat);
    lampStem.position.set(side, 3.76, 0);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xfff3c4,
      emissive: 0xffb733,
      emissiveIntensity: 0.0,
      roughness: 0.3,
    });
    ctx.lampBulbMaterials.push(bulbMat);
    const lanternGlass = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.32), bulbMat);
    lanternGlass.position.set(side, 4.04, 0);
    const lanternHat = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.2, 4), woodMat);
    lanternHat.position.set(side, 4.3, 0);
    lanternHat.rotation.y = Math.PI / 4;
    group.add(lampStem, lanternGlass, lanternHat);
  }

  // Overhead Crossbeams
  const beam = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.3, 0.52), woodMat);
  beam.position.set(0, 3.55, 0);
  group.add(beam);

  // Small pitched gable roof over gate header
  const gableLeft = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 1.15), roofMat);
  gableLeft.position.set(-1.6, 4.35, 0);
  gableLeft.rotation.z = 0.24;
  const gableRight = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 1.15), roofMat);
  gableRight.position.set(1.6, 4.35, 0);
  gableRight.rotation.z = -0.24;
  group.add(gableLeft, gableRight);

  // Upper sign board: วิทยาลัยเกษตรและเทคโนโลยีพะเยา
  const topTex = createThaiSignTexture({
    width: 640,
    height: 128,
    bgColor: '#5b3015',
    borderColor: '#f5b041',
    lines: [{ text: 'วิทยาลัยเกษตรและเทคโนโลยีพะเยา', color: '#fff8e7', fontSize: 34 }],
  });
  const topSignMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.65 });
  const topBoard = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.82, 0.16), [
    woodMat,
    woodMat,
    woodMat,
    woodMat,
    topSignMat,
    topSignMat,
  ]);
  topBoard.position.set(0, 3.88, 0.08);
  group.add(topBoard);

  // Lower hanging board: ศูนย์การเรียนรู้เศรษฐกิจพอเพียง (ชีววิถี)
  const subTex = createThaiSignTexture({
    width: 640,
    height: 128,
    bgColor: '#3f2210',
    borderColor: '#d99b43',
    lines: [{ text: 'ศูนย์การเรียนรู้เศรษฐกิจพอเพียง • ชีววิถี', color: '#fde68a', fontSize: 30 }],
  });
  const subSignMat = new THREE.MeshStandardMaterial({ map: subTex, roughness: 0.65 });
  const subBoard = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.68, 0.14), [
    woodMat,
    woodMat,
    woodMat,
    woodMat,
    subSignMat,
    subSignMat,
  ]);
  subBoard.position.set(0, 3.02, 0.08);
  group.add(subBoard);

  tagClickable(group, 'gate', ctx);
  return group;
}

/**
 * South-left main compound name sign ("ชีววิถี / ศูนย์การเรียนรู้เกษตรประณีต")
 */
export function buildChiwawithiSign(ctx: SceneBuildContext): THREE.Group {
  const group = new THREE.Group();
  group.position.set(-7.5, 0, 15.6);

  const postMat = mat(0x5a3217, 0.86);
  for (const px of [-1.45, 1.45]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.35, 6), postMat);
    post.position.set(px, 1.15, 0);
    group.add(post);
  }

  const signTex = createThaiSignTexture({
    width: 560,
    height: 220,
    bgColor: '#4e2a14',
    borderColor: '#f59e0b',
    lines: [
      { text: 'ชีววิถี', color: '#fde047', fontSize: 52 },
      { text: 'ศูนย์การเรียนรู้เกษตรประณีต', color: '#fff7ed', fontSize: 28 },
      { text: 'วิทยาลัยเกษตรและเทคโนโลยีพะเยา', color: '#fed7aa', fontSize: 22 },
    ],
  });
  const faceMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.65 });
  const board = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.35, 0.18), [
    postMat,
    postMat,
    postMat,
    postMat,
    faceMat,
    faceMat,
  ]);
  board.position.set(0, 1.75, 0);
  group.add(board);

  // Cute small flower border under the sign
  const flowerBase = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.24, 0.6), mat(0x6e472b, 0.9));
  flowerBase.position.set(0, 0.12, 0.1);
  group.add(flowerBase);
  const bushColors = [0xf472b6, 0xfbbf24, 0x34d399];
  for (let i = -3; i <= 3; i++) {
    const bush = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.24, 0),
      mat(bushColors[Math.abs(i) % bushColors.length], 0.75)
    );
    bush.position.set(i * 0.44, 0.34, 0.14);
    group.add(bush);
  }

  tagClickable(group, 'sign-chiwawithi', ctx);
  return group;
}

/**
 * Wooden "ยินดีต้อนรับ" Welcome Sign along right side of central path
 */
export function buildWelcomeSign(ctx: SceneBuildContext): THREE.Group {
  const group = new THREE.Group();
  group.position.set(2.5, 0, 13.6);
  group.rotation.y = -0.35;

  const woodMat = mat(0x6b3e1d, 0.85);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.65, 6), woodMat);
  post.position.y = 0.82;
  group.add(post);

  const tex = createThaiSignTexture({
    width: 384,
    height: 160,
    bgColor: '#7c451f',
    borderColor: '#fcd34d',
    lines: [
      { text: 'ยินดีต้อนรับ', color: '#fef08a', fontSize: 48 },
      { text: 'Welcome to ชีววิถี', color: '#ffffff', fontSize: 22 },
    ],
  });
  const faceMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 });
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.75, 0.12), [
    woodMat,
    woodMat,
    woodMat,
    woodMat,
    faceMat,
    faceMat,
  ]);
  board.position.y = 1.55;
  group.add(board);

  tagClickable(group, 'welcome-sign', ctx);
  return group;
}

/**
 * Pink Floral Arch ("ซุ้มพวงชมพู") spanning over the central walkway
 */
export function buildFloralArch(
  locationId: string,
  zPos: number,
  ctx: SceneBuildContext
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(0, 0, zPos);

  const woodMat = mat(0x6d4223, 0.84);
  const vineMat = mat(0x2f8f46, 0.75);
  const pink1 = mat(0xf472b6, 0.7);
  const pink2 = mat(0xec4899, 0.7);
  const pink3 = mat(0xfbcfe8, 0.7);

  // Twin side lattice columns
  for (const sx of [-1.85, 1.85]) {
    for (const sz of [-0.45, 0.45]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.7, 0.16), woodMat);
      col.position.set(sx, 1.35, sz);
      group.add(col);
    }
    // Planter box at base
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.45, 1.3), mat(0x8d5730, 0.88));
    box.position.set(sx, 0.22, 0);
    group.add(box);
  }

  // Curved Arch Rib beams
  const archSegments = 9;
  for (let i = 0; i < archSegments; i++) {
    const t = i / (archSegments - 1);
    const angle = Math.PI * t;
    const x = Math.cos(angle) * 1.85;
    const y = 2.65 + Math.sin(angle) * 1.25;

    for (const sz of [-0.45, 0.45]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 0.16), woodMat);
      rib.position.set(x, y, sz);
      rib.rotation.z = angle - Math.PI / 2;
      group.add(rib);
    }
    // Cross rung
    const rung = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.05), woodMat);
    rung.position.set(x, y, 0);
    group.add(rung);

    // Pink Antigonon clusters & leaves along the arch
    const cluster = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.36 + (i % 2) * 0.1, 0),
      i % 3 === 0 ? pink2 : i % 2 === 0 ? pink1 : pink3
    );
    cluster.position.set(x * 1.02, y + 0.14, (i % 2 === 0 ? 1 : -1) * 0.28);
    const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), vineMat);
    leaf.position.set(x * 0.96, y + 0.05, (i % 2 === 0 ? -1 : 1) * 0.25);
    group.add(cluster, leaf);

    // Warm fairy bulb under arch that glows at night
    if (i % 2 === 1) {
      const bulbMat = new THREE.MeshStandardMaterial({
        color: 0xfff5d6,
        emissive: 0xffc04d,
        emissiveIntensity: 0,
        roughness: 0.35,
      });
      ctx.lampBulbMaterials.push(bulbMat);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), bulbMat);
      bulb.position.set(x, y - 0.12, 0);
      group.add(bulb);
    }
  }

  // Vine blossoms trailing down sides
  for (const sx of [-1.85, 1.85]) {
    for (let h = 0.8; h <= 2.4; h += 0.48) {
      const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), vineMat);
      leaf.position.set(sx + (sx < 0 ? 0.08 : -0.08), h, Math.sin(h * 3) * 0.25);
      const flower = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.22, 0),
        h > 1.5 ? pink1 : pink2
      );
      flower.position.set(sx + (sx < 0 ? 0.14 : -0.14), h + 0.1, -Math.sin(h * 3) * 0.28);
      group.add(leaf, flower);
    }
  }

  tagClickable(group, locationId, ctx);
  return group;
}

/**
 * 6 Terracotta Vegetable Pots ("กระถางผัก 6 กระถาง") along center walkway
 */
export function buildWalkwayVeggiePots(ctx: SceneBuildContext): THREE.Group {
  const group = new THREE.Group();
  const potMat = mat(0xc86432, 0.82);
  const soilMat = mat(0x543622, 0.95);
  const green1 = mat(0x4ade80, 0.75);
  const green2 = mat(0x16a34a, 0.75);

  const potCoords: Array<[number, number]> = [
    [-2.5, 11.8],
    [-2.5, 5.2],
    [-2.5, 1.2],
    [2.5, 11.8],
    [2.5, 5.2],
    [2.5, 1.2],
  ];

  potCoords.forEach(([x, z], idx) => {
    const pot = new THREE.Group();
    pot.position.set(x, 0, z);

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.28, 0.56, 8), potMat);
    body.position.y = 0.28;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.1, 8), potMat);
    rim.position.y = 0.56;
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.05, 8), soilMat);
    soil.position.y = 0.56;
    pot.add(body, rim, soil);

    // Cute leafy vegetable head inside
    for (let l = 0; l < 5; l++) {
      const a = (l / 5) * Math.PI * 2;
      const leaf = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.18, 0),
        (l + idx) % 2 === 0 ? green1 : green2
      );
      leaf.position.set(Math.cos(a) * 0.16, 0.68, Math.sin(a) * 0.16);
      leaf.scale.set(1.1, 0.8, 1.1);
      pot.add(leaf);
    }
    const centerHeart = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), green1);
    centerHeart.position.y = 0.78;
    pot.add(centerHeart);

    group.add(pot);
  });

  tagClickable(group, 'veggie-pots', ctx);
  return group;
}

/**
 * Helper: create warm night-glowing window material
 */
function createWindowMaterial(ctx: SceneBuildContext, dayColor = 0x9bd7f5): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({
    color: dayColor,
    emissive: 0xffb84d,
    emissiveIntensity: 0.0,
    roughness: 0.25,
    metalness: 0.1,
  });
  ctx.windowGlowMaterials.push(m);
  return m;
}

/**
 * Left Column Building 1: ห้องน้ำ (Restroom - NW corner)
 */
export function buildRestroom(ctx: SceneBuildContext): THREE.Group {
  const group = new THREE.Group();
  group.position.set(-17.5, 0, -13.0);

  const wallMat = mat(0xf8fafc, 0.8);
  const blueTileMat = mat(0x38bdf8, 0.72);
  const roofMat = mat(0x0284c7, 0.75);
  const trimMat = mat(0xe2e8f0, 0.8);
  const winMat = createWindowMaterial(ctx, 0xbae6fd);

  // Base platform
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 2.8), trimMat);
  plinth.position.y = 0.11;
  group.add(plinth);

  // Walls
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.1, 2.0, 2.4), wallMat);
  body.position.y = 1.22;
  const tileBand = new THREE.Mesh(new THREE.BoxGeometry(3.14, 0.75, 2.44), blueTileMat);
  tileBand.position.y = 0.6;
  group.add(body, tileBand);

  // Pitched roof
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.16, 1.55), roofMat);
  roofL.position.set(0, 2.55, -0.65);
  roofL.rotation.x = -0.38;
  const roofR = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.16, 1.55), roofMat);
  roofR.position.set(0, 2.55, 0.65);
  roofR.rotation.x = 0.38;
  group.add(roofL, roofR);

  // Two cute doors facing East (+X toward compound)
  for (const dz of [-0.58, 0.58]) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.45, 0.72), mat(0x0ea5e9, 0.65));
    door.position.set(1.56, 0.95, dz);
    const transWin = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.3, 0.65), winMat);
    transWin.position.set(1.56, 1.9, dz);
    group.add(door, transWin);
  }

  tagClickable(group, 'restroom', ctx);
  return group;
}

/**
 * Left Column Building 2: บ้านพัก (Red-roofed cozy cottage)
 */
export function buildCottage(ctx: SceneBuildContext): THREE.Group {
  const group = new THREE.Group();
  group.position.set(-17.5, 0, -8.8);

  const wallMat = mat(0xfef3c7, 0.85);
  const roofMat = mat(0xdc2626, 0.75);
  const woodMat = mat(0x7c4a26, 0.85);
  const winMat = createWindowMaterial(ctx, 0xa5d8ff);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.25, 3.1), mat(0xd6d3d1, 0.88));
  plinth.position.y = 0.12;
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.3, 2.15, 2.7), wallMat);
  body.position.y = 1.32;
  group.add(plinth, body);

  // Steep pitched red roof
  const roofCone = new THREE.Mesh(new THREE.ConeGeometry(2.55, 1.35, 4), roofMat);
  roofCone.position.y = 3.05;
  roofCone.rotation.y = Math.PI / 4;
  roofCone.scale.set(1.08, 1.0, 0.92);
  group.add(roofCone);

  // Chimney
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.9, 0.36), mat(0x9a3412, 0.85));
  chimney.position.set(-0.9, 3.25, -0.5);
  group.add(chimney);

  // Door & glowing windows facing East (+X) and South (+Z)
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.5, 0.72), woodMat);
  door.position.set(1.66, 1.0, 0.55);
  const winFront = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.7, 0.72), winMat);
  winFront.position.set(1.66, 1.38, -0.58);
  const winSide = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.68, 0.1), winMat);
  winSide.position.set(0.2, 1.38, 1.36);
  group.add(door, winFront, winSide);

  // Porch awning
  const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.12, 1.6), roofMat);
  porchRoof.position.set(1.98, 2.05, 0.55);
  porchRoof.rotation.z = -0.25;
  group.add(porchRoof);

  tagClickable(group, 'cottage', ctx);
  return group;
}

/**
 * Left Column Building 3: โรงเพาะเห็ด (Thatched-roof Mushroom House)
 */
export function buildMushroomHouse(ctx: SceneBuildContext): THREE.Group {
  const group = new THREE.Group();
  group.position.set(-17.5, 0, -4.6);

  const thatchMat = mat(0xc79a4b, 0.92);
  const timberMat = mat(0x704222, 0.88);
  const winMat = createWindowMaterial(ctx, 0xfef08a);

  const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.2, 2.8), mat(0xa8a29e, 0.9));
  base.position.y = 0.1;
  const wall = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.45, 2.4), timberMat);
  wall.position.y = 0.92;
  group.add(base, wall);

  // Thatched A-frame pitched roof
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.24, 1.75), thatchMat);
  roofL.position.set(0, 2.1, -0.75);
  roofL.rotation.x = -0.58;
  const roofR = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.24, 1.75), thatchMat);
  roofR.position.set(0, 2.1, 0.75);
  roofR.rotation.x = 0.58;
  group.add(roofL, roofR);

  // Glowing interior door opening & cute giant decorative mushroom props outside
  const doorGlow = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.25, 0.9), winMat);
  doorGlow.position.set(1.5, 0.85, 0);
  group.add(doorGlow);

  // Cute decorative mushrooms beside entrance
  const stemMat = mat(0xfef3c7, 0.8);
  const capMat = mat(0xf43f5e, 0.72);
  for (const [mz, s] of [
    [-0.95, 1.0],
    [0.95, 0.78],
  ] as Array<[number, number]>) {
    const mStem = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * s, 0.11 * s, 0.35 * s, 6), stemMat);
    mStem.position.set(1.85, 0.18 * s, mz);
    const mCap = new THREE.Mesh(new THREE.ConeGeometry(0.28 * s, 0.22 * s, 7), capMat);
    mCap.position.set(1.85, 0.42 * s, mz);
    group.add(mStem, mCap);
  }

  tagClickable(group, 'mushroom-house', ctx);
  return group;
}

/**
 * Left Column Building 4: คอกไก่ (Chicken Coop with cute low-poly chickens)
 */
export function buildChickenCoop(ctx: SceneBuildContext): THREE.Group {
  const group = new THREE.Group();
  group.position.set(-17.5, 0, -0.4);

  const woodMat = mat(0x9a6234, 0.86);
  const roofMat = mat(0x64748b, 0.72);
  const fenceMat = mat(0xb47d4c, 0.85);

  const base = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.12, 2.8), mat(0xb08b5c, 0.92));
  base.position.y = 0.06;
  const coopBox = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.65, 2.4), woodMat);
  coopBox.position.set(-0.75, 0.92, 0);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 2.7), roofMat);
  roof.position.set(-0.65, 1.88, 0);
  roof.rotation.z = -0.18;
  group.add(base, coopBox, roof);

  // Outer wire-mesh yard fence
  for (const fz of [-1.25, 1.25]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.75, 0.08), fenceMat);
    rail.position.set(0.8, 0.45, fz);
    group.add(rail);
  }
  const frontRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.75, 2.55), fenceMat);
  frontRail.position.set(1.58, 0.45, 0);
  group.add(frontRail);

  // 3 cute low-poly chickens in the run
  const whiteMat = mat(0xffffff, 0.75);
  const tanMat = mat(0xf59e0b, 0.75);
  const combMat = mat(0xef4444, 0.7);
  const chickenPos: Array<[number, number, number, boolean]> = [
    [0.55, 0.25, -0.5, true],
    [1.05, 0.25, 0.35, false],
    [0.45, 0.25, 0.75, true],
  ];
  for (const [cx, cy, cz, isWhite] of chickenPos) {
    const chicken = new THREE.Group();
    chicken.position.set(cx, cy, cz);
    chicken.rotation.y = cx * 2;
    const body = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.22, 0),
      isWhite ? whiteMat : tanMat
    );
    const head = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.13, 0),
      isWhite ? whiteMat : tanMat
    );
    head.position.set(0.16, 0.18, 0);
    const comb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.04), combMat);
    comb.position.set(0.16, 0.31, 0);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.1, 4), tanMat);
    beak.position.set(0.29, 0.17, 0);
    beak.rotation.z = -Math.PI / 2;
    chicken.add(body, head, comb, beak);
    group.add(chicken);
  }

  tagClickable(group, 'chicken-coop', ctx);
  return group;
}

/**
 * Left Column Building 5: ธนาคารจุลินทรีย์ (Microorganism Bank with blue drums)
 */
export function buildMicrobeBank(ctx: SceneBuildContext): THREE.Group {
  const group = new THREE.Group();
  group.position.set(-17.5, 0, 3.8);

  const floorMat = mat(0xd6d3d1, 0.88);
  const postMat = mat(0x78350f, 0.85);
  const roofMat = mat(0x1d4ed8, 0.72);
  const drumMat = mat(0x2563eb, 0.55);
  const lidMat = mat(0x0f172a, 0.65);

  const floor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 2.7), floorMat);
  floor.position.y = 0.09;
  group.add(floor);

  for (const [px, pz] of [
    [-1.35, -1.1],
    [1.35, -1.1],
    [-1.35, 1.1],
    [1.35, 1.1],
  ]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.0, 6), postMat);
    post.position.set(px, 1.1, pz);
    group.add(post);
  }

  const roof = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.14, 2.95), roofMat);
  roof.position.y = 2.18;
  roof.rotation.z = -0.14;
  group.add(roof);

  // 4 cobalt-blue microorganism fermentation drums
  for (const [dx, dz] of [
    [-0.65, -0.58],
    [0.55, -0.58],
    [-0.65, 0.58],
    [0.55, 0.58],
  ]) {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.05, 10), drumMat);
    drum.position.set(dx, 0.7, dz);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.09, 10), lidMat);
    lid.position.set(dx, 1.24, dz);
    group.add(drum, lid);
  }

  // Front sign board
  const tex = createThaiSignTexture({
    width: 384,
    height: 112,
    bgColor: '#1e3a8a',
    borderColor: '#93c5fd',
    lines: [{ text: 'ธนาคารจุลินทรีย์', color: '#ffffff', fontSize: 38 }],
  });
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.52, 1.9),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })
  );
  sign.position.set(1.4, 1.92, 0);
  group.add(sign);

  tagClickable(group, 'microbe-bank', ctx);
  return group;
}

/**
 * Left Column Building 6: คอกหมู (Red roof barn + outer pen + cute pink pigs)
 */
export function buildPigPen(ctx: SceneBuildContext): THREE.Group {
  const group = new THREE.Group();
  group.position.set(-17.5, 0, 8.0);

  const floorMat = mat(0xd6d3d1, 0.9);
  const wallMat = mat(0xf8fafc, 0.82);
  const roofMat = mat(0xef4444, 0.74);
  const fenceMat = mat(0x8d5524, 0.86);

  const floor = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.16, 2.8), floorMat);
  floor.position.y = 0.08;
  group.add(floor);

  const shelter = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.5, 2.5), wallMat);
  shelter.position.set(-0.75, 0.9, 0);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.16, 2.8), roofMat);
  roof.position.set(-0.6, 1.85, 0);
  roof.rotation.z = -0.2;
  group.add(shelter, roof);

  // White trim & fence pen
  for (const fz of [-1.25, 1.25]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.65, 0.08), fenceMat);
    rail.position.set(0.85, 0.45, fz);
    group.add(rail);
  }
  const frontGate = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.65, 2.55), fenceMat);
  frontGate.position.set(1.6, 0.45, 0);
  group.add(frontGate);

  // Cute round pink pigs!
  const pigMat = mat(0xf9a8d4, 0.7);
  const snoutMat = mat(0xf472b6, 0.7);
  for (const [px, pz, rot] of [
    [0.65, -0.48, 0.3],
    [0.85, 0.55, -0.5],
  ]) {
    const pig = new THREE.Group();
    pig.position.set(px, 0.36, pz);
    pig.rotation.y = rot;
    const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), pigMat);
    body.scale.set(1.3, 0.95, 0.95);
    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), pigMat);
    head.position.set(0.32, 0.08, 0);
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.08, 6), snoutMat);
    snout.rotation.z = Math.PI / 2;
    snout.position.set(0.51, 0.05, 0);
    pig.add(body, head, snout);
    group.add(pig);
  }

  tagClickable(group, 'pig-pen', ctx);
  return group;
}

/**
 * Left Column Building 7: โรงเพาะชำ (Nursery Shed - SW corner, coral-pink gable)
 */
export function buildNurseryShed(ctx: SceneBuildContext): THREE.Group {
  const group = new THREE.Group();
  group.position.set(-17.5, 0, 12.2);

  const wallMat = mat(0xfff1f2, 0.85);
  const coralRoof = mat(0xf43f5e, 0.74);
  const woodMat = mat(0x8d5524, 0.86);
  const winMat = createWindowMaterial(ctx, 0xfecdd3);

  const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.18, 2.8), mat(0xe7e5e4, 0.88));
  base.position.y = 0.09;
  const walls = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.75, 2.4), wallMat);
  walls.position.y = 1.02;
  group.add(base, walls);

  // Coral-pink gable roof
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.16, 1.55), coralRoof);
  roofL.position.set(0, 2.22, -0.68);
  roofL.rotation.x = -0.4;
  const roofR = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.16, 1.55), coralRoof);
  roofR.position.set(0, 2.22, 0.68);
  roofR.rotation.x = 0.4;
  group.add(roofL, roofR);

  // Glowing side window & open seedling bench outside
  const sideWin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.72, 0.1), winMat);
  sideWin.position.set(0, 1.2, 1.22);
  const eastWin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.85, 1.3), winMat);
  eastWin.position.set(1.52, 1.2, 0);
  group.add(sideWin, eastWin);

  // Exterior wooden seedling table with green sprouts
  const table = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 1.8), woodMat);
  table.position.set(1.92, 0.35, 0);
  group.add(table);
  for (let i = -2; i <= 2; i++) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.15, 6), mat(0xc86432, 0.85));
    pot.position.set(1.92, 0.68, i * 0.35);
    const sprout = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13, 0), mat(0x22c55e, 0.75));
    sprout.position.set(1.92, 0.82, i * 0.35);
    group.add(pot, sprout);
  }

  tagClickable(group, 'nursery', ctx);
  return group;
}

/**
 * Inner-left 1: แปลงตะไคร้ 1 (Fenced lemongrass plot)
 */
export function buildLemongrassPlot(ctx: SceneBuildContext): THREE.Group {
  const group = new THREE.Group();
  group.position.set(-8.8, 0, -11.5);

  const soilMat = mat(0x6d472b, 0.95);
  const fenceMat = mat(0x8c582d, 0.86);
  const grass1 = mat(0x65a30d, 0.76);
  const grass2 = mat(0x84cc16, 0.76);

  const soil = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.18, 4.0), soilMat);
  soil.position.y = 0.09;
  group.add(soil);

  // Wooden perimeter rails
  for (const z of [-2.05, 2.05]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.12, 0.1), fenceMat);
    rail.position.set(0, 0.45, z);
    group.add(rail);
  }
  for (const x of [-2.25, 2.25]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 4.15), fenceMat);
    rail.position.set(x, 0.45, 0);
    group.add(rail);
  }
  for (const [px, pz] of [
    [-2.25, -2.05],
    [0, -2.05],
    [2.25, -2.05],
    [-2.25, 2.05],
    [0, 2.05],
    [2.25, 2.05],
    [-2.25, 0],
    [2.25, 0],
  ]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.65, 0.15), fenceMat);
    post.position.set(px, 0.32, pz);
    group.add(post);
  }

  // Lemongrass tufts in tidy rows
  for (let gx = -1.4; gx <= 1.45; gx += 0.95) {
    for (let gz = -1.2; gz <= 1.25; gz += 0.8) {
      const clump = new THREE.Group();
      clump.position.set(gx, 0.18, gz);
      for (let b = 0; b < 5; b++) {
        const blade = new THREE.Mesh(
          new THREE.ConeGeometry(0.08, 0.72 + (b % 2) * 0.18, 4),
          b % 2 === 0 ? grass1 : grass2
        );
        const a = (b / 5) * Math.PI * 2;
        blade.position.set(Math.cos(a) * 0.09, 0.32, Math.sin(a) * 0.09);
        blade.rotation.z = -Math.cos(a) * 0.28;
        blade.rotation.x = Math.sin(a) * 0.28;
        clump.add(blade);
      }
      group.add(clump);
    }
  }

  tagClickable(group, 'lemongrass-plot-1', ctx);
  return group;
}

/**
 * Inner-left 2: บ่อเลี้ยงกบ 1 (Oval frog pond with lily pads, lotus, cute frogs)
 */
export function buildFrogPond(ctx: SceneBuildContext): THREE.Group {
  const group = new THREE.Group();
  group.position.set(-8.8, 0, -5.0);

  const bankMat = mat(0x52a347, 0.88);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.78, 0.26, 16), bankMat);
  rim.scale.set(1.1, 1, 0.85);
  rim.position.y = 0.12;
  group.add(rim);

  // Shimmering pond water
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.18,
    metalness: 0.25,
    flatShading: true,
  });
  const water = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.15, 0.08, 16), waterMat);
  water.scale.set(1.08, 1, 0.82);
  water.position.y = 0.24;
  ctx.animatedObjects.waterMeshes.push(water);
  group.add(water);

  // Rocks around edge
  const rockMat = mat(0x94a3b8, 0.9);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24 + (i % 2) * 0.08, 0), rockMat);
    rock.position.set(Math.cos(a) * 2.35, 0.28, Math.sin(a) * 1.8);
    group.add(rock);
  }

  // Lily pads + pink lotus + cute frogs
  const padMat = mat(0x16a34a, 0.72);
  const lotusMat = mat(0xf472b6, 0.65);
  const frogMat = mat(0x4ade80, 0.65);
  const padLocations: Array<[number, number, boolean]> = [
    [-0.75, 0.45, true],
    [0.82, -0.35, true],
    [-0.1, -0.75, false],
    [0.35, 0.7, false],
  ];

  padLocations.forEach(([lx, lz, hasFrog], idx) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 10), padMat);
    pad.position.set(lx, 0.3, lz);
    group.add(pad);

    if (idx === 2) {
      const lotus = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.22, 6), lotusMat);
      lotus.position.set(lx, 0.4, lz);
      lotus.rotation.x = Math.PI;
      group.add(lotus);
    }

    if (hasFrog) {
      const frog = new THREE.Group();
      frog.position.set(lx, 0.38, lz);
      const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), frogMat);
      body.scale.set(1.15, 0.85, 1);
      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), mat(0xffffff, 0.4));
      eyeL.position.set(0.08, 0.14, 0.08);
      const eyeR = eyeL.clone();
      eyeR.position.set(0.08, 0.14, -0.08);
      frog.add(body, eyeL, eyeR);
      ctx.animatedObjects.frogs.push(frog);
      group.add(frog);
    }
  });

  tagClickable(group, 'frog-pond-1', ctx);
  return group;
}

/**
 * Reusable raised vegetable plot builder
 */
export function buildVeggieBedGroup(
  width = 3.2,
  depth = 2.4,
  variant: 'mixed' | 'leafy' = 'mixed'
): THREE.Group {
  const group = new THREE.Group();
  const frameMat = mat(0x7c4d2b, 0.88);
  const soilMat = mat(0x5b3a24, 0.95);
  const greenA = mat(0x4ade80, 0.74);
  const greenB = mat(0x16a34a, 0.74);
  const purple = mat(0xa855f7, 0.75);
  const orange = mat(0xf97316, 0.75);

  const frame = new THREE.Mesh(new THREE.BoxGeometry(width, 0.32, depth), frameMat);
  frame.position.y = 0.16;
  const soil = new THREE.Mesh(new THREE.BoxGeometry(width - 0.24, 0.34, depth - 0.24), soilMat);
  soil.position.y = 0.18;
  group.add(frame, soil);

  const cols = Math.max(3, Math.floor(width / 0.75));
  const rows = Math.max(2, Math.floor(depth / 0.75));

  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const cx = -((cols - 1) * 0.65) / 2 + c * 0.65;
      const cz = -((rows - 1) * 0.65) / 2 + r * 0.65;
      const plantMat =
        variant === 'mixed' && r === 0 && c % 2 === 1
          ? purple
          : (c + r) % 2 === 0
            ? greenA
            : greenB;
      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), plantMat);
      head.position.set(cx, 0.45, cz);
      head.scale.set(1.1, 0.85, 1.1);
      group.add(head);

      if (variant === 'mixed' && r === rows - 1 && c === 0) {
        const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), orange);
        fruit.position.set(cx + 0.1, 0.52, cz);
        group.add(fruit);
      }
    }
  }

  enableShadows(group);
  return group;
}

/**
 * Inner-left 3b: แทงค์น้ำ 1 (Blue cylindrical water tank on steel truss stand)
 */
export function buildWaterTank(ctx: SceneBuildContext): THREE.Group {
  const group = new THREE.Group();
  group.position.set(-5.4, 0, 1.5);

  const steelMat = mat(0x64748b, 0.5, 0.45);
  const tankMat = mat(0x0284c7, 0.45, 0.12);
  const lidMat = mat(0x0369a1, 0.48, 0.12);

  // Base pad
  const pad = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.15, 1.9), mat(0xcbd5e1, 0.85));
  pad.position.y = 0.07;
  group.add(pad);

  // 4 steel stand legs + cross braces
  for (const [lx, lz] of [
    [-0.65, -0.65],
    [0.65, -0.65],
    [-0.65, 0.65],
    [0.65, 0.65],
  ]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 0.12), steelMat);
    leg.position.set(lx, 1.18, lz);
    group.add(leg);
  }
  const platform = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.12, 1.65), steelMat);
  platform.position.y = 2.28;
  group.add(platform);

  // Blue water cylinder + conical top
  const cylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.65, 12), tankMat);
  cylinder.position.y = 3.16;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.78, 0.42, 12), lidMat);
  cone.position.y = 4.18;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 8), lidMat);
  cap.position.y = 4.4;
  group.add(cylinder, cone, cap);

  tagClickable(group, 'water-tank-1', ctx);
  return group;
}

/**
 * Inner-left 4: ซุ้มรับรอง 1 (Thai open-air wooden reception sala)
 */
export function buildReceptionSala(ctx: SceneBuildContext): THREE.Group {
  const group = new THREE.Group();
  group.position.set(-8.8, 0, 8.6);

  const deckMat = mat(0xa87644, 0.84);
  const postMat = mat(0x5a3217, 0.85);
  const roofMat = mat(0x7c3e1b, 0.78);
  const roofTrim = mat(0xb45309, 0.75);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.28, 3.6), deckMat);
  deck.position.y = 0.14;
  group.add(deck);

  // 4 corner columns
  for (const [px, pz] of [
    [-1.75, -1.45],
    [1.75, -1.45],
    [-1.75, 1.45],
    [1.75, 1.45],
  ]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 2.25, 6), postMat);
    col.position.set(px, 1.38, pz);
    group.add(col);
  }

  // Interior wooden benches
  for (const bz of [-1.08, 1.08]) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.28, 0.55), deckMat);
    bench.position.set(0, 0.45, bz);
    group.add(bench);
  }

  // Two-tier Thai hipped roof
  const lowerRoof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.1, 4), roofMat);
  lowerRoof.position.y = 2.95;
  lowerRoof.rotation.y = Math.PI / 4;
  lowerRoof.scale.set(1.12, 1, 0.96);
  const upperRoof = new THREE.Mesh(new THREE.ConeGeometry(1.7, 0.85, 4), roofTrim);
  upperRoof.position.y = 3.58;
  upperRoof.rotation.y = Math.PI / 4;
  group.add(lowerRoof, upperRoof);

  // Hanging lantern inside sala
  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xffb84d,
    emissiveIntensity: 0.0,
    roughness: 0.35,
  });
  ctx.lampBulbMaterials.push(lanternMat);
  const lantern = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), lanternMat);
  lantern.position.y = 2.18;
  group.add(lantern);

  tagClickable(group, 'reception-sala', ctx);
  return group;
}

/**
 * Right Zone: Banana Tree ("ต้นกล้วย") with arching paddle leaves & yellow banana bunch
 */
function buildBananaTree(scale = 1): THREE.Group {
  const group = new THREE.Group();
  const stemMat = mat(0x689f38, 0.82);
  const leafMat = mat(0x4caf50, 0.72);
  const bananaMat = mat(0xfacc15, 0.65);
  const blossomMat = mat(0x881337, 0.7);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 2.7, 7), stemMat);
  trunk.position.y = 1.35;
  group.add(trunk);

  // Broad arching paddle leaves
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.position.set(0, 2.6, 0);
    pivot.rotation.y = a;
    pivot.rotation.x = 0.42 + (i % 2) * 0.22;

    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 1.65), leafMat);
    blade.position.set(0, 0, 0.92);
    pivot.add(blade);
    group.add(pivot);
  }

  // Hanging banana hand + maroon blossom
  const bunch = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.45, 6), bananaMat);
  bunch.position.set(0.32, 2.05, 0.12);
  const blossom = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 6), blossomMat);
  blossom.position.set(0.32, 1.65, 0.12);
  blossom.rotation.x = Math.PI;
  group.add(bunch, blossom);

  group.scale.setScalar(scale);
  enableShadows(group);
  return group;
}

/**
 * Right Zone: 3 Banana Trees + 2 Chrysanthemum patches + 2 Vegetable Beds + Lemongrass 5 + Giant Tree
 */
export function buildRightZoneFeatures(ctx: SceneBuildContext): THREE.Group {
  const group = new THREE.Group();

  // 1. Giant Tree (ต้นไม้ใหญ่ 1)
  const giantTree = buildLowPolyTree(1.25, 0x2f9e44, 'giant');
  giantTree.position.set(6.5, 0, -10.5);
  ctx.animatedObjects.canopies.push(giantTree);
  tagClickable(giantTree, 'big-tree-1', ctx);
  group.add(giantTree);

  // 2. Lemongrass 5 clumps (กอตะไคร้ 5 กอ) curving near giant tree base
  const lgGroup = new THREE.Group();
  const lgCoords: Array<[number, number]> = [
    [4.4, -7.2],
    [5.6, -6.5],
    [6.9, -6.3],
    [8.2, -6.6],
    [9.2, -7.4],
  ];
  const moundMat = mat(0x6d472b, 0.92);
  const lgMat1 = mat(0x65a30d, 0.75);
  const lgMat2 = mat(0x84cc16, 0.75);
  for (const [lx, lz] of lgCoords) {
    const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.14, 7), moundMat);
    mound.position.set(lx, 0.07, lz);
    lgGroup.add(mound);
    for (let b = 0; b < 6; b++) {
      const a = (b / 6) * Math.PI * 2;
      const blade = new THREE.Mesh(
        new THREE.ConeGeometry(0.08, 0.78, 4),
        b % 2 === 0 ? lgMat1 : lgMat2
      );
      blade.position.set(lx + Math.cos(a) * 0.12, 0.42, lz + Math.sin(a) * 0.12);
      blade.rotation.z = -Math.cos(a) * 0.3;
      blade.rotation.x = Math.sin(a) * 0.3;
      lgGroup.add(blade);
    }
  }
  tagClickable(lgGroup, 'lemongrass-5', ctx);
  group.add(lgGroup);

  // 3. 3 Trees in NE + Grass tufts (ต้นไม้ 3 ต้น & หญ้า)
  const neTreesGroup = new THREE.Group();
  const nePositions: Array<[number, number, number, 'round' | 'layered']> = [
    [13.6, -12.6, 1.05, 'round'],
    [17.4, -9.8, 1.12, 'layered'],
    [12.5, -7.6, 0.92, 'round'],
  ];
  for (const [tx, tz, s, v] of nePositions) {
    const t = buildLowPolyTree(s, v === 'layered' ? 0x37a146 : 0x4db853, v);
    t.position.set(tx, 0, tz);
    neTreesGroup.add(t);
  }
  // Grass tufts (หญ้า)
  const tuftMat = mat(0x4ade80, 0.78);
  const grassSpots: Array<[number, number]> = [
    [10.8, -11.8],
    [15.6, -12.0],
    [16.8, -6.5],
    [13.8, -5.2],
    [18.2, -3.5],
    [11.2, -4.4],
  ];
  for (const [gx, gz] of grassSpots) {
    for (let b = 0; b < 3; b++) {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.46, 4), tuftMat);
      tuft.position.set(gx + (b - 1) * 0.14, 0.23, gz + (b % 2) * 0.1);
      tuft.rotation.z = (b - 1) * 0.22;
      neTreesGroup.add(tuft);
    }
  }
  tagClickable(neTreesGroup, 'right-trees-3', ctx);
  group.add(neTreesGroup);

  // 4. Two raised vegetable beds (แปลงผัก 2 แปลง)
  const veggiesRight = new THREE.Group();
  const plotA = buildVeggieBedGroup(3.2, 2.4, 'mixed');
  plotA.position.set(7.2, 0, -0.5);
  const plotB = buildVeggieBedGroup(3.2, 2.4, 'leafy');
  plotB.position.set(11.3, 0, -0.5);
  veggiesRight.add(plotA, plotB);
  tagClickable(veggiesRight, 'veggie-plots-2', ctx);
  group.add(veggiesRight);

  // 5. 3 Banana Trees (ต้นกล้วย 3 ต้น)
  const bananaGroup = new THREE.Group();
  for (const [bx, bz, s] of [
    [15.2, 0.3, 1.05],
    [17.3, 1.8, 0.95],
    [15.0, 3.6, 1.0],
  ]) {
    const bt = buildBananaTree(s);
    bt.position.set(bx, 0, bz);
    bananaGroup.add(bt);
  }
  tagClickable(bananaGroup, 'banana-trees-3', ctx);
  group.add(bananaGroup);

  // 6. 2 Chrysanthemum Flower Patches (ดอกเก๊กฮวย 2 ที่)
  const flowerGroup = new THREE.Group();
  const patchBedMat = mat(0x5c3c24, 0.92);
  const foliageMat = mat(0x22c55e, 0.78);
  const petalYellow = mat(0xfacc15, 0.65);
  const petalGold = mat(0xf59e0b, 0.65);

  for (const [fx, fz] of [
    [10.2, 4.3],
    [13.2, 5.1],
  ]) {
    const bed = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.3, 0.18, 8), patchBedMat);
    bed.position.set(fx, 0.09, fz);
    flowerGroup.add(bed);

    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2;
      const dist = k === 0 ? 0 : 0.45 + (k % 2) * 0.35;
      const px = fx + Math.cos(a) * dist;
      const pz = fz + Math.sin(a) * dist;

      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), foliageMat);
      bush.position.set(px, 0.28, pz);
      const bloom = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.16, 0),
        k % 2 === 0 ? petalYellow : petalGold
      );
      bloom.position.set(px, 0.48, pz);
      flowerGroup.add(bush, bloom);
    }
  }
  tagClickable(flowerGroup, 'chrysanthemum-2', ctx);
  group.add(flowerGroup);

  return group;
}

/**
 * Right Zone Lower-to-East: คลองไส้ไก่ (Meandering Swale Canal + wooden footbridge + stakes)
 */
export function buildCanalSwale(ctx: SceneBuildContext): THREE.Group {
  const group = new THREE.Group();

  // S/J-shaped curve points from South-center-right eastward & northward
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(4.5, 0, 12.6),
    new THREE.Vector3(8.5, 0, 11.4),
    new THREE.Vector3(12.8, 0, 10.6),
    new THREE.Vector3(16.2, 0, 8.2),
    new THREE.Vector3(17.8, 0, 4.8),
    new THREE.Vector3(18.3, 0, -2.0),
    new THREE.Vector3(17.8, 0, -6.5),
  ]);

  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    roughness: 0.16,
    metalness: 0.3,
    flatShading: true,
  });
  const bankMat = mat(0x52a347, 0.9);
  const stakeMat = mat(0x6d4223, 0.88);

  const steps = 32;
  const pts = curve.getPoints(steps);

  for (let i = 0; i < pts.length - 1; i++) {
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
    const len = p1.distanceTo(p2) + 0.35;
    const angle = Math.atan2(p2.x - p1.x, p2.z - p1.z);

    // Outer mossy bank pad
    const bank = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.12, len), bankMat);
    bank.position.set(mid.x, 0.06, mid.z);
    bank.rotation.y = angle;
    bank.receiveShadow = true;
    group.add(bank);

    // Water ribbon slightly raised over bank center
    const waterSeg = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.14, len), waterMat);
    waterSeg.position.set(mid.x, 0.09, mid.z);
    waterSeg.rotation.y = angle;
    waterSeg.receiveShadow = true;
    ctx.animatedObjects.waterMeshes.push(waterSeg);
    group.add(waterSeg);

    // Wooden erosion stakes along canal banks
    if (i % 2 === 0) {
      for (const side of [-0.92, 0.92]) {
        const nx = Math.cos(angle) * side;
        const nz = -Math.sin(angle) * side;
        const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.42, 5), stakeMat);
        stake.position.set(mid.x + nx, 0.2, mid.z + nz);
        stake.castShadow = true;
        group.add(stake);
      }
    }
  }

  // Cute small wooden footbridge arching over the canal bend
  const bridge = new THREE.Group();
  bridge.position.set(10.6, 0, 11.0);
  bridge.rotation.y = -0.22;
  const plankMat = mat(0x8d5524, 0.82);
  for (let p = -3; p <= 3; p++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 0.28), plankMat);
    plank.position.set(0, 0.35 + (1 - Math.abs(p) / 4) * 0.18, p * 0.32);
    plank.castShadow = true;
    bridge.add(plank);
  }
  for (const sx of [-0.66, 0.66]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.5, 2.2), stakeMat);
    rail.position.set(sx, 0.65, 0);
    bridge.add(rail);
  }
  group.add(bridge);

  tagClickable(group, 'canal', ctx);
  return group;
}

/**
 * Pathway & Zone Street Lamps ("ไฟถนน") that illuminate softly at night
 */
export function buildStreetLamps(ctx: SceneBuildContext): THREE.Group {
  const group = new THREE.Group();
  const poleMat = mat(0x334155, 0.55, 0.35);

  const lampSpots: Array<[number, number]> = [
    [-2.0, 13.8],
    [2.0, 4.2],
    [-2.0, -6.5],
    [-13.5, 10.5],
    [-13.5, 2.0],
    [-13.5, -7.2],
    [-5.8, 6.2],
    [5.8, 6.8],
    [12.8, 7.8],
    [4.2, -3.5],
  ];

  for (const [lx, lz] of lampSpots) {
    const lamp = new THREE.Group();
    lamp.position.set(lx, 0, lz);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.25, 6), poleMat);
    base.position.y = 0.12;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.6, 6), poleMat);
    pole.position.y = 1.45;
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.18, 6), poleMat);
    hat.position.y = 2.95;

    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xffc14d,
      emissiveIntensity: 0.0,
      roughness: 0.25,
    });
    ctx.lampBulbMaterials.push(bulbMat);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), bulbMat);
    bulb.position.y = 2.78;

    lamp.add(base, pole, bulb, hat);
    enableShadows(lamp);
    group.add(lamp);
  }

  // Strategic warm PointLights (non-shadow-casting so GPU stays super fast)
  const lightZones: Array<[number, number, number]> = [
    [0, 3.6, 12.5], // Gate & front walkway
    [0, 3.6, 1.5], // Center arches
    [-14.5, 3.6, 6.0], // Left buildings south
    [-14.5, 3.6, -7.0], // Left buildings north
    [-7.5, 3.4, 7.5], // Reception & frog pond
    [10.5, 3.6, 5.5], // Right gardens & canal
  ];

  for (const [px, py, pz] of lightZones) {
    const pl = new THREE.PointLight(0xffb85c, 0, 16, 1.6);
    pl.position.set(px, py, pz);
    ctx.lampLights.push(pl);
    group.add(pl);
  }

  return group;
}

/**
 * Extra Standalone Trees (South-left 2 trees, North-center tree, Left inner accents)
 */
export function buildStandaloneTrees(ctx: SceneBuildContext): THREE.Group {
  const group = new THREE.Group();

  // South-left 2 trees framing sign & entrance
  const southTreesGroup = new THREE.Group();
  const t1 = buildLowPolyTree(1.08, 0x3ea849, 'round');
  t1.position.set(-11.0, 0, 15.2);
  const t2 = buildLowPolyTree(0.92, 0x4ec158, 'layered');
  t2.position.set(-4.9, 0, 14.5);
  southTreesGroup.add(t1, t2);
  tagClickable(southTreesGroup, 'south-trees', ctx);
  group.add(southTreesGroup);

  // North-center tree beyond walkway
  const northTree = buildLowPolyTree(1.15, 0x34a853, 'round');
  northTree.position.set(-2.2, 0, -13.2);
  group.add(northTree);

  return group;
}

/**
 * Ambient sparkling fireflies (night) / pollen motes (day)
 */
export function buildFireflies(ctx: SceneBuildContext): THREE.Points {
  const count = 48;
  const positions = new Float32Array(count * 3);
  const baseY = new Float32Array(count);

  let seed = 99;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (rand() - 0.5) * 38;
    const y = 0.8 + rand() * 3.5;
    positions[i * 3 + 1] = y;
    baseY[i] = y;
    positions[i * 3 + 2] = (rand() - 0.5) * 30;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xfef08a,
    size: 0.24,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });

  const pts = new THREE.Points(geo, pMat);
  ctx.animatedObjects.fireflies = pts;
  ctx.animatedObjects.fireflyBaseY = baseY;
  return pts;
}
