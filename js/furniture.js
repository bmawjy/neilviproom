import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  createLeatherTextures,
  createRugTextures,
  createWalnutTextures,
  createBlackMarbleTextures,
  createFabricTextures,
  createSmartTVTexture,
  createArtFrameTexture,
} from './textures.js';
import { ROOM_W, ROOM_D } from './room.js';

/**
 * Builds all interior furniture, coffee pour-over equipment, and 65" Smart TV.
 * Wall-mounted items (Smart TV, floating shelves) are parented to their wall groups
 * so Cutaway / Dollhouse auto-hide behaves cleanly without floating objects.
 */
export function buildFurniture(scene, room) {
  const halfW = ROOM_W / 2;
  const halfD = ROOM_D / 2;

  const furnitureGroup = new THREE.Group();
  furnitureGroup.name = 'FurnitureGroup';
  scene.add(furnitureGroup);

  // --- Shared Furniture Materials ---
  const walnutTex = createWalnutTextures({ repeatX: 2, repeatY: 1, dark: false });
  const walnutMat = new THREE.MeshStandardMaterial({
    map: walnutTex.map,
    roughnessMap: walnutTex.roughnessMap,
    bumpMap: walnutTex.bumpMap,
    bumpScale: 0.004,
    roughness: 0.52,
    metalness: 0.04,
  });

  const darkWalnutTex = createWalnutTextures({ repeatX: 2, repeatY: 2, dark: true });
  const darkWalnutMat = new THREE.MeshStandardMaterial({
    map: darkWalnutTex.map,
    roughnessMap: darkWalnutTex.roughnessMap,
    bumpMap: darkWalnutTex.bumpMap,
    bumpScale: 0.004,
    roughness: 0.56,
    metalness: 0.04,
  });

  const leatherTex = createLeatherTextures('#4A3528');
  const leatherMat = new THREE.MeshPhysicalMaterial({
    map: leatherTex.map,
    bumpMap: leatherTex.bumpMap,
    bumpScale: 0.005,
    roughnessMap: leatherTex.roughnessMap,
    roughness: 0.48,
    metalness: 0.02,
    clearcoat: 0.16,
    clearcoatRoughness: 0.45,
  });

  const fabricTex = createFabricTextures('#B5ADA1');
  const chairFabricMat = new THREE.MeshStandardMaterial({
    map: fabricTex.map,
    bumpMap: fabricTex.bumpMap,
    bumpScale: 0.006,
    roughness: 0.88,
    metalness: 0.0,
  });

  const rugTex = createRugTextures();
  const rugMat = new THREE.MeshStandardMaterial({
    map: rugTex.map,
    bumpMap: rugTex.bumpMap,
    bumpScale: 0.012,
    roughness: 0.96,
    metalness: 0.0,
  });

  const blackMarbleTopTex = createBlackMarbleTextures({ repeatX: 1, repeatY: 1, includeGrout: false });
  const coffeeTableMarbleMat = new THREE.MeshPhysicalMaterial({
    map: blackMarbleTopTex.map,
    roughnessMap: blackMarbleTopTex.roughnessMap,
    bumpMap: blackMarbleTopTex.bumpMap,
    bumpScale: 0.002,
    roughness: 0.18,
    metalness: 0.06,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
  });

  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x19191a,
    roughness: 0.4,
    metalness: 0.45,
  });

  const brushedSteelMat = new THREE.MeshStandardMaterial({
    color: 0xc8ccd0,
    roughness: 0.25,
    metalness: 0.88,
  });

  const ceramicWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf0ece6,
    roughness: 0.26,
    metalness: 0.02,
  });

  const ceramicCharcoalMat = new THREE.MeshStandardMaterial({
    color: 0x2c2a29,
    roughness: 0.38,
    metalness: 0.05,
  });

  const clearGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.06,
    metalness: 0.0,
    transmission: 0.86,
    thickness: 0.02,
    ior: 1.48,
    transparent: true,
    opacity: 0.9,
  });

  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xb87346,
    roughness: 0.3,
    metalness: 0.82,
  });

  // =========================================================================
  // 1. FRONT-LEFT LOUNGE ZONE (Rug, Dark Brown Leather L-Sofa, Round Marble Coffee Table)
  // =========================================================================

  // Mottled Taupe & Charcoal Area Rug
  const rug = new THREE.Mesh(new RoundedBoxGeometry(2.15, 0.016, 1.88, 3, 0.006), rugMat);
  rug.position.set(-0.82, 0.008, 0.92);
  rug.receiveShadow = true;
  furnitureGroup.add(rug);

  // Dark Brown Leather L-Shaped Sectional Sofa (#4A3528)
  const sofaGroup = new THREE.Group();
  sofaGroup.name = 'LSofa';

  const legMat = matteBlackMat;
  function addSofaLeg(x, z) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.01, 0.12, 12), legMat);
    leg.position.set(x, 0.06, z);
    leg.castShadow = true;
    sofaGroup.add(leg);
  }

  // Main West Section (along West wall: X from -1.94 to -1.08, Z from +0.18 to +1.90)
  const baseWest = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.16, 1.72, 4, 0.03), leatherMat);
  baseWest.position.set(-1.51, 0.2, 1.04);
  baseWest.castShadow = true;
  baseWest.receiveShadow = true;
  sofaGroup.add(baseWest);

  // Return South Section (along South wall: X from -1.08 to +0.20, Z from +1.04 to +1.90)
  const baseSouth = new THREE.Mesh(new RoundedBoxGeometry(1.28, 0.16, 0.86, 4, 0.03), leatherMat);
  baseSouth.position.set(-0.44, 0.2, 1.47);
  baseSouth.castShadow = true;
  baseSouth.receiveShadow = true;
  sofaGroup.add(baseSouth);

  // Seat Cushions (plush beveled cushions)
  const seatCushions = [
    { w: 0.72, h: 0.15, d: 0.82, x: -1.46, y: 0.355, z: 0.6 },
    { w: 0.72, h: 0.15, d: 0.82, x: -1.46, y: 0.355, z: 1.43 },
    { w: 0.62, h: 0.15, d: 0.72, x: -0.78, y: 0.355, z: 1.42 },
    { w: 0.62, h: 0.15, d: 0.72, x: -0.14, y: 0.355, z: 1.42 },
  ];
  seatCushions.forEach((c) => {
    const m = new THREE.Mesh(new RoundedBoxGeometry(c.w, c.h, c.d, 5, 0.045), leatherMat);
    m.position.set(c.x, c.y, c.z);
    m.castShadow = true;
    m.receiveShadow = true;
    sofaGroup.add(m);
  });

  // Backrest Frames
  const backWest = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.56, 1.72, 4, 0.04), leatherMat);
  backWest.position.set(-1.85, 0.5, 1.04);
  backWest.castShadow = true;
  backWest.receiveShadow = true;
  sofaGroup.add(backWest);

  const backSouth = new THREE.Mesh(new RoundedBoxGeometry(1.94, 0.56, 0.18, 4, 0.04), leatherMat);
  backSouth.position.set(-0.78, 0.5, 1.81);
  backSouth.castShadow = true;
  backSouth.receiveShadow = true;
  sofaGroup.add(backSouth);

  // Armrests (North end of West section, East end of South section)
  const armWest = new THREE.Mesh(new RoundedBoxGeometry(0.84, 0.42, 0.16, 4, 0.04), leatherMat);
  armWest.position.set(-1.51, 0.41, 0.22);
  armWest.castShadow = true;
  armWest.receiveShadow = true;
  sofaGroup.add(armWest);

  const armSouth = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.42, 0.84, 4, 0.04), leatherMat);
  armSouth.position.set(0.16, 0.41, 1.47);
  armSouth.castShadow = true;
  armSouth.receiveShadow = true;
  sofaGroup.add(armSouth);

  // Plush Back Cushions
  const backCushions = [
    { w: 0.19, h: 0.38, d: 0.72, x: -1.69, y: 0.59, z: 0.64, rz: -0.1, rx: 0 },
    { w: 0.19, h: 0.38, d: 0.72, x: -1.69, y: 0.59, z: 1.38, rz: -0.1, rx: 0 },
    { w: 0.62, h: 0.38, d: 0.19, x: -0.82, y: 0.59, z: 1.65, rz: 0, rx: -0.1 },
    { w: 0.62, h: 0.38, d: 0.19, x: -0.18, y: 0.59, z: 1.65, rz: 0, rx: -0.1 },
  ];
  backCushions.forEach((b) => {
    const m = new THREE.Mesh(new RoundedBoxGeometry(b.w, b.h, b.d, 5, 0.06), leatherMat);
    m.position.set(b.x, b.y, b.z);
    m.rotation.set(b.rx, 0, b.rz);
    m.castShadow = true;
    m.receiveShadow = true;
    sofaGroup.add(m);
  });

  // Throw Pillows (Warm Linen & Charcoal Accent)
  const pillowLinenMat = new THREE.MeshStandardMaterial({ color: 0xc9bfb2, roughness: 0.9 });
  const pillowCharcoalMat = new THREE.MeshStandardMaterial({ color: 0x3b3836, roughness: 0.9 });

  function addThrowPillow(x, y, z, ry, rz, mat) {
    const p = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.32, 0.34, 4, 0.045), mat);
    p.position.set(x, y, z);
    p.rotation.set(0.08, ry, rz);
    p.castShadow = true;
    sofaGroup.add(p);
  }
  addThrowPillow(-1.55, 0.57, 0.42, 0.25, -0.22, pillowLinenMat);
  addThrowPillow(-1.46, 0.57, 1.5, 0.78, -0.18, pillowCharcoalMat);
  addThrowPillow(-0.02, 0.57, 1.54, -1.2, 0.2, pillowLinenMat);

  // Sofa Legs
  [
    [-1.88, 0.24],
    [-1.14, 0.24],
    [-1.88, 1.84],
    [-1.14, 1.08],
    [0.14, 1.1],
    [0.14, 1.84],
    [-0.5, 1.84],
  ].forEach(([lx, lz]) => addSofaLeg(lx, lz));

  furnitureGroup.add(sofaGroup);

  // Round Black Veined Marble Coffee Table with Cylindrical Walnut Base
  const coffeeTableGroup = new THREE.Group();
  coffeeTableGroup.position.set(-0.46, 0, 0.6);

  const tableBase = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.22, 0.37, 36), walnutMat);
  tableBase.position.y = 0.185;
  tableBase.castShadow = true;
  tableBase.receiveShadow = true;
  coffeeTableGroup.add(tableBase);

  // Subtle brass accent ring at bottom of walnut cylinder
  const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.223, 0.223, 0.022, 36), matteBlackMat);
  baseRing.position.y = 0.011;
  coffeeTableGroup.add(baseRing);

  // Marble round top
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.385, 0.032, 48), coffeeTableMarbleMat);
  tableTop.position.y = 0.386;
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  coffeeTableGroup.add(tableTop);

  // Coffee Table Props: Walnut Serving Tray + 2 Artisan Ceramic Cups + Coffee Book
  const tray = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.016, 0.18, 3, 0.004), darkWalnutMat);
  tray.position.set(-0.08, 0.41, 0.04);
  tray.rotation.y = 0.28;
  tray.castShadow = true;
  coffeeTableGroup.add(tray);

  function addCoffeeCup(x, z, mat) {
    const cup = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 0.062, 20), mat);
    body.position.y = 0.031;
    body.castShadow = true;
    const coffee = new THREE.Mesh(
      new THREE.CircleGeometry(0.031, 18),
      new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.22 })
    );
    coffee.rotation.x = -Math.PI / 2;
    coffee.position.y = 0.056;
    cup.add(body, coffee);
    cup.position.set(x, 0.418, z);
    coffeeTableGroup.add(cup);
  }
  addCoffeeCup(-0.14, 0.06, ceramicWhiteMat);
  addCoffeeCup(-0.02, 0.02, ceramicCharcoalMat);

  const tableBook = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.022, 0.16),
    new THREE.MeshStandardMaterial({ color: 0xd8cfc2, roughness: 0.78 })
  );
  tableBook.position.set(0.14, 0.413, -0.1);
  tableBook.rotation.y = -0.35;
  tableBook.castShadow = true;
  coffeeTableGroup.add(tableBook);

  furnitureGroup.add(coffeeTableGroup);

  // =========================================================================
  // 2. BACK-LEFT DINING ZONE (1.4m x 0.8m Walnut Table + 4 Beige-Grey Upholstered Chairs)
  // =========================================================================
  const diningGroup = new THREE.Group();
  diningGroup.name = 'DiningZone';
  diningGroup.position.set(-0.96, 0, -1.12);

  // Rectangular Walnut Dining Table (0.8m W x 1.4m L x 0.75m H)
  const dTop = new THREE.Mesh(new RoundedBoxGeometry(0.8, 0.042, 1.4, 4, 0.01), walnutMat);
  dTop.position.y = 0.73;
  dTop.castShadow = true;
  dTop.receiveShadow = true;
  diningGroup.add(dTop);

  // Recessed apron frame
  const dApron = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 1.24), darkWalnutMat);
  dApron.position.y = 0.685;
  diningGroup.add(dApron);

  // 4 Tapered Walnut Legs
  const dLegGeo = new THREE.CylinderGeometry(0.026, 0.017, 0.71, 16);
  [
    [-0.33, -0.61],
    [0.33, -0.61],
    [-0.33, 0.61],
    [0.33, 0.61],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(dLegGeo, darkWalnutMat);
    leg.position.set(lx, 0.355, lz);
    leg.castShadow = true;
    diningGroup.add(leg);
  });

  // Minimalist Stoneware Vase Centerpiece on Dining Table
  const vasePoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.05, 0.0),
    new THREE.Vector2(0.068, 0.07),
    new THREE.Vector2(0.052, 0.16),
    new THREE.Vector2(0.032, 0.21),
    new THREE.Vector2(0.036, 0.23),
  ];
  const vase = new THREE.Mesh(new THREE.LatheGeometry(vasePoints, 24), ceramicCharcoalMat);
  vase.position.set(0, 0.751, 0);
  vase.castShadow = true;
  diningGroup.add(vase);

  // 4 Upholstered Beige-Grey Dining Chairs (2 Left, 2 Right)
  function createDiningChair() {
    const c = new THREE.Group();

    // Seat pad
    const seat = new THREE.Mesh(new RoundedBoxGeometry(0.45, 0.065, 0.44, 4, 0.025), chairFabricMat);
    seat.position.y = 0.455;
    seat.castShadow = true;
    seat.receiveShadow = true;
    c.add(seat);

    // Curved upholstered backrest
    const back = new THREE.Mesh(new RoundedBoxGeometry(0.065, 0.38, 0.44, 4, 0.028), chairFabricMat);
    back.position.set(-0.2, 0.67, 0);
    back.rotation.z = 0.1;
    back.castShadow = true;
    back.receiveShadow = true;
    c.add(back);

    // 4 Sleek Tapered Legs
    const legGeo = new THREE.CylinderGeometry(0.015, 0.01, 0.45, 12);
    [
      [-0.18, -0.17, 0.06],
      [-0.18, 0.17, 0.06],
      [0.18, -0.17, -0.05],
      [0.18, 0.17, -0.05],
    ].forEach(([lx, lz, tilt]) => {
      const leg = new THREE.Mesh(legGeo, darkWalnutMat);
      leg.position.set(lx, 0.22, lz);
      leg.rotation.z = tilt;
      leg.castShadow = true;
      c.add(leg);
    });

    return c;
  }

  // 2 Chairs on Left (facing +X)
  [-0.35, 0.35].forEach((cz) => {
    const chair = createDiningChair();
    chair.position.set(-0.52, 0, cz);
    diningGroup.add(chair);
  });

  // 2 Chairs on Right (facing -X)
  [-0.35, 0.35].forEach((cz) => {
    const chair = createDiningChair();
    chair.position.set(0.52, 0, cz);
    chair.rotation.y = Math.PI;
    diningGroup.add(chair);
  });

  furnitureGroup.add(diningGroup);

  // =========================================================================
  // 3. BACK-RIGHT DISPLAY ZONE (Walnut Credenza + 4 Floating Shelves w/ 2800K LEDs + Pour-Over Gear)
  // =========================================================================

  // Walnut Credenza
  const credenzaGroup = new THREE.Group();
  credenzaGroup.position.set(1.08, 0, -halfD + 0.28);

  const credBody = new THREE.Mesh(new RoundedBoxGeometry(1.52, 0.62, 0.44, 3, 0.012), walnutMat);
  credBody.position.y = 0.47;
  credBody.castShadow = true;
  credBody.receiveShadow = true;
  credenzaGroup.add(credBody);

  // 3 Cabinet Doors with subtle recessed reveal & vertical matte black handles
  for (let i = -1; i <= 1; i++) {
    const door = new THREE.Mesh(new RoundedBoxGeometry(0.48, 0.56, 0.022, 2, 0.004), darkWalnutMat);
    door.position.set(i * 0.495, 0.47, 0.222);
    door.castShadow = true;
    door.receiveShadow = true;
    credenzaGroup.add(door);

    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.14, 0.022), matteBlackMat);
    handle.position.set(i * 0.495 + (i === 1 ? -0.18 : 0.18), 0.52, 0.242);
    credenzaGroup.add(handle);
  }

  // Matte black steel legs for credenza
  const cLegGeo = new THREE.CylinderGeometry(0.014, 0.012, 0.16, 12);
  [
    [-0.68, -0.16],
    [0.68, -0.16],
    [-0.68, 0.16],
    [0.68, 0.16],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(cLegGeo, matteBlackMat);
    leg.position.set(lx, 0.08, lz);
    leg.castShadow = true;
    credenzaGroup.add(leg);
  });

  // Pour-Over Station on Top of Credenza (Digital Scale + Glass Server + Matte Black Grinder)
  const scale = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.022, 0.15, 2, 0.004), matteBlackMat);
  scale.position.set(-0.36, 0.791, 0.02);
  scale.castShadow = true;
  credenzaGroup.add(scale);

  const grinderBase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 0.22, 24), matteBlackMat);
  grinderBase.position.set(0.46, 0.89, -0.04);
  grinderBase.castShadow = true;
  const grinderHopper = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.032, 0.09, 24), clearGlassMat);
  grinderHopper.position.set(0.46, 1.045, -0.04);
  credenzaGroup.add(grinderBase, grinderHopper);

  // Group Credenza + 4 Floating Shelves together as a movable Cabinet/Shelf Unit
  const cabinetShelfGroup = new THREE.Group();
  cabinetShelfGroup.name = 'CabinetShelfUnit';
  cabinetShelfGroup.add(credenzaGroup);
  furnitureGroup.add(cabinetShelfGroup);

  // 4 Floating Walnut Shelves with Under-Shelf 2800K LED Strips
  const shelfGroup = new THREE.Group();
  shelfGroup.name = 'CoffeeShelves';

  const shelfLedMat = new THREE.MeshStandardMaterial({
    color: 0xffe6c4,
    emissive: new THREE.Color(0xffd29d),
    emissiveIntensity: 3.2,
    roughness: 0.2,
  });

  const shelfHeights = [1.24, 1.62, 2.0, 2.38];
  const shelfW = 1.46;
  const shelfD = 0.24;
  const shelfT = 0.036;
  const shelfCenterX = 1.08;
  const shelfZ = -halfD + 0.038 + shelfD / 2;

  shelfHeights.forEach((sy) => {
    const plank = new THREE.Mesh(new RoundedBoxGeometry(shelfW, shelfT, shelfD, 2, 0.005), walnutMat);
    plank.position.set(shelfCenterX, sy, shelfZ);
    plank.castShadow = true;
    plank.receiveShadow = true;
    shelfGroup.add(plank);

    // 2800K LED Strip recessed under each shelf
    const ledBar = new THREE.Mesh(new THREE.BoxGeometry(shelfW - 0.08, 0.008, 0.014), shelfLedMat);
    ledBar.position.set(shelfCenterX, sy - shelfT / 2 - 0.003, shelfZ - 0.04);
    shelfGroup.add(ledBar);
  });

  // --- Helper Constructors for Pour-Over Coffee Equipment ---
  function createV60Set(x, y, z) {
    const g = new THREE.Group();
    // Glass range server
    const serverPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.058, 0),
      new THREE.Vector2(0.062, 0.03),
      new THREE.Vector2(0.044, 0.115),
      new THREE.Vector2(0.048, 0.125),
    ];
    const server = new THREE.Mesh(new THREE.LatheGeometry(serverPts, 24), clearGlassMat);
    server.castShadow = true;
    g.add(server);

    // Ceramic V60 dripper cone
    const dripper = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.018, 0.085, 24, 1, true), ceramicWhiteMat);
    dripper.material.side = THREE.DoubleSide;
    dripper.position.y = 0.165;
    dripper.castShadow = true;
    const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.008, 24), ceramicWhiteMat);
    baseRing.position.y = 0.126;
    g.add(dripper, baseRing);

    g.position.set(x, y, z);
    return g;
  }

  function createGooseneckKettle(x, y, z, ry = 0) {
    const g = new THREE.Group();
    const bodyPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.065, 0),
      new THREE.Vector2(0.062, 0.04),
      new THREE.Vector2(0.048, 0.145),
      new THREE.Vector2(0.05, 0.155),
    ];
    const body = new THREE.Mesh(new THREE.LatheGeometry(bodyPts, 24), matteBlackMat);
    body.castShadow = true;
    g.add(body);

    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.048, 0.012, 20), matteBlackMat);
    lid.position.y = 0.158;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.014, 14, 14), walnutMat);
    knob.position.y = 0.175;
    g.add(lid, knob);

    // Curved gooseneck spout
    const spoutCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.055, 0.025, 0),
      new THREE.Vector3(0.092, 0.055, 0),
      new THREE.Vector3(0.105, 0.135, 0),
      new THREE.Vector3(0.128, 0.155, 0),
    ]);
    const spout = new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 18, 0.007, 10, false), matteBlackMat);
    spout.castShadow = true;
    g.add(spout);

    // Handle
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.048, 0.13, 0),
      new THREE.Vector3(-0.095, 0.11, 0),
      new THREE.Vector3(-0.092, 0.045, 0),
      new THREE.Vector3(-0.058, 0.03, 0),
    ]);
    const handle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 16, 0.009, 10, false), matteBlackMat);
    g.add(handle);

    g.position.set(x, y, z);
    g.rotation.y = ry;
    return g;
  }

  function createFrenchPress(x, y, z) {
    const g = new THREE.Group();
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.17, 24), clearGlassMat);
    glass.position.y = 0.088;
    glass.castShadow = true;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.051, 0.051, 0.018, 24), matteBlackMat);
    base.position.y = 0.009;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 24), brushedSteelMat);
    lid.position.y = 0.18;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.16, 10), brushedSteelMat);
    rod.position.y = 0.14;
    const topKnob = new THREE.Mesh(new THREE.SphereGeometry(0.014, 14, 14), matteBlackMat);
    topKnob.position.y = 0.22;
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.11, 0.045), matteBlackMat);
    handle.position.set(-0.06, 0.095, 0);
    g.add(glass, base, lid, rod, topKnob, handle);
    g.position.set(x, y, z);
    return g;
  }

  function createCanister(x, y, z, h = 0.15, mat = matteBlackMat) {
    const g = new THREE.Group();
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, h, 24), mat);
    cyl.position.y = h / 2;
    cyl.castShadow = true;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.049, 0.049, 0.018, 24), walnutMat);
    lid.position.y = h + 0.009;
    g.add(cyl, lid);
    g.position.set(x, y, z);
    return g;
  }

  function createBookStack(x, y, z, count = 3) {
    const g = new THREE.Group();
    const colors = [0x3b3532, 0xd8cfc4, 0x8b5e3c, 0x262628];
    let curY = 0;
    for (let i = 0; i < count; i++) {
      const h = 0.022 + (i % 2) * 0.006;
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(0.18 - i * 0.012, h, 0.14 - i * 0.008),
        new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.82 })
      );
      b.position.set((i - 1) * 0.004, curY + h / 2, 0);
      b.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.06;
      b.castShadow = true;
      g.add(b);
      curY += h;
    }
    g.position.set(x, y, z);
    return g;
  }

  function createPhotoFrame(x, y, z, variant = 0) {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.24, 0.018), matteBlackMat);
    frame.castShadow = true;
    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(0.158, 0.208),
      new THREE.MeshStandardMaterial({ map: createArtFrameTexture(variant), roughness: 0.65 })
    );
    art.position.z = 0.01;
    g.add(frame, art);
    g.position.set(x, y + 0.12, z - 0.03);
    g.rotation.x = -0.14;
    return g;
  }

  // Populate Shelf 1 (Y = 1.258): V60 Set + Gooseneck Kettle + 2 Canisters
  const s1Y = shelfHeights[0] + shelfT / 2;
  shelfGroup.add(createV60Set(0.56, s1Y, shelfZ));
  shelfGroup.add(createGooseneckKettle(0.92, s1Y, shelfZ, 0.3));
  shelfGroup.add(createCanister(1.34, s1Y, shelfZ, 0.16, matteBlackMat));
  shelfGroup.add(createCanister(1.5, s1Y, shelfZ, 0.125, copperMat));

  // Populate Shelf 2 (Y = 1.638): French Press + Book Stack + Ceramic Mugs + Photo Frame
  const s2Y = shelfHeights[1] + shelfT / 2;
  shelfGroup.add(createFrenchPress(0.6, s2Y, shelfZ));
  shelfGroup.add(createBookStack(1.02, s2Y, shelfZ, 3));
  shelfGroup.add(createPhotoFrame(1.48, s2Y, shelfZ, 0));

  // Populate Shelf 3 (Y = 2.018): Photo Frame + 2 Canisters + V60 + Coffee Books
  const s3Y = shelfHeights[2] + shelfT / 2;
  shelfGroup.add(createPhotoFrame(0.64, s3Y, shelfZ, 1));
  shelfGroup.add(createCanister(1.04, s3Y, shelfZ, 0.15, ceramicCharcoalMat));
  shelfGroup.add(createV60Set(1.38, s3Y, shelfZ));

  // Populate Shelf 4 (Y = 2.398): Book Stack + Gooseneck Kettle + Minimalist Ceramic Vessel
  const s4Y = shelfHeights[3] + shelfT / 2;
  shelfGroup.add(createBookStack(0.66, s4Y, shelfZ, 4));
  shelfGroup.add(createGooseneckKettle(1.16, s4Y, shelfZ, -0.4));
  shelfGroup.add(createCanister(1.52, s4Y, shelfZ, 0.14, ceramicWhiteMat));

  // Also put a V60 server directly on the credenza scale!
  credenzaGroup.add(createV60Set(-0.36, 0.802, 0.02));
  credenzaGroup.add(createGooseneckKettle(-0.08, 0.78, 0.02, 0.5));

  cabinetShelfGroup.add(shelfGroup);

  // =========================================================================
  // 4. EAST WALL: 65" SMART TV (Tilted Slightly Downward Facing Sofa)
  // =========================================================================
  const tvGroup = new THREE.Group();
  tvGroup.name = 'SmartTV65';

  // 65" 16:9 diagonal ≈ 1.44m width x 0.81m height
  const tvW = 1.44;
  const tvH = 0.81;
  const tvDepth = 0.032;

  // Wall Mount Bracket
  const mountPlate = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.34, 0.44), matteBlackMat);
  mountPlate.position.set(0.065, 0, 0);
  const mountArm = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.06, 0.24), matteBlackMat);
  mountArm.position.set(0.03, 0.02, 0);
  tvGroup.add(mountPlate, mountArm);

  // Tilted TV Pivot (tilted ~5° downward toward the sofa)
  const tvTiltGroup = new THREE.Group();
  tvTiltGroup.rotation.z = 0.085; // tilts screen (-X face) slightly downward

  const tvChassis = new THREE.Mesh(new THREE.BoxGeometry(tvDepth, tvH, tvW), matteBlackMat);
  tvChassis.castShadow = true;
  tvChassis.receiveShadow = true;
  tvTiltGroup.add(tvChassis);

  const tvScreenTex = createSmartTVTexture();
  const tvScreenMat = new THREE.MeshPhysicalMaterial({
    map: tvScreenTex,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: tvScreenTex,
    emissiveIntensity: 0.92,
    roughness: 0.12,
    metalness: 0.05,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
  });

  const tvScreenOffMat = new THREE.MeshPhysicalMaterial({
    color: 0x070708,
    roughness: 0.08,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.4,
  });

  // Screen faces -X (into the room toward the L-Sofa)
  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(tvW - 0.026, tvH - 0.026), tvScreenMat);
  tvScreen.rotation.y = -Math.PI / 2;
  tvScreen.position.x = -tvDepth / 2 - 0.001;
  tvTiltGroup.add(tvScreen);

  tvGroup.add(tvTiltGroup);
  // Mounted on East wall (X = +2.0), positioned at Z = -0.18 to sit cleanly beside the front-right door (Z = +0.93..+1.83)
  tvGroup.position.set(halfW - 0.082, 1.56, -0.18);
  room.wallGroups.east.add(tvGroup);

  // =========================================================================
  // 5. Register Movable Furniture Sets (Floor X-Z Dragging + Boundary Clamping)
  // =========================================================================
  const movableGroups = [];

  function registerMovable(group, id, label) {
    group.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(group);
    group.userData.movable = true;
    group.userData.movableId = id;
    group.userData.movableLabel = label;
    group.userData.initialPosition = group.position.clone();
    group.userData.localBounds = {
      minX: box.min.x - group.position.x,
      maxX: box.max.x - group.position.x,
      minZ: box.min.z - group.position.z,
      maxZ: box.max.z - group.position.z,
    };
    movableGroups.push(group);
  }

  registerMovable(sofaGroup, 'l-sofa', 'L-Shaped Leather Sofa');
  registerMovable(coffeeTableGroup, 'coffee-table', 'Round Marble Coffee Table');
  registerMovable(diningGroup, 'dining-table', 'Dining Table & 4 Chairs');
  registerMovable(cabinetShelfGroup, 'coffee-shelf', 'Walnut Cabinet & Shelf Unit');

  function resetFurniturePositions() {
    movableGroups.forEach((group) => {
      group.position.copy(group.userData.initialPosition);
    });
  }

  return {
    furnitureGroup,
    shelfGroup,
    cabinetShelfGroup,
    movableGroups,
    resetFurniturePositions,
    tvScreen,
    materials: {
      shelfLedMat,
      tvScreenMat,
      tvScreenOffMat,
    },
  };
}
