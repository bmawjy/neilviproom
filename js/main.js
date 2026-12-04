import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildRoom, ROOM_W, ROOM_D, ROOM_H } from './room.js';
import { buildFurniture } from './furniture.js';
import { setupLighting } from './lighting.js';

// =========================================================================
// 1. Renderer, Scene, Camera & OrbitControls (Full 360° Upward Look)
// =========================================================================
const canvasContainer = document.getElementById('canvas-container');

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.outputColorSpace = THREE.SRGBColorSpace;
canvasContainer.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x16171a);

const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.05, 60);
camera.position.set(1.25, 1.5, 1.38);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.rotateSpeed = 0.72;
controls.zoomSpeed = 0.85;
controls.panSpeed = 0.65;
controls.minDistance = 0.35;
controls.maxDistance = 12.0;
// Allow full 360° vertical tilt so users can look all the way up at the recessed drop ceiling
controls.minPolarAngle = 0.05;
controls.maxPolarAngle = Math.PI - 0.05;
controls.target.set(-0.25, 1.35, -0.25);
controls.update();

// =========================================================================
// 2. Build Room, Furniture & Photorealistic Lighting
// =========================================================================
const room = buildRoom(scene);
const furniture = buildFurniture(scene, room);
const lighting = setupLighting(scene, renderer, room, furniture);

// =========================================================================
// 3. Smart Dollhouse Cutaway (Auto-hide only when outside room bounds)
// =========================================================================
let viewMode = 'inside'; // 'inside' | 'cutaway'

const _tempVec = new THREE.Vector3();
const halfW = ROOM_W / 2;
const halfD = ROOM_D / 2;

function isCameraInsideRoom() {
  return (
    Math.abs(camera.position.x) < halfW + 0.04 &&
    Math.abs(camera.position.z) < halfD + 0.04 &&
    camera.position.y > -0.25 &&
    camera.position.y < ROOM_H - 0.02
  );
}

function updateCutawayVisibility() {
  const inside = isCameraInsideRoom();

  // Immediately show full ceiling & all 4 walls whenever the camera is inside the 4m x 4m room
  if (inside) {
    Object.values(room.wallGroups).forEach((g) => {
      g.visible = true;
    });
    room.ceilingGroup.visible = true;
    return;
  }

  // Camera is outside the room bounds -> smart dollhouse cutaway hides obstructing walls & ceiling
  Object.values(room.wallGroups).forEach((wallGroup) => {
    const { outwardNormal, center } = wallGroup.userData;
    _tempVec.subVectors(camera.position, center);
    const dot = _tempVec.dot(outwardNormal);
    wallGroup.visible = dot <= 0.08;
  });

  room.ceilingGroup.visible = false;
}

// =========================================================================
// 4. Camera Presets & Smooth Cubic Easing Transitions
// =========================================================================
const CAMERA_PRESETS = {
  free: {
    label: '360° Free',
    mode: 'inside',
    pos: new THREE.Vector3(1.25, 1.5, 1.38),
    target: new THREE.Vector3(-0.25, 1.35, -0.25),
  },
  entrance: {
    label: 'Entrance',
    mode: 'inside',
    pos: new THREE.Vector3(1.56, 1.5, 1.36),
    target: new THREE.Vector3(-0.68, 1.24, -0.42),
  },
  top: {
    label: 'Top Plan',
    mode: 'cutaway',
    pos: new THREE.Vector3(0.0, 5.75, 0.02),
    target: new THREE.Vector3(0.0, 0.0, 0.0),
  },
  lounge: {
    label: 'Lounge & TV',
    mode: 'inside',
    pos: new THREE.Vector3(-1.22, 1.15, 1.26),
    target: new THREE.Vector3(1.48, 1.38, -0.22),
  },
  dollhouse: {
    label: 'Dollhouse',
    mode: 'cutaway',
    pos: new THREE.Vector3(4.35, 3.55, 4.35),
    target: new THREE.Vector3(0.0, 1.0, 0.0),
  },
};

