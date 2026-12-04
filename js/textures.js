import * as THREE from 'three';

/**
 * Procedural PBR texture generators using HTML5 Canvas.
 * Produces diffuse (albedo), roughness, and bump/normal maps
 * without external image dependencies.
 */

function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function configureTexture(canvas, { repeatX = 1, repeatY = 1, isColor = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Matte Warm Grey Wall Plaster (Mowilex Retro Grey E092 #6E6863)
 */
export function createWallTextures(baseHex = '#6E6863', repeatX = 2, repeatY = 2) {
  const size = 512;
  const rand = seededRandom(1092);

  const colorCanvas = createCanvas(size, size);
  const cCtx = colorCanvas.getContext('2d');
  cCtx.fillStyle = baseHex;
  cCtx.fillRect(0, 0, size, size);

  const bumpCanvas = createCanvas(size, size);
  const bCtx = bumpCanvas.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Subtle roller/plaster mottling
  for (let i = 0; i < 4500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 2 + rand() * 14;
    const light = rand() > 0.5;
    cCtx.fillStyle = light ? 'rgba(255,250,245,0.015)' : 'rgba(25,22,20,0.018)';
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();

    const bVal = light ? 136 : 118;
    bCtx.fillStyle = `rgba(${bVal},${bVal},${bVal},0.12)`;
    bCtx.beginPath();
    bCtx.arc(x, y, r * 0.7, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Fine micro-grain
  const imgData = bCtx.getImageData(0, 0, size, size);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const n = (rand() - 0.5) * 16;
    const v = Math.max(0, Math.min(255, data[i] + n));
    data[i] = data[i + 1] = data[i + 2] = v;
  }
  bCtx.putImageData(imgData, 0, 0);

  return {
    map: configureTexture(colorCanvas, { repeatX, repeatY, isColor: true }),
    bumpMap: configureTexture(bumpCanvas, { repeatX, repeatY, isColor: false }),
  };
}

/**
 * Veined Black Marble Ceramic Tiles (#1E1E1E) with specular roughness variation
 */
export function createBlackMarbleTextures({ repeatX = 4, repeatY = 4, includeGrout = true } = {}) {
  const size = 1024;
  const rand = seededRandom(4042);

  const colorCanvas = createCanvas(size, size);
  const cCtx = colorCanvas.getContext('2d');
  cCtx.fillStyle = '#1B1B1C';
  cCtx.fillRect(0, 0, size, size);

  const roughCanvas = createCanvas(size, size);
  const rCtx = roughCanvas.getContext('2d');
  rCtx.fillStyle = '#2B2B2B'; // glossy base (~0.17 roughness)
  rCtx.fillRect(0, 0, size, size);

  const bumpCanvas = createCanvas(size, size);
  const bCtx = bumpCanvas.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Subtle mineral clouds
  for (let i = 0; i < 160; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 40 + rand() * 140;
    const grad = cCtx.createRadialGradient(x, y, 4, x, y, rad);
    const tone = rand() > 0.4 ? 'rgba(54,52,50,0.14)' : 'rgba(12,12,14,0.22)';
    grad.addColorStop(0, tone);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    cCtx.fillStyle = grad;
    cCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);

    const rGrad = rCtx.createRadialGradient(x, y, 4, x, y, rad);
    rGrad.addColorStop(0, rand() > 0.5 ? 'rgba(65,65,65,0.18)' : 'rgba(22,22,22,0.18)');
    rGrad.addColorStop(1, 'rgba(0,0,0,0)');
    rCtx.fillStyle = rGrad;
    rCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  // Organic marble veins (white-silver & subtle warm gold)
  const drawVein = (ctx, startX, startY, angle, length, width, color, steps) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    let x = startX;
    let y = startY;
    let a = angle;
    ctx.moveTo(x, y);
    for (let s = 0; s < steps; s++) {
      a += (rand() - 0.5) * 0.42;
      const stepLen = length / steps;
      x += Math.cos(a) * stepLen;
      y += Math.sin(a) * stepLen;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  };

  for (let v = 0; v < 26; v++) {
    const sx = rand() * size;
    const sy = rand() * size;
    const ang = -0.7 + rand() * 0.55;
    const len = 300 + rand() * 750;
    const isWarm = rand() > 0.72;
    const mainColor = isWarm
      ? `rgba(186, 165, 138, ${0.14 + rand() * 0.16})`
      : `rgba(210, 212, 216, ${0.12 + rand() * 0.22})`;

    drawVein(cCtx, sx, sy, ang, len, 1.0 + rand() * 2.4, mainColor, 34);
    drawVein(cCtx, sx + 2, sy + 2, ang + 0.05, len * 0.8, 0.7, 'rgba(240,240,242,0.12)', 26);
    drawVein(rCtx, sx, sy, ang, len, 2.5, 'rgba(90,90,90,0.22)', 34);
    drawVein(bCtx, sx, sy, ang, len, 1.5, 'rgba(112,112,112,0.22)', 34);
  }

  // Ceramic tile grout seams (2x2 tiles per texture repeat => 0.5m-1.0m tiles)
  if (includeGrout) {
    const drawGrout = (ctx, color, lineWidth) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      // Perimeter & center seams
      for (const pos of [0, size / 2, size]) {
        ctx.moveTo(pos, 0);
        ctx.lineTo(pos, size);
        ctx.moveTo(0, pos);
        ctx.lineTo(size, pos);
      }
      ctx.stroke();
    };
    drawGrout(cCtx, 'rgba(14,14,14,0.85)', 4);
    drawGrout(rCtx, '#C8C8C8', 5); // matte grout
    drawGrout(bCtx, '#303030', 5); // recessed seam
  }

  return {
    map: configureTexture(colorCanvas, { repeatX, repeatY, isColor: true }),
    roughnessMap: configureTexture(roughCanvas, { repeatX, repeatY, isColor: false }),
    bumpMap: configureTexture(bumpCanvas, { repeatX, repeatY, isColor: false }),
  };
}

/**
 * Rich American Walnut Wood Grain Texture (Credenza, Dining Table, Shelves, Slats)
 */
export function createWalnutTextures({ repeatX = 1, repeatY = 1, dark = false } = {}) {
  const size = 512;
  const rand = seededRandom(dark ? 8821 : 7713);

  const colorCanvas = createCanvas(size, size);
  const cCtx = colorCanvas.getContext('2d');
  cCtx.fillStyle = dark ? '#3D2719' : '#583A26';
  cCtx.fillRect(0, 0, size, size);

  const roughCanvas = createCanvas(size, size);
  const rCtx = roughCanvas.getContext('2d');
  rCtx.fillStyle = '#787878';
  rCtx.fillRect(0, 0, size, size);

  const bumpCanvas = createCanvas(size, size);
  const bCtx = bumpCanvas.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Longitudinal wood fibers
  for (let i = 0; i < 240; i++) {
    const y = rand() * size;
    const h = 1 + rand() * 5;
    const shade = rand();
    cCtx.fillStyle =
      shade > 0.55
        ? `rgba(115, 78, 50, ${0.12 + rand() * 0.16})`
        : `rgba(28, 16, 9, ${0.15 + rand() * 0.22})`;
    cCtx.fillRect(0, y, size, h);

    rCtx.fillStyle = shade > 0.5 ? 'rgba(95,95,95,0.2)' : 'rgba(135,135,135,0.2)';
    rCtx.fillRect(0, y, size, h);

    bCtx.fillStyle = shade > 0.5 ? 'rgba(145,145,145,0.25)' : 'rgba(105,105,105,0.25)';
    bCtx.fillRect(0, y, size, h);
  }

  // Wavy cathedral grain lines
  for (let g = 0; g < 36; g++) {
    const baseY = rand() * size;
    const amp = 4 + rand() * 14;
    const freq = 0.008 + rand() * 0.015;
    const phase = rand() * Math.PI * 2;
    cCtx.strokeStyle = `rgba(30, 17, 10, ${0.18 + rand() * 0.22})`;
    cCtx.lineWidth = 1 + rand() * 2;
    cCtx.beginPath();
    for (let x = 0; x <= size; x += 8) {
      const y = baseY + Math.sin(x * freq + phase) * amp;
      if (x === 0) cCtx.moveTo(x, y);
      else cCtx.lineTo(x, y);
    }
    cCtx.stroke();
  }

  return {
    map: configureTexture(colorCanvas, { repeatX, repeatY, isColor: true }),
    roughnessMap: configureTexture(roughCanvas, { repeatX, repeatY, isColor: false }),
    bumpMap: configureTexture(bumpCanvas, { repeatX, repeatY, isColor: false }),
  };
}

/**
 * Dark Brown Full-Grain Leather (#4A3528) for L-Shaped Sofa
 */
export function createLeatherTextures(baseHex = '#4A3528') {
  const size = 512;
  const rand = seededRandom(5519);

  const colorCanvas = createCanvas(size, size);
  const cCtx = colorCanvas.getContext('2d');
  cCtx.fillStyle = baseHex;
  cCtx.fillRect(0, 0, size, size);

  const bumpCanvas = createCanvas(size, size);
  const bCtx = bumpCanvas.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const roughCanvas = createCanvas(size, size);
  const rCtx = roughCanvas.getContext('2d');
  rCtx.fillStyle = '#7A7A7A';
  rCtx.fillRect(0, 0, size, size);

  // Subtle pull-up leather patina
  for (let i = 0; i < 90; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 24 + rand() * 80;
    const grad = cCtx.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, rand() > 0.5 ? 'rgba(110,78,56,0.12)' : 'rgba(32,20,14,0.14)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    cCtx.fillStyle = grad;
    cCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Pebble grain pores
  for (let i = 0; i < 6500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 1.2 + rand() * 2.2;
    bCtx.fillStyle = rand() > 0.45 ? 'rgba(155,155,155,0.35)' : 'rgba(96,96,96,0.35)';
    bCtx.beginPath();
    bCtx.arc(x, y, rad, 0, Math.PI * 2);
    bCtx.fill();

    rCtx.fillStyle = rand() > 0.5 ? 'rgba(105,105,105,0.2)' : 'rgba(142,142,142,0.2)';
    rCtx.beginPath();
    rCtx.arc(x, y, rad, 0, Math.PI * 2);
    rCtx.fill();
  }

  return {
    map: configureTexture(colorCanvas, { repeatX: 3, repeatY: 3, isColor: true }),
    bumpMap: configureTexture(bumpCanvas, { repeatX: 3, repeatY: 3, isColor: false }),
    roughnessMap: configureTexture(roughCanvas, { repeatX: 3, repeatY: 3, isColor: false }),
  };
}

/**
 * Mottled Taupe & Charcoal Woven Area Rug
 */
export function createRugTextures() {
  const size = 512;
  const rand = seededRandom(9931);

  const colorCanvas = createCanvas(size, size);
  const cCtx = colorCanvas.getContext('2d');
  cCtx.fillStyle = '#6D655E';
  cCtx.fillRect(0, 0, size, size);

  const bumpCanvas = createCanvas(size, size);
  const bCtx = bumpCanvas.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Abstract mottled taupe, warm stone, and charcoal patches
  const palette = [
    'rgba(52, 50, 49, 0.24)',
    'rgba(145, 134, 122, 0.22)',
    'rgba(82, 76, 70, 0.22)',
    'rgba(170, 160, 148, 0.16)',
    'rgba(38, 37, 37, 0.26)',
  ];
  for (let i = 0; i < 320; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 18 + rand() * 75;
    const grad = cCtx.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, palette[Math.floor(rand() * palette.length)]);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    cCtx.fillStyle = grad;
    cCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Fine woven fiber threads
  for (let y = 0; y < size; y += 3) {
    for (let x = 0; x < size; x += 6) {
      const bright = rand() > 0.5;
      cCtx.fillStyle = bright ? 'rgba(210,202,192,0.08)' : 'rgba(28,26,25,0.1)';
      cCtx.fillRect(x + (y % 6 === 0 ? 0 : 3), y, 4, 2);

      bCtx.fillStyle = bright ? 'rgba(180,180,180,0.45)' : 'rgba(80,80,80,0.45)';
      bCtx.fillRect(x + (y % 6 === 0 ? 0 : 3), y, 4, 2);
    }
  }

  return {
    map: configureTexture(colorCanvas, { repeatX: 2, repeatY: 2, isColor: true }),
    bumpMap: configureTexture(bumpCanvas, { repeatX: 4, repeatY: 4, isColor: false }),
  };
}

/**
 * Upholstered Beige-Grey Fabric Texture for Dining Chairs
 */
export function createFabricTextures(baseHex = '#B5ADA1') {
  const size = 256;
  const rand = seededRandom(3217);

  const colorCanvas = createCanvas(size, size);
  const cCtx = colorCanvas.getContext('2d');
  cCtx.fillStyle = baseHex;
  cCtx.fillRect(0, 0, size, size);

  const bumpCanvas = createCanvas(size, size);
  const bCtx = bumpCanvas.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 4) {
    cCtx.fillStyle = y % 8 === 0 ? 'rgba(255,252,245,0.08)' : 'rgba(40,36,32,0.08)';
    cCtx.fillRect(0, y, size, 2);
    bCtx.fillStyle = y % 8 === 0 ? '#A4A4A4' : '#5E5E5E';
    bCtx.fillRect(0, y, size, 2);
  }
  for (let x = 0; x < size; x += 4) {
    cCtx.fillStyle = x % 8 === 0 ? 'rgba(255,252,245,0.06)' : 'rgba(40,36,32,0.06)';
    cCtx.fillRect(x, 0, 2, size);
    bCtx.fillStyle = x % 8 === 0 ? 'rgba(160,160,160,0.5)' : 'rgba(95,95,95,0.5)';
    bCtx.fillRect(x, 0, 2, size);
  }
  for (let i = 0; i < 800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    cCtx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(30,28,25,0.05)';
    cCtx.fillRect(x, y, 2, 2);
  }

  return {
    map: configureTexture(colorCanvas, { repeatX: 3, repeatY: 3, isColor: true }),
    bumpMap: configureTexture(bumpCanvas, { repeatX: 5, repeatY: 5, isColor: false }),
  };
}

/**
 * Vertical Fluted / Reeded Glass Bump & Roughness Maps for Entrance Door
 */
export function createFlutedGlassTextures() {
  const width = 512;
  const height = 256;
  const flutes = 32;

  const bumpCanvas = createCanvas(width, height);
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = createCanvas(width, height);
  const rCtx = roughCanvas.getContext('2d');

  const fluteW = width / flutes;
  for (let i = 0; i < flutes; i++) {
    const x0 = i * fluteW;
    const grad = bCtx.createLinearGradient(x0, 0, x0 + fluteW, 0);
    grad.addColorStop(0, '#383838');
    grad.addColorStop(0.5, '#F0F0F0');
    grad.addColorStop(1, '#383838');
    bCtx.fillStyle = grad;
    bCtx.fillRect(x0, 0, fluteW + 1, height);

    const rGrad = rCtx.createLinearGradient(x0, 0, x0 + fluteW, 0);
    rGrad.addColorStop(0, '#787878');
    rGrad.addColorStop(0.5, '#3A3A3A');
    rGrad.addColorStop(1, '#787878');
    rCtx.fillStyle = rGrad;
    rCtx.fillRect(x0, 0, fluteW + 1, height);
  }

  return {
    bumpMap: configureTexture(bumpCanvas, { repeatX: 1, repeatY: 1, isColor: false }),
    roughnessMap: configureTexture(roughCanvas, { repeatX: 1, repeatY: 1, isColor: false }),
  };
}

/**
 * 65" Smart TV Ambient VIP Coffee Lounge Display Texture
 */
export function createSmartTVTexture() {
  const w = 1024;
  const h = 576;
  const canvas = createCanvas(w, h);
  const ctx = canvas.getContext('2d');

  // Rich cinematic warm espresso gradient
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#120E0C');
  bg.addColorStop(0.52, '#281C15');
  bg.addColorStop(1, '#0F0D0C');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Ambient bokeh glow
  const glows = [
    [760, 260, 240, 'rgba(255, 196, 128, 0.22)'],
    [220, 420, 210, 'rgba(182, 118, 66, 0.16)'],
    [540, 140, 180, 'rgba(255, 218, 170, 0.10)'],
  ];
  for (const [gx, gy, gr, col] of glows) {
    const g = ctx.createRadialGradient(gx, gy, 10, gx, gy, gr);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
  }

  // Subtle architectural grid frame
  ctx.strokeStyle = 'rgba(255, 224, 186, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(46, 42, w - 92, h - 84);

  // Stylized pour-over cup graphic on right
  ctx.save();
  ctx.translate(755, 315);
  ctx.strokeStyle = 'rgba(255, 214, 165, 0.78)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 96, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 214, 165, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 118, 0, Math.PI * 2);
  ctx.stroke();

  // Stylized steam arcs
  ctx.strokeStyle = 'rgba(255, 225, 185, 0.72)';
  ctx.lineWidth = 2.5;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 22, 10);
    ctx.bezierCurveTo(i * 22 - 12, -18, i * 22 + 14, -36, i * 22, -62);
    ctx.stroke();
  }
  // Cup silhouette
  ctx.fillStyle = 'rgba(255, 212, 160, 0.18)';
  ctx.beginPath();
  ctx.moveTo(-42, 18);
  ctx.lineTo(42, 18);
  ctx.lineTo(30, 62);
  ctx.lineTo(-30, 62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Typography
  ctx.fillStyle = '#FFD29D';
  ctx.font = '600 18px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('NEIL PRIVATE LOUNGE  •  VIP ROOM', 88, 128);

  ctx.fillStyle = '#F7F3EE';
  ctx.font = '300 62px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('Single Origin', 86, 232);
  ctx.fillText('Pour-Over Bar', 86, 304);

  ctx.fillStyle = 'rgba(235, 226, 215, 0.72)';
  ctx.font = '400 22px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('Ethiopia Yirgacheffe  •  Panama Geisha  •  Gayo Reserve', 88, 368);

  // Bottom bar widget
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fillRect(88, 434, 480, 56);
  ctx.fillStyle = '#FFD29D';
  ctx.font = '600 16px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('NOW PLAYING  —  LO-FI JAZZ & ESPRESSO AMBIENCE', 110, 468);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Minimalist framed coffee art texture for shelf photo frames
 */
export function createArtFrameTexture(variant = 0) {
  const size = 256;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = variant === 0 ? '#EFEAE2' : '#E7E2DA';
  ctx.fillRect(0, 0, size, size);

  if (variant === 0) {
    ctx.fillStyle = '#4A3528';
    ctx.beginPath();
    ctx.arc(128, 118, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#C69C72';
    ctx.beginPath();
    ctx.arc(154, 148, 36, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#2B2623';
    ctx.lineWidth = 4;
    ctx.strokeRect(52, 46, 152, 164);
    ctx.fillStyle = '#6E6863';
    ctx.fillRect(76, 128, 104, 62);
    ctx.fillStyle = '#B87A4B';
    ctx.beginPath();
    ctx.arc(128, 92, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Dimension badge sprite texture for 3D Room Measurements
 */
export function createMeasurementLabelTexture(text) {
  const canvas = createCanvas(384, 96);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(18, 18, 20, 0.82)';
  ctx.beginPath();
  ctx.roundRect(12, 14, 360, 68, 34);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 210, 157, 0.65)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#FFF5E8';
  ctx.font = '600 32px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 192, 49);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
