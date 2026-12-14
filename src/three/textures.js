import * as THREE from 'three';

const cache = new Map();

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

export function getSandstoneTexture(repeatX = 4, repeatY = 2) {
  const key = `sand_${repeatX}_${repeatY}`;
  if (cache.has(key)) return cache.get(key);

  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#c87e65';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle natural terracotta/ochre mineral grain
  for (let i = 0; i < 6000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const w = 2 + Math.random() * 14;
    const h = 1 + Math.random() * 4;
    ctx.fillStyle =
      Math.random() < 0.48
        ? `rgba(110, 44, 32, ${Math.random() * 0.14})`
        : `rgba(244, 204, 178, ${Math.random() * 0.12})`;
    ctx.fillRect(x, y, w, h);
  }

  // Ashlar stone courses
  const rows = 8;
  const rowH = 512 / rows;
  ctx.strokeStyle = 'rgba(72, 26, 18, 0.35)';
  ctx.lineWidth = 2;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();

    const offset = (r % 2) * 64;
    for (let x = offset; x < 512; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + rowH);
      ctx.stroke();
    }
  }

  // Subtle Jaipur white lime-plaster (araish) top frieze band
  ctx.strokeStyle = 'rgba(246, 232, 206, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, 504, 504);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  cache.set(key, tex);
  return tex;
}

export function getMarbleFloorTexture(repeatX = 6, repeatY = 8) {
  const key = `marble_${repeatX}_${repeatY}`;
  if (cache.has(key)) return cache.get(key);

  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#e7dccb';
  ctx.fillRect(0, 0, 512, 512);

  // Soft marble veining
  for (let i = 0; i < 48; i++) {
    ctx.strokeStyle =
      i % 2 === 0 ? 'rgba(176, 152, 128, 0.18)' : 'rgba(255, 252, 246, 0.35)';
    ctx.lineWidth = 1 + Math.random() * 2.5;
    ctx.beginPath();
    let x = Math.random() * 512;
    let y = Math.random() * 512;
    ctx.moveTo(x, y);
    for (let s = 0; s < 6; s++) {
      x += (Math.random() - 0.5) * 140;
      y += (Math.random() - 0.5) * 140;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Pietra dura square & diamond inlay grid
  const step = 128;
  for (let gx = 0; gx < 512; gx += step) {
    for (let gy = 0; gy < 512; gy += step) {
      ctx.strokeStyle = 'rgba(130, 88, 52, 0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(gx + 3, gy + 3, step - 6, step - 6);

      ctx.strokeStyle = 'rgba(201, 164, 92, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(gx + step / 2, gy + 14);
      ctx.lineTo(gx + step - 14, gy + step / 2);
      ctx.lineTo(gx + step / 2, gy + step - 14);
      ctx.lineTo(gx + 14, gy + step / 2);
      ctx.closePath();
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  cache.set(key, tex);
  return tex;
}

export function getJaliAlphaTexture(repeatX = 2, repeatY = 3) {
  const key = `jali_${repeatX}_${repeatY}`;
  if (cache.has(key)) return cache.get(key);

  const [c, ctx] = makeCanvas(256, 256);
  // White = opaque sandstone lattice, Black = open air aperture
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 256);

  const cell = 64;
  ctx.fillStyle = '#000000';
  for (let x = 0; x < 256; x += cell) {
    for (let y = 0; y < 256; y += cell) {
      const cx = x + cell / 2;
      const cy = y + cell / 2;
      // 8-pointed star / octagonal jaali cutout
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        const r = k % 2 === 0 ? cell * 0.36 : cell * 0.25;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      // Corner diamond eyelets
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.arc(x + cell, y, 7, 0, Math.PI * 2);
      ctx.arc(x, y + cell, 7, 0, Math.PI * 2);
      ctx.arc(x + cell, y + cell, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  cache.set(key, tex);
  return tex;
}

export function getFrescoTexture() {
  const key = 'fresco_main';
  if (cache.has(key)) return cache.get(key);

  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#6f232c';
  ctx.fillRect(0, 0, 512, 512);

  // Double gold & ivory ornamental border
  ctx.strokeStyle = '#d9b56c';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, 476, 476);
  ctx.strokeStyle = '#f3e3c3';
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 30, 452, 452);

  // Repeating botanical lotus motif inside panel
  const drawLotus = (cx, cy, scale) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    for (let i = -3; i <= 3; i++) {
      ctx.save();
      ctx.rotate(i * 0.24);
      ctx.fillStyle = i % 2 === 0 ? '#e3a583' : '#f3e3c3';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(16, -28, 0, -56);
      ctx.quadraticCurveTo(-16, -28, 0, 0);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#c9a45c';
    ctx.beginPath();
    ctx.arc(0, 6, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  for (let gx = 128; gx <= 384; gx += 128) {
    for (let gy = 140; gy <= 410; gy += 135) {
      drawLotus(gx, gy, 0.95);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

export function getCarpetTexture() {
  const key = 'carpet_royal';
  if (cache.has(key)) return cache.get(key);

  const [c, ctx] = makeCanvas(512, 1024);
  ctx.fillStyle = '#5e1322';
  ctx.fillRect(0, 0, 512, 1024);

  // Zari gold & ivory borders
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 18;
  ctx.strokeRect(24, 24, 464, 976);
  ctx.strokeStyle = '#f3e3c3';
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, 416, 928);

  // Central medallions
  for (let y = 180; y <= 840; y += 220) {
    ctx.save();
    ctx.translate(256, y);
    ctx.fillStyle = '#7e1e30';
    ctx.strokeStyle = '#d9b56c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6;
      const r = k % 2 === 0 ? 78 : 56;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#c9a45c';
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 3);
  cache.set(key, tex);
  return tex;
}

export function getGlowTexture() {
  if (cache.has('glow')) return cache.get('glow');
  const [c, ctx] = makeCanvas(64, 64);
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.3, 'rgba(255,220,160,0.45)');
  g.addColorStop(1, 'rgba(255,180,100,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  cache.set('glow', tex);
  return tex;
}

export function getSandstoneBumpTexture(repeatX = 4, repeatY = 2) {
  const key = `sand_bump_${repeatX}_${repeatY}`;
  if (cache.has(key)) return cache.get(key);

  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#9a9a9a';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = Math.random() < 0.5 ? 115 : 190;
    ctx.fillStyle = `rgba(${v}, ${v}, ${v}, 0.2)`;
    ctx.fillRect(x, y, 2 + Math.random() * 9, 1 + Math.random() * 3);
  }

  const rows = 8;
  const rowH = 512 / rows;
  ctx.strokeStyle = '#181818';
  ctx.lineWidth = 4;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
    const offset = (r % 2) * 64;
    for (let x = offset; x < 512; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + rowH);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  cache.set(key, tex);
  return tex;
}

export function getMarbleBumpTexture(repeatX = 6, repeatY = 8) {
  const key = `marble_bump_${repeatX}_${repeatY}`;
  if (cache.has(key)) return cache.get(key);

  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#c8c8c8';
  ctx.fillRect(0, 0, 512, 512);
  const step = 128;
  ctx.strokeStyle = '#383838';
  ctx.lineWidth = 3;
  for (let gx = 0; gx < 512; gx += step) {
    for (let gy = 0; gy < 512; gy += step) {
      ctx.strokeRect(gx + 3, gy + 3, step - 6, step - 6);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  cache.set(key, tex);
  return tex;
}