let activeTransition = null;

function animateCameraTo(targetPos, targetLookAt, durationMs = 850) {
  activeTransition = {
    startPos: camera.position.clone(),
    endPos: targetPos.clone(),
    startTarget: controls.target.clone(),
    endTarget: targetLookAt.clone(),
    startTime: performance.now(),
    duration: durationMs,
  };
}

// Cancel camera transition if user manually drags
controls.addEventListener('start', () => {
  activeTransition = null;
});

function setViewMode(mode, { animateIfNeeded = false } = {}) {
  viewMode = mode;

  document.querySelectorAll('[data-view-mode]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.viewMode === mode);
  });

  if (animateIfNeeded) {
    if (mode === 'cutaway') {
      applyPreset('dollhouse');
    } else {
      applyPreset('free');
    }
  }
}

function applyPreset(presetKey) {
  const preset = CAMERA_PRESETS[presetKey];
  if (!preset) return;

  viewMode = preset.mode;

  document.querySelectorAll('[data-view-mode]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.viewMode === preset.mode);
  });
  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.preset === presetKey);
  });

  animateCameraTo(preset.pos, preset.target, 900);
}

// =========================================================================
// 5. Interactive 3D Hotspots (Tracks Movable Furniture Dynamically)
// =========================================================================
const HOTSPOTS = [
  {
    id: 'ac-exhaust',
    title: 'A/C & Exhaust',
    subtitle: 'West Wall Ventilation & Daylight',
    description:
      '1 unit Split A/C putih di kanan atas dan 2 exhaust fan kotak matte black berdampingan tepat di atas jendela kaca frosted daylight berbingkai hitam (#1A1A1A).',
    basePosition: new THREE.Vector3(-1.76, 2.66, -0.35),
    position: new THREE.Vector3(-1.76, 2.66, -0.35),
    camPos: new THREE.Vector3(0.45, 2.05, 0.05),
    camTarget: new THREE.Vector3(-1.85, 2.35, -0.4),
  },
  {
    id: 'l-sofa',
    movableId: 'l-sofa',
    title: 'L-Sofa',
    subtitle: 'Front-Left Lounge Zone',
    description:
      'Sofa sectional L-shape kulit cokelat tua (#4A3528) di atas karpet mottled taupe & charcoal, dipadukan meja kopi bulat marmer hitam berurat dengan base silinder walnut.',
    basePosition: new THREE.Vector3(-1.05, 0.72, 1.05),
    position: new THREE.Vector3(-1.05, 0.72, 1.05),
    camPos: new THREE.Vector3(0.65, 1.38, -0.18),
    camTarget: new THREE.Vector3(-0.95, 0.55, 0.95),
  },
  {
    id: 'coffee-shelf',
    movableId: 'coffee-shelf',
    title: 'Coffee Shelf',
    subtitle: 'Back-Right Pour-Over Display',
    description:
      'Credenza walnut + 4 rak melayang walnut dengan LED strip 2800K di bawah tiap rak berisi V60, gooseneck kettle, canister, French press, buku, dan frame foto di depan panel HPL walnut wood slat.',
    basePosition: new THREE.Vector3(1.08, 1.78, -1.68),
    position: new THREE.Vector3(1.08, 1.78, -1.68),
    camPos: new THREE.Vector3(0.75, 1.68, 0.25),
    camTarget: new THREE.Vector3(1.08, 1.55, -1.78),
  },
  {
    id: 'smart-tv',
    title: '65" Smart TV',
    subtitle: 'East Wall Entertainment & Fluted Door',
    description:
      'Smart TV 65 inci miring sedikit ke bawah menghadap sofa lounge, berdampingan dengan pintu tinggi berbingkai hitam (#222222) dan kaca fluted/reeded vertikal.',
    basePosition: new THREE.Vector3(1.82, 1.56, -0.18),
    position: new THREE.Vector3(1.82, 1.56, -0.18),
    camPos: new THREE.Vector3(-0.35, 1.48, 0.35),
    camTarget: new THREE.Vector3(1.88, 1.52, -0.18),
  },
  {
    id: 'dining-table',
    movableId: 'dining-table',
    title: 'Dining Table',
    subtitle: 'Back-Left Dining Zone',
    description:
      'Meja makan kayu walnut persegi panjang (1.4m × 0.8m) dengan 4 kursi dining upholstered fabric beige-grey (2 kiri, 2 kanan) di bawah sorotan track lighting matte black.',
    basePosition: new THREE.Vector3(-0.96, 0.96, -1.12),
    position: new THREE.Vector3(-0.96, 0.96, -1.12),
    camPos: new THREE.Vector3(0.78, 1.62, 0.15),
    camTarget: new THREE.Vector3(-0.96, 0.78, -1.12),
  },
];

