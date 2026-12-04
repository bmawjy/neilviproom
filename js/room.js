import * as THREE from 'three';
import {
  createWallTextures,
  createBlackMarbleTextures,
  createWalnutTextures,
  createFlutedGlassTextures,
  createMeasurementLabelTexture,
} from './textures.js';

export const ROOM_W = 4.0;
export const ROOM_D = 4.0;
export const ROOM_H = 3.2;

/**
 * Builds the 4.0m x 4.0m x 3.2m VIP Coffee Shop Room architecture,
 * ceiling cove + fixtures, west window/exhaust/AC, east fluted glass door,
 * north walnut wood slat panel, and toggleable 3D dimension guides.
 */
export function buildRoom(scene) {
  const halfW = ROOM_W / 2;
  const halfD = ROOM_D / 2;
  const wallT = 0.12;

  const root = new THREE.Group();
  root.name = 'RoomArchitecture';
  scene.add(root);

  // --- Shared Architectural Materials ---
  const wallTex = createWallTextures('#6E6863', 2, 1.6);
  const wallMat = new THREE.MeshStandardMaterial({
    map: wallTex.map,
    bumpMap: wallTex.bumpMap,
    bumpScale: 0.004,
    roughness: 0.9,
    metalness: 0.02,
  });

  const exteriorMat = new THREE.MeshStandardMaterial({
    color: 0x262423,
    roughness: 0.92,
    metalness: 0.04,
  });

  const ceilingTex = createWallTextures('#78726D', 2, 2);
  const ceilingMat = new THREE.MeshStandardMaterial({
    map: ceilingTex.map,
    bumpMap: ceilingTex.bumpMap,
    bumpScale: 0.003,
    roughness: 0.88,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const marbleTex = createBlackMarbleTextures({ repeatX: 2, repeatY: 2, includeGrout: true });
  const floorMat = new THREE.MeshPhysicalMaterial({
    map: marbleTex.map,
    roughnessMap: marbleTex.roughnessMap,
    bumpMap: marbleTex.bumpMap,
    bumpScale: 0.003,
    roughness: 0.24,
    metalness: 0.08,
    clearcoat: 0.65,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.35,
  });

  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x1a1a1a,
    roughness: 0.42,
    metalness: 0.35,
  });

  const doorFrameMat = new THREE.MeshStandardMaterial({
    color: 0x222222,
    roughness: 0.38,
    metalness: 0.4,
  });

  const baseboardMat = new THREE.MeshStandardMaterial({
    color: 0x222120,
    roughness: 0.5,
    metalness: 0.15,
  });

  // --- 1. Floor (Black Veined Marble Ceramic) ---
  const floorGeo = new THREE.BoxGeometry(ROOM_W + wallT * 2, 0.1, ROOM_D + wallT * 2);
  const floorMesh = new THREE.Mesh(floorGeo, [
    exteriorMat,
    exteriorMat,
    floorMat,
    exteriorMat,
    exteriorMat,
    exteriorMat,
  ]);
  floorMesh.position.set(0, -0.05, 0);
  floorMesh.receiveShadow = true;
  root.add(floorMesh);

  // Helper to create wall box with interior matte grey & exterior dark cut face
  function makeWallPanel(w, h, d, interiorFaceIdx) {
    const mats = Array.from({ length: 6 }, (_, i) => (i === interiorFaceIdx ? wallMat : exteriorMat));
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  // --- 2. Four Modular Wall Groups (for Cutaway / Dollhouse auto-hide) ---
  const wallGroups = {
    north: new THREE.Group(),
    south: new THREE.Group(),
    west: new THREE.Group(),
    east: new THREE.Group(),
  };
  wallGroups.north.name = 'WallNorth';
  wallGroups.south.name = 'WallSouth';
  wallGroups.west.name = 'WallWest';
  wallGroups.east.name = 'WallEast';

  // Store metadata for automatic camera-facing cutaway
  wallGroups.north.userData = {
    outwardNormal: new THREE.Vector3(0, 0, -1),
    center: new THREE.Vector3(0, ROOM_H / 2, -halfD),
  };
  wallGroups.south.userData = {
    outwardNormal: new THREE.Vector3(0, 0, 1),
    center: new THREE.Vector3(0, ROOM_H / 2, halfD),
  };
  wallGroups.west.userData = {
    outwardNormal: new THREE.Vector3(-1, 0, 0),
    center: new THREE.Vector3(-halfW, ROOM_H / 2, 0),
  };
  wallGroups.east.userData = {
    outwardNormal: new THREE.Vector3(1, 0, 0),
    center: new THREE.Vector3(halfW, ROOM_H / 2, 0),
  };

  Object.values(wallGroups).forEach((g) => root.add(g));

  // NORTH WALL (Z = -2.0, interior face is +Z = index 4)
  const northPanel = makeWallPanel(ROOM_W + wallT * 2, ROOM_H, wallT, 4);
  northPanel.position.set(0, ROOM_H / 2, -halfD - wallT / 2);
  wallGroups.north.add(northPanel);

  const northBaseboard = new THREE.Mesh(new THREE.BoxGeometry(ROOM_W, 0.075, 0.014), baseboardMat);
  northBaseboard.position.set(0, 0.0375, -halfD + 0.007);
  wallGroups.north.add(northBaseboard);

  // Vertical HPL Walnut Wood Slat Panel in Back-Right Corner (North wall, X: +0.22 to +1.98)
  const slatGroup = new THREE.Group();
  const slatBacking = new THREE.Mesh(
    new THREE.BoxGeometry(1.76, 2.94, 0.014),
    new THREE.MeshStandardMaterial({ color: 0x171514, roughness: 0.9, metalness: 0.05 })
  );
  slatBacking.position.set(1.1, 1.47, -halfD + 0.007);
  slatBacking.receiveShadow = true;
  slatGroup.add(slatBacking);

  const walnutTex = createWalnutTextures({ repeatX: 1, repeatY: 3, dark: false });
  const slatMat = new THREE.MeshStandardMaterial({
    map: walnutTex.map,
    roughnessMap: walnutTex.roughnessMap,
    bumpMap: walnutTex.bumpMap,
    bumpScale: 0.004,
    roughness: 0.55,
    metalness: 0.04,
  });

  const slatGeo = new THREE.BoxGeometry(0.032, 2.94, 0.024);
  const slatCount = 34;
  const slatInstanced = new THREE.InstancedMesh(slatGeo, slatMat, slatCount);
  slatInstanced.castShadow = true;
  slatInstanced.receiveShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < slatCount; i++) {
    const x = 0.25 + i * 0.0515;
    dummy.position.set(x, 1.47, -halfD + 0.024);
    dummy.updateMatrix();
    slatInstanced.setMatrixAt(i, dummy.matrix);
  }
  slatGroup.add(slatInstanced);
  wallGroups.north.add(slatGroup);

  // SOUTH WALL (Z = +2.0, interior face is -Z = index 5)
  const southPanel = makeWallPanel(ROOM_W + wallT * 2, ROOM_H, wallT, 5);
  southPanel.position.set(0, ROOM_H / 2, halfD + wallT / 2);
  wallGroups.south.add(southPanel);

  const southBaseboard = new THREE.Mesh(new THREE.BoxGeometry(ROOM_W, 0.075, 0.014), baseboardMat);
  southBaseboard.position.set(0, 0.0375, halfD - 0.007);
  wallGroups.south.add(southBaseboard);

  // WEST WALL (X = -2.0, interior face is +X = index 0)
  const westPanel = makeWallPanel(wallT, ROOM_H, ROOM_D, 0);
  westPanel.position.set(-halfW - wallT / 2, ROOM_H / 2, 0);
  wallGroups.west.add(westPanel);

  const westBaseboard = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.075, ROOM_D), baseboardMat);
  westBaseboard.position.set(-halfW + 0.007, 0.0375, 0);
  wallGroups.west.add(westBaseboard);

  // --- West Wall Fixtures: Large Black-Framed Frosted Daylight Window ---
  const winW = 2.04; // along Z: from -0.72 to +1.32
  const winH = 1.62; // along Y: from 0.84 to 2.46
  const winCenterZ = 0.3;
  const winCenterY = 1.65;
  const frameDepth = 0.075;
  const frameThick = 0.048;

  const windowGroup = new THREE.Group();
  windowGroup.position.set(-halfW + frameDepth / 2, winCenterY, winCenterZ);

  // Outer black aluminum frame
  const topFrame = new THREE.Mesh(new THREE.BoxGeometry(frameDepth, frameThick, winW), matteBlackMat);
  topFrame.position.y = winH / 2 - frameThick / 2;
  const botFrame = topFrame.clone();
  botFrame.position.y = -winH / 2 + frameThick / 2;

  const leftFrame = new THREE.Mesh(new THREE.BoxGeometry(frameDepth, winH, frameThick), matteBlackMat);
  leftFrame.position.z = -winW / 2 + frameThick / 2;
  const rightFrame = leftFrame.clone();
  rightFrame.position.z = winW / 2 - frameThick / 2;

  // Two vertical mullions dividing into 3 tall frosted panes
  const mullion1 = new THREE.Mesh(new THREE.BoxGeometry(frameDepth * 0.85, winH - frameThick * 2, 0.032), matteBlackMat);
  mullion1.position.z = -winW / 6;
  const mullion2 = mullion1.clone();
  mullion2.position.z = winW / 6;

  // Frosted daylight glass surface
  const frostedGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xeef5fc,
    emissive: new THREE.Color(0xdfeeff),
    emissiveIntensity: 1.15,
    roughness: 0.42,
    metalness: 0.0,
    clearcoat: 0.3,
    clearcoatRoughness: 0.35,
  });
  const frostedGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.012, winH - frameThick * 2, winW - frameThick * 2),
    frostedGlassMat
  );
  frostedGlass.position.x = -0.01;

  windowGroup.add(topFrame, botFrame, leftFrame, rightFrame, mullion1, mullion2, frostedGlass);
  windowGroup.children.forEach((c) => {
    c.castShadow = true;
    c.receiveShadow = true;
  });
  wallGroups.west.add(windowGroup);

  // --- West Wall Fixtures: 2 Matte Black Square Exhaust Fans Side-by-Side Above Window ---
  function createExhaustFan() {
    const g = new THREE.Group();
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.34, 0.34), matteBlackMat);
    housing.castShadow = true;
    housing.receiveShadow = true;
    g.add(housing);

    const innerBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.27, 0.27),
      new THREE.MeshStandardMaterial({ color: 0x0b0b0b, roughness: 0.8 })
    );
    innerBack.position.x = 0.024;
    g.add(innerBack);

    // 7 Horizontal Matte Black Louver Blades
    const bladeGeo = new THREE.BoxGeometry(0.022, 0.012, 0.275);
    for (let i = 0; i < 7; i++) {
      const blade = new THREE.Mesh(bladeGeo, matteBlackMat);
      blade.position.set(0.03, -0.115 + i * 0.038, 0);
      blade.rotation.z = -0.28;
      g.add(blade);
    }
    return g;
  }

  const exhaust1 = createExhaustFan();
  exhaust1.position.set(-halfW + 0.032, 2.71, 0.06);
  const exhaust2 = createExhaustFan();
  exhaust2.position.set(-halfW + 0.032, 2.71, 0.52);
  wallGroups.west.add(exhaust1, exhaust2);

  // --- West Wall Fixtures: 1 White Split A/C Unit to the Right of Window (North-West) ---
  const acGroup = new THREE.Group();
  const acWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf2f2f0,
    roughness: 0.32,
    metalness: 0.06,
  });
  const acBody = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.27, 0.86), acWhiteMat);
  acBody.castShadow = true;
  acBody.receiveShadow = true;
  acGroup.add(acBody);

  // Subtle curved front fascia
  const acFront = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.23, 0.84), acWhiteMat);
  acFront.position.set(0.105, 0.01, 0);
  acGroup.add(acFront);

  // Dark air outlet vent + movable vane
  const acVent = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.045, 0.76),
    new THREE.MeshStandardMaterial({ color: 0x222325, roughness: 0.65 })
  );
  acVent.position.set(0.095, -0.095, 0);
  acGroup.add(acVent);

  const acVane = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.01, 0.75), acWhiteMat);
  acVane.position.set(0.115, -0.105, 0);
  acVane.rotation.z = -0.35;
  acGroup.add(acVane);

  // Small green/amber LED status pill
  const acLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.008, 0.012, 0.035),
    new THREE.MeshStandardMaterial({
      color: 0xa6f7c1,
      emissive: 0x55e088,
      emissiveIntensity: 1.5,
    })
  );
  acLed.position.set(0.116, -0.04, -0.28);
  acGroup.add(acLed);

  acGroup.position.set(-halfW + 0.105, 2.66, -1.34);
  wallGroups.west.add(acGroup);

  // EAST WALL (X = +2.0, interior face is -X = index 1)
  const eastPanel = makeWallPanel(wallT, ROOM_H, ROOM_D, 1);
  eastPanel.position.set(halfW + wallT / 2, ROOM_H / 2, 0);
  wallGroups.east.add(eastPanel);

  const eastBaseboard = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.075, ROOM_D), baseboardMat);
  eastBaseboard.position.set(halfW - 0.007, 0.0375, 0);
  wallGroups.east.add(eastBaseboard);

  // --- East Wall Fixture: Tall Black-Framed Vertical Fluted/Reeded Glass Door (Front-Right) ---
  const doorW = 0.9;
  const doorH = 2.38;
  const doorZ = 1.38;
  const doorGroup = new THREE.Group();
  doorGroup.position.set(halfW - 0.038, doorH / 2, doorZ);

  // Outer perimeter frame (#222222)
  const dFrameThick = 0.052;
  const dFrameDepth = 0.076;
  const dTop = new THREE.Mesh(new THREE.BoxGeometry(dFrameDepth, dFrameThick, doorW), doorFrameMat);
  dTop.position.y = doorH / 2 - dFrameThick / 2;
  const dBot = new THREE.Mesh(new THREE.BoxGeometry(dFrameDepth, 0.09, doorW), doorFrameMat);
  dBot.position.y = -doorH / 2 + 0.045;
  const dLeft = new THREE.Mesh(new THREE.BoxGeometry(dFrameDepth, doorH, dFrameThick), doorFrameMat);
  dLeft.position.z = -doorW / 2 + dFrameThick / 2;
  const dRight = dLeft.clone();
  dRight.position.z = doorW / 2 - dFrameThick / 2;

  // Slim horizontal divider bar for architectural proportion
  const dMidBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.024, doorW - dFrameThick * 2), doorFrameMat);
  dMidBar.position.y = -0.35;

  // Fluted / reeded vertical glass
  const flutedTex = createFlutedGlassTextures();
  const flutedGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xd6dfe6,
    emissive: new THREE.Color(0x2d3238),
    emissiveIntensity: 0.35,
    roughness: 0.25,
    roughnessMap: flutedTex.roughnessMap,
    bumpMap: flutedTex.bumpMap,
    bumpScale: 0.028,
    metalness: 0.08,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
    transparent: true,
    opacity: 0.78,
  });
  const doorGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.016, doorH - 0.14, doorW - dFrameThick * 2),
    flutedGlassMat
  );

  // Tall matte black vertical pull handle
  const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.62, 16), matteBlackMat);
  handleBar.position.set(-0.068, -0.1, -doorW / 2 + 0.11);
  const handlePostTop = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.055, 12), matteBlackMat);
  handlePostTop.rotation.z = Math.PI / 2;
  handlePostTop.position.set(-0.042, 0.16, -doorW / 2 + 0.11);
  const handlePostBot = handlePostTop.clone();
  handlePostBot.position.y = -0.36;

  doorGroup.add(dTop, dBot, dLeft, dRight, dMidBar, doorGlass, handleBar, handlePostTop, handlePostBot);
  doorGroup.children.forEach((m) => {
    m.castShadow = true;
    m.receiveShadow = true;
  });
  wallGroups.east.add(doorGroup);

  // --- 3. Drop Ceiling Recessed (#78726D) + Hidden Cove LED 2800K + Downlights + Track Rail ---
  const ceilingGroup = new THREE.Group();
  ceilingGroup.name = 'CeilingGroup';
  root.add(ceilingGroup);

  // Upper recessed ceiling slab (Y = 3.16 to 3.24)
  const upperCeiling = new THREE.Mesh(new THREE.BoxGeometry(ROOM_W + wallT * 2, 0.08, ROOM_D + wallT * 2), [
    exteriorMat,
    exteriorMat,
    exteriorMat,
    ceilingMat,
    exteriorMat,
    exteriorMat,
  ]);
  upperCeiling.position.set(0, ROOM_H, 0);
  upperCeiling.receiveShadow = true;
  ceilingGroup.add(upperCeiling);

  // Perimeter drop soffit (width 0.52m, bottom at Y = 2.94, height 0.22m)
  const soffitW = 0.52;
  const soffitH = 0.22;
  const soffitY = ROOM_H - 0.04 - soffitH / 2; // center Y = 3.05, bottom = 2.94

  const soffitNorth = new THREE.Mesh(new THREE.BoxGeometry(ROOM_W, soffitH, soffitW), ceilingMat);
  soffitNorth.position.set(0, soffitY, -halfD + soffitW / 2);
  const soffitSouth = soffitNorth.clone();
  soffitSouth.position.set(0, soffitY, halfD - soffitW / 2);

  const innerLen = ROOM_D - soffitW * 2;
  const soffitWest = new THREE.Mesh(new THREE.BoxGeometry(soffitW, soffitH, innerLen), ceilingMat);
  soffitWest.position.set(-halfW + soffitW / 2, soffitY, 0);
  const soffitEast = soffitWest.clone();
  soffitEast.position.set(halfW - soffitW / 2, soffitY, 0);

  [soffitNorth, soffitSouth, soffitWest, soffitEast].forEach((s) => {
    s.castShadow = true;
    s.receiveShadow = true;
    ceilingGroup.add(s);
  });

  // Hidden Cove LED Strip 2800K (#FFD29D) tucked along inner perimeter of soffit
  const coveLedMat = new THREE.MeshStandardMaterial({
    color: 0xffe4c2,
    emissive: new THREE.Color(0xffd29d),
    emissiveIntensity: 2.8,
    roughness: 0.2,
    side: THREE.DoubleSide,
  });

  const coveSpan = ROOM_W - soffitW * 2;
  const coveY = 3.04;
  const coveOffset = halfW - soffitW - 0.015;

  const coveN = new THREE.Mesh(new THREE.BoxGeometry(coveSpan, 0.018, 0.018), coveLedMat);
  coveN.position.set(0, coveY, -coveOffset);
  const coveS = coveN.clone();
  coveS.position.set(0, coveY, coveOffset);
  const coveW = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, coveSpan), coveLedMat);
  coveW.position.set(-coveOffset, coveY, 0);
  const coveE = coveW.clone();
  coveE.position.set(coveOffset, coveY, 0);
  ceilingGroup.add(coveN, coveS, coveW, coveE);

  // 2 Recessed Downlights in the central recessed ceiling
  const downlightLensMat = new THREE.MeshStandardMaterial({
    color: 0xfff0d8,
    emissive: new THREE.Color(0xffd29d),
    emissiveIntensity: 3.0,
    roughness: 0.15,
    side: THREE.DoubleSide,
  });

  function createDownlight(x, z) {
    const g = new THREE.Group();
    const trim = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.016, 24), matteBlackMat);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.018, 24), downlightLensMat);
    lens.position.y = -0.002;
    g.add(trim, lens);
    g.position.set(x, ROOM_H - 0.042, z);
    return g;
  }

  ceilingGroup.add(createDownlight(-0.65, 0.65));
  ceilingGroup.add(createDownlight(0.65, 0.65));

  // Matte Black Track Lighting Rail at Back with 3 Directional Spotlights
  const trackGroup = new THREE.Group();
  const trackRail = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.032, 0.042), matteBlackMat);
  trackRail.position.set(0, ROOM_H - 0.06, -1.18);
  trackRail.castShadow = true;
  trackGroup.add(trackRail);

  const spotBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff3de,
    emissive: new THREE.Color(0xffd29d),
    emissiveIntensity: 3.4,
    roughness: 0.2,
    side: THREE.DoubleSide,
  });

  const spotConfigs = [
    { x: -0.92, targetX: -0.95, targetZ: -1.12 }, // Aimed at dining table
    { x: 0.05, targetX: 0.55, targetZ: -1.75 },   // Aimed at coffee shelf left
    { x: 0.95, targetX: 1.25, targetZ: -1.8 },    // Aimed at walnut slat & shelf right
  ];

  spotConfigs.forEach(({ x, targetX, targetZ }) => {
    const holder = new THREE.Group();
    holder.position.set(x, ROOM_H - 0.08, -1.18);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.06, 12), matteBlackMat);
    stem.position.y = -0.02;
    holder.add(stem);

    const headPivot = new THREE.Group();
    headPivot.position.y = -0.07;

    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.13, 20), matteBlackMat);
    can.rotation.x = Math.PI / 2;
    can.castShadow = true;
    const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.032, 18), spotBulbMat);
    bulb.position.z = 0.066;
    headPivot.add(can, bulb);

    // Orient spotlight cylinder toward target
    const worldOrigin = new THREE.Vector3(x, ROOM_H - 0.15, -1.18);
    const targetPos = new THREE.Vector3(targetX, 1.1, targetZ);
    headPivot.lookAt(targetPos.clone().sub(worldOrigin).add(headPivot.position));
    holder.add(headPivot);

    trackGroup.add(holder);
  });

  ceilingGroup.add(trackGroup);

  // --- 4. 3D Room Measurements Overlay (4.0m x 4.0m x 3.2m) ---
  const measurementGroup = new THREE.Group();
  measurementGroup.name = 'RoomMeasurements';
  measurementGroup.visible = false;
  root.add(measurementGroup);

  const lineMat = new THREE.LineBasicMaterial({ color: 0xffd29d, transparent: true, opacity: 0.9 });

  function addDimensionLine(start, end, labelText, labelOffset = new THREE.Vector3(0, 0.14, 0)) {
    const pts = [start, end];
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    measurementGroup.add(new THREE.Line(geo, lineMat));

    // Endpoint ticks
    const tickSize = 0.08;
    const dir = new THREE.Vector3().subVectors(end, start).normalize();
    const perp = Math.abs(dir.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    [start, end].forEach((p) => {
      const tGeo = new THREE.BufferGeometry().setFromPoints([
        p.clone().addScaledVector(perp, -tickSize),
        p.clone().addScaledVector(perp, tickSize),
      ]);
      measurementGroup.add(new THREE.Line(tGeo, lineMat));
    });

    const spriteMat = new THREE.SpriteMaterial({
      map: createMeasurementLabelTexture(labelText),
      transparent: true,
      depthTest: false,
    });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.position.copy(start).add(end).multiplyScalar(0.5).add(labelOffset);
    sprite.scale.set(0.86, 0.215, 1);
    sprite.renderOrder = 999;
    measurementGroup.add(sprite);
  }

  // Width: 4.0m along South edge
  addDimensionLine(
    new THREE.Vector3(-halfW, 0.05, halfD + 0.25),
    new THREE.Vector3(halfW, 0.05, halfD + 0.25),
    'Width: 4.00 m',
    new THREE.Vector3(0, 0.16, 0.08)
  );
  // Depth: 4.0m along East edge
  addDimensionLine(
    new THREE.Vector3(halfW + 0.25, 0.05, -halfD),
    new THREE.Vector3(halfW + 0.25, 0.05, halfD),
    'Depth: 4.00 m',
    new THREE.Vector3(0.08, 0.16, 0)
  );
  // Height: 3.2m along Back-Left corner
  addDimensionLine(
    new THREE.Vector3(-halfW - 0.22, 0, -halfD - 0.22),
    new THREE.Vector3(-halfW - 0.22, ROOM_H, -halfD - 0.22),
    'Height: 3.20 m',
    new THREE.Vector3(-0.18, 0, -0.18)
  );

  return {
    root,
    wallGroups,
    ceilingGroup,
    measurementGroup,
    materials: {
      frostedGlassMat,
      coveLedMat,
      downlightLensMat,
      spotBulbMat,
    },
  };
}
