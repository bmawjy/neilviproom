import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

/**
 * Configures photorealistic IBL (PMREMGenerator + RoomEnvironment),
 * architectural lighting (2800K cove, 2 downlights, 3 track spotlights,
 * frosted window daylight, 4 shelf LEDs, TV bounce), and mood toggles.
 */
export function setupLighting(scene, renderer, room, furniture) {
  RectAreaLightUniformsLib.init();

  // --- 1. PMREM Environment Map for realistic specular reflections ---
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();
  const roomEnv = new RoomEnvironment();
  const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.52;
  roomEnv.dispose();
  pmremGenerator.dispose();

  const lightsGroup = new THREE.Group();
  lightsGroup.name = 'LightingRig';
  scene.add(lightsGroup);

  // --- 2. Base Hemisphere & Ambient Fill ---
  const hemiLight = new THREE.HemisphereLight(0xeef3fa, 0x3b332c, 0.48);
  lightsGroup.add(hemiLight);

  // --- 3. West Frosted Daylight Window Light (RectAreaLight + Shadow-Casting SpotLight) ---
  const windowAreaLight = new THREE.RectAreaLight(0xe6f1ff, 4.2, 2.0, 1.55);
  windowAreaLight.position.set(-1.92, 1.65, 0.3);
  windowAreaLight.lookAt(0.2, 1.2, 0.3);
  lightsGroup.add(windowAreaLight);

  const windowSunSpot = new THREE.SpotLight(0xf3f7ff, 18.0, 9.0, Math.PI / 2.4, 0.72, 1.4);
  windowSunSpot.position.set(-1.88, 2.05, 0.35);
  windowSunSpot.target.position.set(0.35, 0.45, 0.2);
  windowSunSpot.castShadow = true;
  windowSunSpot.shadow.mapSize.set(2048, 2048);
  windowSunSpot.shadow.bias = -0.0005;
  windowSunSpot.shadow.normalBias = 0.025;
  windowSunSpot.shadow.camera.near = 0.3;
  windowSunSpot.shadow.camera.far = 8.0;
  lightsGroup.add(windowSunSpot, windowSunSpot.target);

  // --- 4. Hidden Cove LED 2800K (#FFD29D) Soft Ceiling Wash ---
  const coveLights = [];
  const covePositions = [
    [-1.05, 2.96, -1.05],
    [1.05, 2.96, -1.05],
    [-1.05, 2.96, 1.05],
    [1.05, 2.96, 1.05],
  ];
  covePositions.forEach(([x, y, z]) => {
    const p = new THREE.PointLight(0xffd29d, 1.4, 4.6, 1.8);
    p.position.set(x, y, z);
    lightsGroup.add(p);
    coveLights.push(p);
  });

  // --- 5. Two Recessed Ceiling Downlights (2800K) ---
  const downlight1 = new THREE.SpotLight(0xffd6a5, 7.5, 6.0, Math.PI / 3.1, 0.65, 1.6);
  downlight1.position.set(-0.65, 3.12, 0.65);
  downlight1.target.position.set(-0.65, 0.0, 0.65);
  downlight1.castShadow = true;
  downlight1.shadow.mapSize.set(1024, 1024);
  downlight1.shadow.bias = -0.0005;
  downlight1.shadow.normalBias = 0.02;
  lightsGroup.add(downlight1, downlight1.target);

  const downlight2 = new THREE.SpotLight(0xffd6a5, 6.2, 6.0, Math.PI / 3.0, 0.68, 1.6);
  downlight2.position.set(0.65, 3.12, 0.65);
  downlight2.target.position.set(0.65, 0.0, 0.65);
  lightsGroup.add(downlight2, downlight2.target);

  // --- 6. Matte Black Back Track Lighting (3 Spotlights) ---
  const trackSpot1 = new THREE.SpotLight(0xffd29d, 11.0, 6.5, Math.PI / 4.2, 0.58, 1.5);
  trackSpot1.position.set(-0.92, 3.02, -1.18);
  trackSpot1.target.position.set(-0.96, 0.72, -1.12);
  trackSpot1.castShadow = true;
  trackSpot1.shadow.mapSize.set(1024, 1024);
  trackSpot1.shadow.bias = -0.0005;
  trackSpot1.shadow.normalBias = 0.02;
  lightsGroup.add(trackSpot1, trackSpot1.target);

  const trackSpot2 = new THREE.SpotLight(0xffd29d, 8.5, 6.0, Math.PI / 4.5, 0.62, 1.5);
  trackSpot2.position.set(0.05, 3.02, -1.18);
  trackSpot2.target.position.set(0.75, 1.45, -1.82);
  lightsGroup.add(trackSpot2, trackSpot2.target);

  const trackSpot3 = new THREE.SpotLight(0xffd29d, 8.5, 6.0, Math.PI / 4.5, 0.62, 1.5);
  trackSpot3.position.set(0.95, 3.02, -1.18);
  trackSpot3.target.position.set(1.32, 1.5, -1.85);
  lightsGroup.add(trackSpot3, trackSpot3.target);

  // --- 7. Shelf 2800K LED Strips Local Illumination (Toggleable) ---
  const shelfAreaLight = new THREE.RectAreaLight(0xffd29d, 3.2, 1.4, 1.35);
  shelfAreaLight.position.set(1.08, 1.75, -1.76);
  shelfAreaLight.lookAt(1.08, 1.3, -1.2);
  lightsGroup.add(shelfAreaLight);

  const shelfWarmPoint = new THREE.PointLight(0xffcf94, 1.6, 3.0, 1.9);
  shelfWarmPoint.position.set(1.08, 1.45, -1.55);
  lightsGroup.add(shelfWarmPoint);

  // --- 8. 65" Smart TV Soft Screen Bounce Light (Toggleable) ---
  const tvBounceLight = new THREE.PointLight(0xffe1be, 0.9, 3.4, 2.0);
  tvBounceLight.position.set(1.62, 1.55, -0.18);
  lightsGroup.add(tvBounceLight);

  // --- State & Controls ---
  const state = {
    mood: 'daylight', // 'daylight' | 'evening'
    tvOn: true,
    shelfLedsOn: true,
  };

  function applyLightingState() {
    const isDay = state.mood === 'daylight';

    // Renderer exposure & scene background
    renderer.toneMappingExposure = isDay ? 1.08 : 0.96;
    scene.background = new THREE.Color(isDay ? 0x16171a : 0x0b0c0f);
    scene.environmentIntensity = isDay ? 0.56 : 0.24;

    // Hemisphere & Window Daylight vs Evening Dusk
    hemiLight.color.setHex(isDay ? 0xeef3fa : 0x38445c);
    hemiLight.groundColor.setHex(isDay ? 0x3b332c : 0x201812);
    hemiLight.intensity = isDay ? 0.5 : 0.22;

    windowAreaLight.color.setHex(isDay ? 0xe6f1ff : 0x273a63);
    windowAreaLight.intensity = isDay ? 4.4 : 0.45;

    windowSunSpot.color.setHex(isDay ? 0xf3f7ff : 0x3b5388);
    windowSunSpot.intensity = isDay ? 18.0 : 1.8;

    room.materials.frostedGlassMat.color.setHex(isDay ? 0xeef5fc : 0x222c42);
    room.materials.frostedGlassMat.emissive.setHex(isDay ? 0xdfeeff : 0x19253f);
    room.materials.frostedGlassMat.emissiveIntensity = isDay ? 1.15 : 0.35;

    // Architectural 2800K Warm Lights become richer in Evening Mood
    const coveI = isDay ? 1.25 : 2.35;
    coveLights.forEach((p) => {
      p.intensity = coveI;
    });
    room.materials.coveLedMat.emissiveIntensity = isDay ? 2.6 : 4.2;

    downlight1.intensity = isDay ? 6.5 : 10.5;
    downlight2.intensity = isDay ? 5.5 : 8.5;
    room.materials.downlightLensMat.emissiveIntensity = isDay ? 2.8 : 4.0;

    trackSpot1.intensity = isDay ? 9.5 : 14.5;
    trackSpot2.intensity = isDay ? 7.5 : 12.0;
    trackSpot3.intensity = isDay ? 7.5 : 12.0;
    room.materials.spotBulbMat.emissiveIntensity = isDay ? 3.2 : 4.4;

    // Shelf LEDs toggle
    if (state.shelfLedsOn) {
      shelfAreaLight.intensity = isDay ? 2.6 : 4.6;
      shelfWarmPoint.intensity = isDay ? 1.3 : 2.4;
      furniture.materials.shelfLedMat.emissiveIntensity = isDay ? 3.0 : 4.6;
    } else {
      shelfAreaLight.intensity = 0;
      shelfWarmPoint.intensity = 0;
      furniture.materials.shelfLedMat.emissiveIntensity = 0;
    }

    // Smart TV toggle
    if (state.tvOn) {
      furniture.tvScreen.material = furniture.materials.tvScreenMat;
      furniture.materials.tvScreenMat.emissiveIntensity = isDay ? 0.92 : 1.18;
      tvBounceLight.intensity = isDay ? 0.65 : 1.45;
    } else {
      furniture.tvScreen.material = furniture.materials.tvScreenOffMat;
      tvBounceLight.intensity = 0;
    }
  }

  applyLightingState();

  return {
    state,
    setMood(mood) {
      state.mood = mood;
      applyLightingState();
    },
    setTvOn(on) {
      state.tvOn = on;
      applyLightingState();
    },
    setShelfLedsOn(on) {
      state.shelfLedsOn = on;
      applyLightingState();
    },
    updateShelfLightOffset(dx, dz) {
      shelfAreaLight.position.set(1.08 + dx, 1.75, -1.76 + dz);
      shelfAreaLight.lookAt(1.08 + dx, 1.3, -1.2 + dz);
      shelfWarmPoint.position.set(1.08 + dx, 1.45, -1.55 + dz);
    },
  };
}