let hotspotsVisible = true;
const hotspotLayer = document.getElementById('hotspot-layer');
const hotspotPopover = document.getElementById('hotspot-popover');
const popoverTitle = document.getElementById('popover-title');
const popoverSubtitle = document.getElementById('popover-subtitle');
const popoverDesc = document.getElementById('popover-desc');
const popoverClose = document.getElementById('popover-close');

function syncMovableHotspots() {
  for (const hs of HOTSPOTS) {
    if (!hs.movableId) continue;
    const grp = furniture.movableGroups.find((g) => g.userData.movableId === hs.movableId);
    if (!grp) continue;
    const dx = grp.position.x - grp.userData.initialPosition.x;
    const dz = grp.position.z - grp.userData.initialPosition.z;
    hs.position.set(hs.basePosition.x + dx, hs.basePosition.y, hs.basePosition.z + dz);
  }
}

const hotspotElements = HOTSPOTS.map((hs) => {
  const btn = document.createElement('button');
  btn.className = 'hotspot-pin';
  btn.type = 'button';
  btn.innerHTML = `<span class="hotspot-dot"></span><span class="hotspot-label">${hs.title}</span>`;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    viewMode = 'inside';
    document.querySelectorAll('[data-view-mode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.viewMode === 'inside');
    });
    animateCameraTo(hs.camPos, hs.position, 900);
    showHotspotPopover(hs);
  });
  hotspotLayer.appendChild(btn);
  return { hs, el: btn };
});

function showHotspotPopover(hs) {
  popoverTitle.textContent = hs.title;
  popoverSubtitle.textContent = hs.subtitle;
  popoverDesc.textContent = hs.description;
  hotspotPopover.classList.add('visible');
}

function hideHotspotPopover() {
  hotspotPopover.classList.remove('visible');
}

popoverClose.addEventListener('click', hideHotspotPopover);

const _projVec = new THREE.Vector3();

function updateHotspotsProjection() {
  if (!hotspotsVisible) {
    hotspotLayer.style.display = 'none';
    return;
  }
  hotspotLayer.style.display = 'block';

  const w = window.innerWidth;
  const h = window.innerHeight;

  for (const { hs, el } of hotspotElements) {
    _projVec.copy(hs.position).project(camera);
    const isVisible = _projVec.z >= -1 && _projVec.z <= 1;
    if (!isVisible) {
      el.style.opacity = '0';
      el.style.pointerEvents = 'none';
      continue;
    }
    const x = (_projVec.x * 0.5 + 0.5) * w;
    const y = (-_projVec.y * 0.5 + 0.5) * h;
    el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    el.style.opacity = '1';
    el.style.pointerEvents = 'auto';
  }
}

// =========================================================================
// 6. Movable Furniture Floor Dragging (X-Z Plane + 4.0m x 4.0m Clamping)
// =========================================================================
let interactionMode = 'orbit'; // 'orbit' | 'move'
let draggedGroup = null;
let hoveredGroup = null;
let activePointerId = null;

const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const planeHitPoint = new THREE.Vector3();
const dragOffset = new THREE.Vector3();

