import * as THREE from 'three';

const PIXEL = 16;

function createCanvas(w = PIXEL, h = PIXEL) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

function vary(val: number, amount: number, rand: () => number) {
  return Math.max(0, Math.min(255, val + (rand() - 0.5) * 2 * amount));
}

function makeTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  return tex;
}

export function grassTop(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(42);
  const base = { r: 85, g: 155, b: 40 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const v = 30;
      const isDark = rand() < 0.15;
      ctx.fillStyle = `rgb(${vary(base.r, v, rand)},${vary(base.g + (isDark ? -20 : 0), v, rand)},${vary(base.b, v, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  for (let i = 0; i < 6; i++) {
    const x = Math.floor(rand() * PIXEL);
    ctx.fillStyle = '#3a8a15';
    ctx.fillRect(x, 0, 1, 2);
  }
  return makeTexture(canvas);
}

export function grassSide(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(73);
  const dirt = { r: 134, g: 96, b: 67 };
  for (let y = 2; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(dirt.r, 20, rand)},${vary(dirt.g, 15, rand)},${vary(dirt.b, 15, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  const grass = { r: 85, g: 155, b: 40 };
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(grass.r, 25, rand)},${vary(grass.g, 25, rand)},${vary(grass.b, 15, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function dirtTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(11);
  const base = { r: 134, g: 96, b: 67 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const speck = rand() < 0.1;
      ctx.fillStyle = `rgb(${vary(base.r + (speck ? -30 : 0), 20, rand)},${vary(base.g, 15, rand)},${vary(base.b, 10, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function stoneTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(55);
  const base = { r: 125, g: 125, b: 125 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const crack = rand() < 0.05;
      const v = 25;
      ctx.fillStyle = `rgb(${vary(base.r + (crack ? -50 : 0), v, rand)},${vary(base.g + (crack ? -50 : 0), v, rand)},${vary(base.b + (crack ? -50 : 0), v, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  ctx.strokeStyle = 'rgba(60,60,60,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(3, 5); ctx.lineTo(7, 9); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, 2); ctx.lineTo(13, 6); ctx.stroke();
  return makeTexture(canvas);
}

export function sandTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(88);
  const base = { r: 220, g: 200, b: 140 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(base.r, 15, rand)},${vary(base.g, 15, rand)},${vary(base.b, 15, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function snowTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(99);
  const base = { r: 240, g: 245, b: 255 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(base.r, 10, rand)},${vary(base.g, 8, rand)},${vary(base.b, 8, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function logSide(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(22);
  const base = { r: 102, g: 81, b: 51 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const line = (x + Math.floor(rand() * 2)) % 4 < 1;
      ctx.fillStyle = `rgb(${vary(base.r + (line ? -20 : 0), 15, rand)},${vary(base.g + (line ? -15 : 0), 12, rand)},${vary(base.b, 10, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function logTop(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(33);
  const cx = PIXEL / 2, cy = PIXEL / 2;
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      const ring = Math.floor(dist) % 3 < 1;
      ctx.fillStyle = ring
        ? `rgb(${vary(80, 10, rand)},${vary(60, 8, rand)},${vary(40, 8, rand)})`
        : `rgb(${vary(120, 15, rand)},${vary(90, 12, rand)},${vary(60, 10, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function leavesTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(66);
  const base = { r: 50, g: 120, b: 30 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      if (rand() < 0.15) {
        ctx.fillStyle = 'rgba(0,0,0,0)';
      } else {
        ctx.fillStyle = `rgb(${vary(base.r, 20, rand)},${vary(base.g, 25, rand)},${vary(base.b, 15, rand)})`;
      }
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function waterTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(77);
  const base = { r: 30, g: 80, b: 200 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgba(${vary(base.r, 20, rand)},${vary(base.g, 20, rand)},${vary(base.b, 20, rand)},0.75)`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function gravelTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(44);
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const v = Math.floor(rand() * 80) + 100;
      ctx.fillStyle = `rgb(${v},${v - 5},${v - 8})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function coalOreTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(55);
  const base = { r: 125, g: 125, b: 125 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const v = 25;
      ctx.fillStyle = `rgb(${vary(base.r, v, rand)},${vary(base.g, v, rand)},${vary(base.b, v, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Coal veins
  for (let i = 0; i < 5; i++) {
    const px = Math.floor(rand() * PIXEL);
    const py = Math.floor(rand() * PIXEL);
    const size = Math.floor(rand() * 3) + 2;
    ctx.fillStyle = '#222233';
    ctx.fillRect(px, py, size, size);
  }
  return makeTexture(canvas);
}

export function ironOreTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(55);
  const base = { r: 125, g: 125, b: 125 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const v = 25;
      ctx.fillStyle = `rgb(${vary(base.r, v, rand)},${vary(base.g, v, rand)},${vary(base.b, v, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  for (let i = 0; i < 5; i++) {
    const px = Math.floor(rand() * PIXEL);
    const py = Math.floor(rand() * PIXEL);
    const size = Math.floor(rand() * 2) + 2;
    ctx.fillStyle = '#cc8855';
    ctx.fillRect(px, py, size, size);
  }
  return makeTexture(canvas);
}

export function cactusSideTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(77);
  const base = { r: 50, g: 130, b: 50 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const edge = x === 0 || x === PIXEL - 1;
      ctx.fillStyle = `rgb(${vary(base.r + (edge ? -10 : 0), 15, rand)},${vary(base.g + (edge ? -15 : 0), 20, rand)},${vary(base.b + (edge ? -10 : 0), 15, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function bedrockTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(100);
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const v = Math.floor(rand() * 40) + 20;
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export interface BlockTextures {
  grassTop: THREE.CanvasTexture;
  grassSide: THREE.CanvasTexture;
  dirt: THREE.CanvasTexture;
  stone: THREE.CanvasTexture;
  sand: THREE.CanvasTexture;
  snow: THREE.CanvasTexture;
  logSide: THREE.CanvasTexture;
  logTop: THREE.CanvasTexture;
  leaves: THREE.CanvasTexture;
  water: THREE.CanvasTexture;
  gravel: THREE.CanvasTexture;
  coalOre: THREE.CanvasTexture;
  ironOre: THREE.CanvasTexture;
  cactusSide: THREE.CanvasTexture;
  bedrock: THREE.CanvasTexture;
}

export function generateTextures(): BlockTextures {
  return {
    grassTop: grassTop(),
    grassSide: grassSide(),
    dirt: dirtTex(),
    stone: stoneTex(),
    sand: sandTex(),
    snow: snowTex(),
    logSide: logSide(),
    logTop: logTop(),
    leaves: leavesTex(),
    water: waterTex(),
    gravel: gravelTex(),
    coalOre: coalOreTex(),
    ironOre: ironOreTex(),
    cactusSide: cactusSideTex(),
    bedrock: bedrockTex(),
  };
}