// Subtle floor selection footprint rectangle for hovered/dragged furniture
const footprintGeo = new THREE.BufferGeometry();
footprintGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3));
const footprintMat = new THREE.LineBasicMaterial({
  color: 0xffd29d,
  transparent: true,
  opacity: 0.92,
});
const selectionFootprint = new THREE.LineLoop(footprintGeo, footprintMat);
selectionFootprint.visible = false;
selectionFootprint.renderOrder = 20;
scene.add(selectionFootprint);

function updateSelectionFootprint(group) {
  if (!group) {
    selectionFootprint.visible = false;
    return;
  }
  const { minX, maxX, minZ, maxZ } = group.userData.localBounds;
  const pad = 0.04;
  const x0 = group.position.x + minX - pad;
  const x1 = group.position.x + maxX + pad;
  const z0 = group.position.z + minZ - pad;
  const z1 = group.position.z + maxZ + pad;
  const y = 0.022;

  const pos = selectionFootprint.geometry.attributes.position;
  pos.setXYZ(0, x0, y, z0);
  pos.setXYZ(1, x1, y, z0);
  pos.setXYZ(2, x1, y, z1);
  pos.setXYZ(3, x0, y, z1);
  pos.needsUpdate = true;
  selectionFootprint.visible = true;
}

const dragStatusPill = document.getElementById('drag-status-pill');
const dragStatusText = document.getElementById('drag-status-text');
let statusToastTimer = null;

function showStatusPill(text, autoHideMs = 0) {
  if (statusToastTimer) {
    clearTimeout(statusToastTimer);
    statusToastTimer = null;
  }
  dragStatusText.textContent = text;
  dragStatusPill.classList.add('visible');
  if (autoHideMs > 0) {
    statusToastTimer = setTimeout(() => {
      if (interactionMode === 'move') {
        dragStatusText.textContent = 'Move Mode: Drag any furniture across the floor';
      } else {
        dragStatusPill.classList.remove('visible');
      }
    }, autoHideMs);
  }
}

function setInteractionMode(mode) {
  interactionMode = mode;
  document.querySelectorAll('[data-interaction-mode]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.interactionMode === mode);
  });

  if (mode === 'move') {
    showStatusPill('Move Mode: Drag any furniture across the floor');
    renderer.domElement.style.cursor = 'default';
  } else {
    draggedGroup = null;
    hoveredGroup = null;
    controls.enabled = true;
    updateSelectionFootprint(null);
    dragStatusPill.classList.remove('visible');
    renderer.domElement.style.cursor = 'default';
  }
}

function getPointerNDC(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointerNDC.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

function findMovableAncestor(obj) {
  let curr = obj;
  while (curr) {
    if (curr.userData && curr.userData.movable) return curr;
    curr = curr.parent;
  }
  return null;
}

function raycastMovableFurniture(event) {
  getPointerNDC(event);
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObjects(furniture.movableGroups, true);
  if (hits.length === 0) return null;
  return findMovableAncestor(hits[0].object);
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  hideHotspotPopover();
  if (interactionMode !== 'move' || e.button !== 0) return;

  const hitGroup = raycastMovableFurniture(e);
  if (!hitGroup) return;

  if (raycaster.ray.intersectPlane(floorPlane, planeHitPoint)) {
    draggedGroup = hitGroup;
    hoveredGroup = hitGroup;
    activePointerId = e.pointerId;
    activeTransition = null;
    controls.enabled = false; // Pause OrbitControls while dragging furniture

    dragOffset.set(
      draggedGroup.position.x - planeHitPoint.x,
      0,
      draggedGroup.position.z - planeHitPoint.z
    );

    renderer.domElement.setPointerCapture(e.pointerId);
    renderer.domElement.style.cursor = 'grabbing';
    updateSelectionFootprint(draggedGroup);
    showStatusPill(`Moving: ${draggedGroup.userData.movableLabel}`);
  }
});

renderer.domElement.addEventListener('pointermove', (e) => {
  if (interactionMode !== 'move') return;

  if (draggedGroup) {
    getPointerNDC(e);
    raycaster.setFromCamera(pointerNDC, camera);
    if (raycaster.ray.intersectPlane(floorPlane, planeHitPoint)) {
      const rawX = planeHitPoint.x + dragOffset.x;
      const rawZ = planeHitPoint.z + dragOffset.z;

      // Clamp furniture bounding box inside the 4.0m x 4.0m room walls without clipping
      const wallMargin = 0.04;
      const boundX = halfW - wallMargin;
      const boundZ = halfD - wallMargin;
      const { minX, maxX, minZ, maxZ } = draggedGroup.userData.localBounds;

      const clampedX = THREE.MathUtils.clamp(rawX, -boundX - minX, boundX - maxX);
      const clampedZ = THREE.MathUtils.clamp(rawZ, -boundZ - minZ, boundZ - maxZ);

      // Lock Y on the floor surface
      draggedGroup.position.set(clampedX, draggedGroup.userData.initialPosition.y, clampedZ);
      updateSelectionFootprint(draggedGroup);

      // Keep 2800K shelf light aligned when cabinet/shelf unit is moved
      if (draggedGroup === furniture.cabinetShelfGroup) {
        const dx = draggedGroup.position.x - draggedGroup.userData.initialPosition.x;
        const dz = draggedGroup.position.z - draggedGroup.userData.initialPosition.z;
        lighting.updateShelfLightOffset(dx, dz);
      }

      syncMovableHotspots();
    }
    return;
  }

  // Hover highlight feedback when in Move Furniture mode
  const hitGroup = raycastMovableFurniture(e);
  hoveredGroup = hitGroup;
  if (hitGroup) {
    renderer.domElement.style.cursor = 'grab';
    updateSelectionFootprint(hitGroup);
  } else {
    renderer.domElement.style.cursor = 'default';
    updateSelectionFootprint(null);
  }
});

function endFurnitureDrag(e) {
  if (!draggedGroup) return;
  if (activePointerId !== null && renderer.domElement.hasPointerCapture(activePointerId)) {
    renderer.domElement.releasePointerCapture(activePointerId);
  }
  draggedGroup = null;
  activePointerId = null;
  controls.enabled = true; // Re-enable OrbitControls immediately on pointer release
  renderer.domElement.style.cursor = hoveredGroup ? 'grab' : 'default';
  if (interactionMode === 'move') {
    showStatusPill('Move Mode: Drag any furniture across the floor');
  }
}

renderer.domElement.addEventListener('pointerup', endFurnitureDrag);
renderer.domElement.addEventListener('pointercancel', endFurnitureDrag);

function handleResetFurniture() {
  furniture.resetFurniturePositions();
  lighting.updateShelfLightOffset(0, 0);
  syncMovableHotspots();
  updateSelectionFootprint(hoveredGroup);
  showStatusPill('Furniture positions restored', 2000);
}

// =========================================================================
// 7. WASD / Arrow Keys Smooth Walk Navigation
// =========================================================================
const keysPressed = new Set();
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  const key = e.key.toLowerCase();
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
    keysPressed.add(key);
    activeTransition = null;
  }
});
window.addEventListener('keyup', (e) => {
  keysPressed.delete(e.key.toLowerCase());
});

const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _moveDelta = new THREE.Vector3();

function updateKeyboardNavigation(dt) {
  if (keysPressed.size === 0) return;

  camera.getWorldDirection(_forward);
  _forward.y = 0;
  if (_forward.lengthSq() < 0.0001) _forward.set(0, 0, -1);
  _forward.normalize();

  _right.crossVectors(_forward, camera.up).normalize();
  _moveDelta.set(0, 0, 0);

  if (keysPressed.has('w') || keysPressed.has('arrowup')) _moveDelta.add(_forward);
  if (keysPressed.has('s') || keysPressed.has('arrowdown')) _moveDelta.sub(_forward);
  if (keysPressed.has('d') || keysPressed.has('arrowright')) _moveDelta.add(_right);
  if (keysPressed.has('a') || keysPressed.has('arrowleft')) _moveDelta.sub(_right);

  if (_moveDelta.lengthSq() > 0) {
    _moveDelta.normalize().multiplyScalar(2.1 * dt);
    camera.position.add(_moveDelta);
    controls.target.add(_moveDelta);

    // Keep camera inside comfortable bounds when walking in Inside 360° View
    if (viewMode === 'inside') {
      camera.position.x = THREE.MathUtils.clamp(camera.position.x, -1.78, 1.78);
      camera.position.z = THREE.MathUtils.clamp(camera.position.z, -1.78, 1.78);
      camera.position.y = THREE.MathUtils.clamp(camera.position.y, 0.25, 2.85);
    }
  }
}

// =========================================================================
// 8. Apple-Style Glassmorphic UI Bindings
// =========================================================================
// View Mode Toggle (Inside 360° vs Cutaway / Dollhouse)
document.querySelectorAll('[data-view-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    setViewMode(btn.dataset.viewMode, { animateIfNeeded: true });
  });
});

// Interaction Mode Toggle (Orbit Camera vs Move Furniture)
document.querySelectorAll('[data-interaction-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    setInteractionMode(btn.dataset.interactionMode);
  });
});

// Reset Furniture Button
document.getElementById('reset-furniture-btn').addEventListener('click', handleResetFurniture);

// Floating Bottom Pill Camera Presets
document.querySelectorAll('[data-preset]').forEach((btn) => {
  btn.addEventListener('click', () => {
    applyPreset(btn.dataset.preset);
  });
});

// Side Drawer Open / Close
const drawer = document.getElementById('side-drawer');
const drawerToggleBtn = document.getElementById('drawer-toggle-btn');
const drawerCloseBtn = document.getElementById('drawer-close-btn');

drawerToggleBtn.addEventListener('click', () => {
  drawer.classList.toggle('open');
  drawerToggleBtn.classList.toggle('active', drawer.classList.contains('open'));
});
drawerCloseBtn.addEventListener('click', () => {
  drawer.classList.remove('open');
  drawerToggleBtn.classList.remove('active', false);
});

// Lighting Mood Toggle (Daylight / Evening Mood)
document.querySelectorAll('[data-mood]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const mood = btn.dataset.mood;
    lighting.setMood(mood);
    document.querySelectorAll('[data-mood]').forEach((b) => {
      b.classList.toggle('active', b.dataset.mood === mood);
    });
  });
});

// Smart TV On/Off
document.getElementById('toggle-tv').addEventListener('change', (e) => {
  lighting.setTvOn(e.target.checked);
});

// Shelf LEDs 2800K On/Off
document.getElementById('toggle-shelf-leds').addEventListener('change', (e) => {
  lighting.setShelfLedsOn(e.target.checked);
});

// Interactive Hotspots Toggle
document.getElementById('toggle-hotspots').addEventListener('change', (e) => {
  hotspotsVisible = e.target.checked;
  if (!hotspotsVisible) hideHotspotPopover();
});

// Room Measurements (4.0m x 4.0m x 3.2m) Toggle
document.getElementById('toggle-measurements').addEventListener('change', (e) => {
  room.measurementGroup.visible = e.target.checked;
});

// =========================================================================
// 9. Resize & Main Render Loop
// =========================================================================
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Hide initial loading overlay once first frame is ready
const loaderEl = document.getElementById('loading-overlay');
requestAnimationFrame(() => {
  if (loaderEl) {
    loaderEl.classList.add('fade-out');
    setTimeout(() => loaderEl.remove(), 500);
  }
});

let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  // Smooth camera preset / hotspot transition
  if (activeTransition) {
    const t = Math.min((now - activeTransition.startTime) / activeTransition.duration, 1);
    const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    camera.position.lerpVectors(activeTransition.startPos, activeTransition.endPos, ease);
    controls.target.lerpVectors(activeTransition.startTarget, activeTransition.endTarget, ease);
    if (t >= 1) activeTransition = null;
  }

  updateKeyboardNavigation(dt);
  controls.update();
  updateCutawayVisibility();
  updateHotspotsProjection();

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);
