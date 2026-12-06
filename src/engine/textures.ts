import * as THREE from 'three';

const textureCache = new Map<string, THREE.CanvasTexture>();
let maxAnisotropy = 4;

export function setTextureMaxAnisotropy(value: number) {
  maxAnisotropy = Math.max(1, value);
}

function makeCanvasTexture(
  key: string,
  size: number,
  draw: (ctx: CanvasRenderingContext2D, s: number) => void,
  repeatX = 1,
  repeatY = 1,
  pixelated = false,
): THREE.CanvasTexture {
  const cached = textureCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    draw(ctx, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (pixelated) {
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
  } else {
    tex.anisotropy = maxAnisotropy;
  }
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getTigerTexture(baseHex = '#e87a24'): THREE.CanvasTexture {
  return makeCanvasTexture(`tiger_${baseHex}`, 256, (ctx, s) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#1b1613';
    for (let i = 0; i < 14; i++) {
      const x = (i / 14) * s;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.quadraticCurveTo(x + 10, s * 0.35, x - 4, s * 0.55);
      ctx.quadraticCurveTo(x + 8, s * 0.78, x + 2, s);
      ctx.lineTo(x + 11, s);
      ctx.quadraticCurveTo(x + 17, s * 0.75, x + 6, s * 0.52);
      ctx.quadraticCurveTo(x + 18, s * 0.32, x + 9, 0);
      ctx.closePath();
      ctx.fill();
    }
  });
}

export function getZebraTexture(): THREE.CanvasTexture {
  return makeCanvasTexture('zebra_stripes', 256, (ctx, s) => {
    ctx.fillStyle = '#f5f5f4';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#1c1917';
    for (let i = 0; i < 16; i++) {
      const y = (i / 16) * s;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(s * 0.3, y + 10, s * 0.6, y - 10, s, y + 4);
      ctx.lineTo(s, y + 12);
      ctx.bezierCurveTo(s * 0.6, y - 2, s * 0.3, y + 18, 0, y + 9);
      ctx.closePath();
      ctx.fill();
    }
  });
}

export function getGiraffeTexture(baseHex = '#e6b84c'): THREE.CanvasTexture {
  return makeCanvasTexture(`giraffe_${baseHex}`, 256, (ctx, s) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#7c471c';
    const cells = 7;
    const step = s / cells;
    for (let gx = 0; gx < cells; gx++) {
      for (let gy = 0; gy < cells; gy++) {
        const cx = (gx + 0.5) * step + Math.sin(gx * 3.1 + gy) * 6;
        const cy = (gy + 0.5) * step + Math.cos(gy * 2.7 + gx) * 6;
        ctx.beginPath();
        for (let a = 0; a < 6; a++) {
          const ang = (a / 6) * Math.PI * 2;
          const rad = step * (0.31 + 0.08 * Math.sin(a * 2 + gx + gy));
          const px = cx + Math.cos(ang) * rad;
          const py = cy + Math.sin(ang) * rad;
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      }
    }
  });
}

export function getCowTexture(): THREE.CanvasTexture {
  return makeCanvasTexture('cow_patches', 256, (ctx, s) => {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#262626';
    const blobs = [
      [50, 60, 42],
      [175, 45, 36],
      [120, 145, 50],
      [42, 200, 34],
      [210, 195, 44],
    ];
    for (const [cx, cy, r] of blobs) {
      ctx.beginPath();
      for (let a = 0; a < 10; a++) {
        const ang = (a / 10) * Math.PI * 2;
        const rad = r * (0.78 + 0.28 * Math.sin(a * 2.4 + cx));
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }
  });
}

export function getDeerSpotsTexture(baseHex = '#a66b3d'): THREE.CanvasTexture {
  return makeCanvasTexture(`deer_${baseHex}`, 256, (ctx, s) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#f5e8d0';
    for (let i = 0; i < 24; i++) {
      const x = ((i * 53) % (s - 20)) + 10;
      const y = ((i * 97) % (s - 20)) + 10;
      ctx.beginPath();
      ctx.arc(x, y, 4 + (i % 3) * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function getTurtleShellTexture(): THREE.CanvasTexture {
  return makeCanvasTexture('turtle_shell', 256, (ctx, s) => {
    ctx.fillStyle = '#5c4324';
    ctx.fillRect(0, 0, s, s);
    const step = 48;
    for (let y = 0; y < s + step; y += step * 0.85) {
      for (let x = 0; x < s + step; x += step) {
        const ox = ((Math.round(y / (step * 0.85)) % 2) * step) / 2;
        ctx.fillStyle = '#73582f';
        ctx.strokeStyle = '#382714';
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (let a = 0; a < 6; a++) {
          const ang = (a / 6) * Math.PI * 2 + Math.PI / 6;
          const px = x + ox + Math.cos(ang) * 20;
          const py = y + Math.sin(ang) * 20;
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
  });
}

export function getBarkTexture(baseHex = '#6b4423'): THREE.CanvasTexture {
  return makeCanvasTexture(
    `bark_${baseHex}`,
    256,
    (ctx, s) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 65; i++) {
        const x = (i * 37) % s;
        const w = 3 + (i % 6);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(30,15,5,0.28)' : 'rgba(180,130,85,0.16)';
        ctx.fillRect(x, 0, w, s);
      }
    },
    2,
    2,
  );
}

export function getGrassGroundTexture(
  primary = '#4f8f3d',
  secondary = '#427c32',
): THREE.CanvasTexture {
  return makeCanvasTexture(
    `grass_${primary}_${secondary}`,
    512,
    (ctx, s) => {
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 650; i++) {
        const x = (i * 137) % s;
        const y = (i * 223) % s;
        const r = 6 + (i % 14);
        ctx.fillStyle = i % 3 === 0 ? secondary : 'rgba(126, 200, 80, 0.22)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    10,
    10,
  );
}

export function getSandTexture(primary = '#dcb879'): THREE.CanvasTexture {
  return makeCanvasTexture(
    `sand_${primary}`,
    512,
    (ctx, s) => {
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 14) {
        ctx.strokeStyle = 'rgba(180, 130, 65, 0.22)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(s * 0.33, y + 6, s * 0.66, y - 6, s, y);
        ctx.stroke();
      }
    },
    8,
    8,
  );
}

export function getWaterTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    'water_ripples',
    256,
    (ctx, s) => {
      ctx.fillStyle = '#1e88c9';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 24; i++) {
        const y = (i / 24) * s;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(186, 230, 253, 0.4)' : 'rgba(56, 189, 248, 0.35)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(s * 0.25, y + 8, s * 0.75, y - 8, s, y);
        ctx.stroke();
      }
    },
    3,
    6,
  );
}

export function getAwningTexture(colorA = '#dc2626', colorB = '#fef3c7'): THREE.CanvasTexture {
  return makeCanvasTexture(`awning_${colorA}_${colorB}`, 256, (ctx, s) => {
    const stripes = 8;
    const w = s / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
      ctx.fillRect(i * w, 0, w, s);
    }
  });
}

export function getButterflyWingTexture(): THREE.CanvasTexture {
  return makeCanvasTexture('butterfly_wing', 256, (ctx, s) => {
    ctx.fillStyle = '#f97316';
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 14;
    ctx.strokeRect(8, 8, s - 16, s - 16);
    ctx.lineWidth = 6;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(0, s * 0.5);
      ctx.lineTo(s, (i / 5) * s);
      ctx.stroke();
    }
    ctx.fillStyle = '#fef3c7';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(s - 22, 22 + i * 40, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function getDinoScalesTexture(
  baseHex = '#4d7c3f',
  spotHex = '#2f4f27',
): THREE.CanvasTexture {
  return makeCanvasTexture(`dino_${baseHex}_${spotHex}`, 256, (ctx, s) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, s, s);

    // Subtle organic mottled blotches & stripes
    ctx.fillStyle = spotHex;
    for (let i = 0; i < 18; i++) {
      const cx = ((i * 57) % (s - 24)) + 12;
      const cy = ((i * 89) % (s - 24)) + 12;
      const rx = 10 + (i % 4) * 5;
      const ry = 6 + (i % 3) * 4;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, (i % 5) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fine pebble scale stippling
    ctx.globalAlpha = 0.22;
    const step = 16;
    for (let y = 0; y < s; y += step) {
      for (let x = 0; x < s; x += step) {
        const ox = ((y / step) % 2) * (step * 0.5);
        ctx.strokeStyle = '#141e12';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x + ox, y, 5.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  });
}

export function getModernFacadeTexture(
  glassTint = '#38bdf8',
  frameHex = '#334155',
  cols = 6,
  rows = 10,
): THREE.CanvasTexture {
  return makeCanvasTexture(
    `facade_${glassTint}_${frameHex}_${cols}_${rows}`,
    512,
    (ctx, s) => {
      // Spandrel & aluminum mullion background
      ctx.fillStyle = frameHex;
      ctx.fillRect(0, 0, s, s);

      const cellW = s / cols;
      const cellH = s / rows;
      const padX = Math.max(4, cellW * 0.12);
      const padY = Math.max(4, cellH * 0.16);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * cellW + padX * 0.5;
          const y = r * cellH + padY * 0.5;
          const w = cellW - padX;
          const h = cellH - padY;

          // Mix of cool sky-reflective glass and warm lit interior offices/apartments
          const seed = (r * 13 + c * 29) % 11;
          const grad = ctx.createLinearGradient(x, y, x, y + h);
          if (seed < 3) {
            grad.addColorStop(0, '#fef08a');
            grad.addColorStop(1, '#f59e0b');
          } else if (seed < 5) {
            grad.addColorStop(0, '#bae6fd');
            grad.addColorStop(1, glassTint);
          } else {
            grad.addColorStop(0, glassTint);
            grad.addColorStop(1, '#0f172a');
          }
          ctx.fillStyle = grad;
          ctx.fillRect(x, y, w, h);

          // Subtle diagonal sky specular reflection streak
          ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
          ctx.beginPath();
          ctx.moveTo(x + w * 0.15, y);
          ctx.lineTo(x + w * 0.45, y);
          ctx.lineTo(x + w * 0.2, y + h);
          ctx.lineTo(x, y + h);
          ctx.closePath();
          ctx.fill();

          // Subtle interior venetian blind top band
          ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
          ctx.fillRect(x, y, w, h * 0.22);
        }
      }
    },
    1,
    1,
  );
}

export function getHelipadTexture(): THREE.CanvasTexture {
  return makeCanvasTexture('helipad_pad', 256, (ctx, s) => {
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, s * 0.38, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(s * 0.32, s * 0.26, 22, s * 0.48);
    ctx.fillRect(s * 0.68 - 22, s * 0.26, 22, s * 0.48);
    ctx.fillRect(s * 0.32, s * 0.46, s * 0.36, 22);
  });
}

export type PlanetTextureKind = 'earth' | 'mars' | 'jupiter' | 'saturn' | 'neptune';

export function getPlanetTexture(kind: PlanetTextureKind): THREE.CanvasTexture {
  return makeCanvasTexture(`planet_${kind}`, 512, (ctx, s) => {
    if (kind === 'earth') {
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(0, 0, s, s);
      // Continents
      const landmasses: [number, number, number, number, string][] = [
        [130, 180, 68, 52, '#3f8f43'],
        [185, 290, 42, 62, '#4d9c4b'],
        [320, 155, 82, 55, '#3d8b40'],
        [375, 260, 56, 48, '#65a30d'],
        [430, 355, 44, 34, '#ca8a04'],
      ];
      landmasses.forEach(([cx, cy, rx, ry, col]) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        for (let a = 0; a < 12; a++) {
          const ang = (a / 12) * Math.PI * 2;
          const wobble = 0.72 + 0.35 * Math.sin(a * 2.5 + cx * 0.05);
          const px = cx + Math.cos(ang) * rx * wobble;
          const py = cy + Math.sin(ang) * ry * wobble;
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      });
      // Polar ice caps
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, s, 34);
      ctx.fillRect(0, s - 34, s, 34);
      // Swirling cloud wisps
      ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
      for (let i = 0; i < 16; i++) {
        const y = 45 + ((i * 29) % (s - 90));
        const x = (i * 97) % s;
        ctx.beginPath();
        ctx.ellipse(x, y, 52 + (i % 3) * 18, 10, 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (kind === 'mars') {
      ctx.fillStyle = '#c2410c';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 24; i++) {
        const cx = (i * 73) % s;
        const cy = 36 + ((i * 59) % (s - 72));
        const r = 10 + (i % 5) * 8;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(124, 45, 18, 0.45)' : 'rgba(251, 146, 60, 0.3)';
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(0, 0, s, 22);
      ctx.fillRect(0, s - 22, s, 22);
    } else if (kind === 'jupiter') {
      const bands = ['#d97706', '#fef3c7', '#b45309', '#fde68a', '#92400e', '#f59e0b', '#fef3c7', '#78350f'];
      const bandH = s / bands.length;
      bands.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(0, i * bandH, s, bandH + 2);
      });
      // Atmospheric turbulence waves
      for (let i = 0; i < 14; i++) {
        const y = (i / 14) * s;
        ctx.strokeStyle = 'rgba(255, 247, 237, 0.35)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(s * 0.33, y + 10, s * 0.66, y - 10, s, y);
        ctx.stroke();
      }
      // Great Red Spot
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.ellipse(s * 0.62, s * 0.64, 46, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fed7aa';
      ctx.lineWidth = 4;
      ctx.stroke();
    } else if (kind === 'saturn') {
      const bands = ['#fef3c7', '#e7c98f', '#d4a359', '#fde68a', '#c9974c', '#fef9c3'];
      const bandH = s / bands.length;
      bands.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(0, i * bandH, s, bandH + 2);
      });
    } else {
      // Neptune
      const grad = ctx.createLinearGradient(0, 0, 0, s);
      grad.addColorStop(0, '#1e3a8a');
      grad.addColorStop(0.5, '#0284c7');
      grad.addColorStop(1, '#1d4ed8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = 'rgba(186, 230, 253, 0.32)';
      for (let i = 0; i < 10; i++) {
        ctx.fillRect(0, 40 + i * 44, s, 8 + (i % 3) * 4);
      }
    }
  });
}

export function getSaturnRingTexture(): THREE.CanvasTexture {
  return makeCanvasTexture('saturn_rings', 256, (ctx, s) => {
    const cx = s / 2;
    const cy = s / 2;
    ctx.clearRect(0, 0, s, s);
    const rings: [number, number, string][] = [
      [s * 0.46, 14, 'rgba(245, 222, 179, 0.85)'],
      [s * 0.39, 12, 'rgba(214, 180, 124, 0.72)'],
      [s * 0.33, 8, 'rgba(254, 243, 199, 0.65)'],
      [s * 0.27, 6, 'rgba(180, 148, 100, 0.42)'],
    ];
    rings.forEach(([r, lw, col]) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });
  });
}

export function getDeepSpaceGroundTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    'deep_space_ground',
    512,
    (ctx, s) => {
      ctx.fillStyle = '#030712';
      ctx.fillRect(0, 0, s, s);
      // Subtle nebula glow patches
      const g1 = ctx.createRadialGradient(s * 0.3, s * 0.35, 10, s * 0.3, s * 0.35, 180);
      g1.addColorStop(0, 'rgba(99, 102, 241, 0.16)');
      g1.addColorStop(1, 'rgba(3, 7, 18, 0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, s, s);

      const g2 = ctx.createRadialGradient(s * 0.72, s * 0.68, 10, s * 0.72, s * 0.68, 160);
      g2.addColorStop(0, 'rgba(236, 72, 153, 0.12)');
      g2.addColorStop(1, 'rgba(3, 7, 18, 0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, s, s);

      // Stars
      for (let i = 0; i < 160; i++) {
        const x = (i * 173) % s;
        const y = (i * 257) % s;
        const r = i % 7 === 0 ? 2.1 : 1.1;
        ctx.fillStyle = i % 5 === 0 ? '#bae6fd' : '#f8fafc';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    6,
    6,
  );
}

export function getRobloxFaceTexture(
  skinHex = '#facc15',
  style: 'classic' | 'cool' | 'builder' = 'classic',
): THREE.CanvasTexture {
  return makeCanvasTexture(`roblox_face_${skinHex}_${style}`, 128, (ctx, s) => {
    ctx.fillStyle = skinHex;
    ctx.fillRect(0, 0, s, s);

    // Glossy oval eyes
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(s * 0.36, s * 0.44, 6.5, 9.5, 0, 0, Math.PI * 2);
    ctx.ellipse(s * 0.64, s * 0.44, 6.5, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eye catchlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(s * 0.34, s * 0.41, 2.3, 0, Math.PI * 2);
    ctx.arc(s * 0.62, s * 0.41, 2.3, 0, Math.PI * 2);
    ctx.fill();

    if (style === 'cool') {
      // Confident smirk + brows
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s * 0.28, s * 0.3);
      ctx.lineTo(s * 0.44, s * 0.33);
      ctx.moveTo(s * 0.56, s * 0.33);
      ctx.lineTo(s * 0.72, s * 0.29);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(s * 0.36, s * 0.66);
      ctx.quadraticCurveTo(s * 0.52, s * 0.74, s * 0.68, s * 0.61);
      ctx.stroke();
    } else {
      // Classic friendly smile
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(s * 0.5, s * 0.54, 18, 0.22 * Math.PI, 0.78 * Math.PI);
      ctx.stroke();
    }
  });
}

export type PixelMobKind = 'miner' | 'ranger' | 'creeper' | 'enderman' | 'zombie';

export function getPixelFaceTexture(kind: PixelMobKind): THREE.CanvasTexture {
  return makeCanvasTexture(
    `pixel_face_${kind}`,
    8,
    (ctx) => {
      const px = (x: number, y: number, w: number, h: number, col: string) => {
        ctx.fillStyle = col;
        ctx.fillRect(x, y, w, h);
      };
      if (kind === 'miner') {
        px(0, 0, 8, 8, '#d49a6a');
        px(0, 0, 8, 2, '#3e2723'); // hair top
        px(0, 2, 1, 1, '#3e2723');
        px(7, 2, 1, 1, '#3e2723');
        px(1, 4, 1, 1, '#ffffff');
        px(2, 4, 1, 1, '#3b82f6');
        px(5, 4, 1, 1, '#3b82f6');
        px(6, 4, 1, 1, '#ffffff');
        px(3, 5, 2, 1, '#b97a52'); // nose
        px(2, 6, 4, 2, '#5c3a21'); // beard
        px(3, 6, 2, 1, '#d9987b'); // mouth
      } else if (kind === 'ranger') {
        px(0, 0, 8, 8, '#f0c4a0');
        px(0, 0, 8, 2, '#ea580c'); // ginger hair
        px(0, 2, 2, 2, '#ea580c');
        px(7, 2, 1, 1, '#ea580c');
        px(1, 4, 1, 1, '#ffffff');
        px(2, 4, 1, 1, '#16a34a');
        px(5, 4, 1, 1, '#16a34a');
        px(6, 4, 1, 1, '#ffffff');
        px(3, 6, 2, 1, '#be6a58');
      } else if (kind === 'creeper') {
        const greens = ['#4ade80', '#22c55e', '#16a34a', '#86efac'];
        for (let y = 0; y < 8; y++) {
          for (let x = 0; x < 8; x++) {
            px(x, y, 1, 1, greens[(x * 5 + y * 3) % greens.length]);
          }
        }
        px(1, 2, 2, 2, '#09090b'); // left eye
        px(5, 2, 2, 2, '#09090b'); // right eye
        px(3, 4, 2, 1, '#09090b'); // nose bridge
        px(2, 5, 4, 2, '#09090b'); // frown block
        px(2, 7, 1, 1, '#09090b');
        px(5, 7, 1, 1, '#09090b');
      } else if (kind === 'enderman') {
        px(0, 0, 8, 8, '#09090b');
        px(1, 1, 2, 1, '#18181b');
        px(5, 6, 2, 1, '#18181b');
        px(1, 4, 1, 1, '#f0abfc'); // glowing purple eyes
        px(2, 4, 1, 1, '#d946ef');
        px(5, 4, 1, 1, '#d946ef');
        px(6, 4, 1, 1, '#f0abfc');
      } else {
        // zombie
        px(0, 0, 8, 8, '#4d7c0f');
        px(1, 1, 2, 1, '#3f6212');
        px(5, 2, 2, 1, '#65a30d');
        px(1, 4, 2, 1, '#09090b');
        px(5, 4, 2, 1, '#09090b');
        px(3, 5, 2, 1, '#365314');
        px(2, 6, 4, 1, '#1e293b');
      }
    },
    1,
    1,
    true,
  );
}

export function getPixelCamoTexture(
  palette = ['#4ade80', '#22c55e', '#16a34a', '#15803d'],
): THREE.CanvasTexture {
  return makeCanvasTexture(
    `pixel_camo_${palette.join('_')}`,
    8,
    (ctx) => {
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          ctx.fillStyle = palette[(x * 7 + y * 11) % palette.length];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    },
    1,
    1,
    true,
  );
}

export function getPortalVortexTexture(): THREE.CanvasTexture {
  return makeCanvasTexture('portal_vortex', 256, (ctx, s) => {
    const cx = s / 2;
    const cy = s / 2;
    const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, s * 0.5);
    g.addColorStop(0, '#f0abfc');
    g.addColorStop(0.45, '#9333ea');
    g.addColorStop(0.85, '#4c1d95');
    g.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    for (let r = 20; r < s * 0.48; r += 18) {
      ctx.strokeStyle = 'rgba(232, 121, 249, 0.45)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 1.5);
      ctx.stroke();
    }
  });
}

export function getRobloxStudTexture(
  baseHex = '#22c55e',
  repeatX = 4,
  repeatY = 4,
): THREE.CanvasTexture {
  return makeCanvasTexture(
    `roblox_stud_${baseHex}_${repeatX}_${repeatY}`,
    128,
    (ctx, s) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, s, s);
      const cell = s / 4;
      for (let gy = 0; gy < 4; gy++) {
        for (let gx = 0; gx < 4; gx++) {
          const cx = (gx + 0.5) * cell;
          const cy = (gy + 0.5) * cell;
          ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
          ctx.beginPath();
          ctx.arc(cx + 1.5, cy + 2, cell * 0.27, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
          ctx.beginPath();
          ctx.arc(cx - 1, cy - 1, cell * 0.25, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = baseHex;
          ctx.beginPath();
          ctx.arc(cx, cy, cell * 0.23, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
    repeatX,
    repeatY,
  );
}

export function getRobloxSpawnTexture(): THREE.CanvasTexture {
  return makeCanvasTexture('roblox_spawn_decal', 256, (ctx, s) => {
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, s - 20, s - 20);

    const cx = s / 2;
    const cy = s / 2;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.29, 0, Math.PI * 2);
    ctx.stroke();

    // Sunburst rays
    ctx.fillStyle = '#e0f2fe';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.fillRect(-5, -s * 0.23, 10, s * 0.11);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.1, 0, Math.PI * 2);
    ctx.fill();
  });
}

export type VoxelBlockKind =
  | 'grass_top'
  | 'grass_side'
  | 'dirt'
  | 'stone'
  | 'cobble'
  | 'oak_bark'
  | 'oak_leaves'
  | 'cherry_leaves'
  | 'planks'
  | 'obsidian'
  | 'diamond_ore'
  | 'sand'
  | 'water'
  | 'snow_top'
  | 'snow_side';

export function getVoxelBlockTexture(
  kind: VoxelBlockKind,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  return makeCanvasTexture(
    `voxel_blk_${kind}_${repeatX}_${repeatY}`,
    16,
    (ctx) => {
      const px = (x: number, y: number, w: number, h: number, col: string) => {
        ctx.fillStyle = col;
        ctx.fillRect(x, y, w, h);
      };
      const noiseGrid = (palette: string[]) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            px(x, y, 1, 1, palette[(x * 7 + y * 13 + x * y) % palette.length]);
          }
        }
      };

      if (kind === 'grass_top') {
        noiseGrid(['#4d9e36', '#5cb340', '#3f8a2b', '#67c24a']);
      } else if (kind === 'dirt') {
        noiseGrid(['#7c5334', '#6b4528', '#8b5e3c', '#5c3b22']);
      } else if (kind === 'grass_side') {
        noiseGrid(['#7c5334', '#6b4528', '#8b5e3c', '#5c3b22']);
        for (let x = 0; x < 16; x++) {
          const drop = 3 + ((x * 5) % 4);
          for (let y = 0; y < drop; y++) {
            px(x, y, 1, 1, y === drop - 1 ? '#3f8a2b' : '#5cb340');
          }
        }
      } else if (kind === 'snow_top') {
        noiseGrid(['#f8fafc', '#f1f5f9', '#e2e8f0', '#ffffff']);
      } else if (kind === 'snow_side') {
        noiseGrid(['#7c5334', '#6b4528', '#8b5e3c', '#5c3b22']);
        for (let x = 0; x < 16; x++) {
          const drop = 3 + ((x * 3) % 3);
          for (let y = 0; y < drop; y++) {
            px(x, y, 1, 1, y === drop - 1 ? '#cbd5e1' : '#f8fafc');
          }
        }
      } else if (kind === 'stone') {
        noiseGrid(['#78716c', '#6b7280', '#8b8580', '#57534e']);
      } else if (kind === 'cobble') {
        noiseGrid(['#57534e', '#78716c', '#9ca3af', '#44403c']);
        px(0, 4, 16, 1, '#3f3f46');
        px(0, 11, 16, 1, '#3f3f46');
        px(6, 0, 1, 5, '#3f3f46');
        px(11, 5, 1, 6, '#3f3f46');
      } else if (kind === 'oak_bark') {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            px(x, y, 1, 1, x % 3 === 0 ? '#452c17' : x % 2 === 0 ? '#5c3c22' : '#6e492a');
          }
        }
      } else if (kind === 'oak_leaves') {
        noiseGrid(['#2f7a29', '#3f9938', '#235e1e', '#4eb346']);
      } else if (kind === 'cherry_leaves') {
        noiseGrid(['#f9a8d4', '#f472b6', '#fbcfe8', '#ec4899']);
      } else if (kind === 'planks') {
        noiseGrid(['#b47d46', '#9e6a37', '#c48d54']);
        for (let y = 0; y < 16; y += 4) px(0, y, 16, 1, '#6b4423');
      } else if (kind === 'obsidian') {
        noiseGrid(['#1e1b4b', '#0f0720', '#312e81', '#09090b']);
      } else if (kind === 'diamond_ore') {
        noiseGrid(['#78716c', '#6b7280', '#57534e']);
        px(3, 3, 3, 2, '#22d3ee');
        px(10, 5, 2, 3, '#38bdf8');
        px(5, 10, 3, 2, '#67e8f9');
        px(11, 12, 2, 2, '#22d3ee');
      } else if (kind === 'sand') {
        noiseGrid(['#fde68a', '#e9d282', '#dcc06e', '#fef08a']);
      } else {
        // water
        noiseGrid(['#0284c7', '#0ea5e9', '#38bdf8', '#0369a1']);
      }
    },
    repeatX,
    repeatY,
    true,
  );
}

export type RobloxExpression =
  | 'classic'
  | 'cool'
  | 'happy'
  | 'wink'
  | 'angry'
  | 'visor'
  | 'cyber'
  | 'skeleton'
  | 'mask'
  | 'vampire'
  | 'cat'
  | 'beard';

export function getDynamicRobloxFaceTexture(
  skinHex = '#facc15',
  expr: RobloxExpression = 'classic',
): THREE.CanvasTexture {
  return makeCanvasTexture(`rblx_face_${skinHex}_${expr}`, 128, (ctx, s) => {
    ctx.fillStyle = skinHex;
    ctx.fillRect(0, 0, s, s);

    if (expr === 'visor' || expr === 'cyber') {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(s * 0.14, s * 0.3, s * 0.72, s * 0.28);
      ctx.fillStyle = expr === 'cyber' ? '#22d3ee' : '#38bdf8';
      ctx.fillRect(s * 0.18, s * 0.35, s * 0.64, s * 0.14);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(s * 0.36, s * 0.72);
      ctx.lineTo(s * 0.64, s * 0.72);
      ctx.stroke();
      return;
    }

    if (expr === 'mask') {
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, s, s * 0.32);
      ctx.fillRect(0, s * 0.56, s, s * 0.44);
    }

    // Eyes
    ctx.fillStyle = expr === 'vampire' ? '#dc2626' : '#0f172a';
    if (expr === 'wink') {
      ctx.beginPath();
      ctx.ellipse(s * 0.36, s * 0.44, 6.5, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(s * 0.64, s * 0.46, 8, Math.PI, 0);
      ctx.stroke();
    } else if (expr === 'skeleton') {
      ctx.beginPath();
      ctx.arc(s * 0.34, s * 0.42, 11, 0, Math.PI * 2);
      ctx.arc(s * 0.66, s * 0.42, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(s * 0.46, s * 0.54, s * 0.08, s * 0.09);
    } else {
      ctx.beginPath();
      ctx.ellipse(s * 0.36, s * 0.44, 6.5, 9.5, 0, 0, Math.PI * 2);
      ctx.ellipse(s * 0.64, s * 0.44, 6.5, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Catchlights
    if (expr !== 'skeleton') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s * 0.34, s * 0.41, 2.3, 0, Math.PI * 2);
      if (expr !== 'wink') ctx.arc(s * 0.62, s * 0.41, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Brows / Whiskers / Mouth
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    if (expr === 'angry') {
      ctx.beginPath();
      ctx.moveTo(s * 0.25, s * 0.3);
      ctx.lineTo(s * 0.45, s * 0.38);
      ctx.moveTo(s * 0.75, s * 0.3);
      ctx.lineTo(s * 0.55, s * 0.38);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 0.36, s * 0.72);
      ctx.quadraticCurveTo(s * 0.5, s * 0.62, s * 0.64, s * 0.72);
      ctx.stroke();
    } else if (expr === 'happy') {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(s * 0.5, s * 0.6, 17, 0, Math.PI);
      ctx.fill();
      ctx.stroke();
    } else if (expr === 'cat') {
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(s * 0.5, s * 0.54, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(s * 0.43, s * 0.62, 7, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.arc(s * 0.57, s * 0.62, 7, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    } else if (expr === 'skeleton') {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(s * 0.28, s * 0.7, s * 0.44, 6);
      for (let tx = 0.32; tx <= 0.66; tx += 0.085) {
        ctx.fillRect(s * tx, s * 0.66, 3, 14);
      }
    } else if (expr === 'vampire') {
      ctx.beginPath();
      ctx.arc(s * 0.5, s * 0.56, 16, 0.18 * Math.PI, 0.82 * Math.PI);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(s * 0.38, s * 0.67, 5, 8);
      ctx.fillRect(s * 0.58, s * 0.67, 5, 8);
    } else if (expr === 'cool') {
      ctx.beginPath();
      ctx.moveTo(s * 0.35, s * 0.66);
      ctx.quadraticCurveTo(s * 0.52, s * 0.74, s * 0.68, s * 0.61);
      ctx.stroke();
    } else if (expr === 'beard') {
      ctx.fillStyle = '#451a03';
      ctx.fillRect(s * 0.24, s * 0.62, s * 0.52, s * 0.32);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(s * 0.38, s * 0.67, s * 0.24, 5);
    } else if (expr !== 'mask') {
      ctx.beginPath();
      ctx.arc(s * 0.5, s * 0.54, 18, 0.22 * Math.PI, 0.78 * Math.PI);
      ctx.stroke();
    }
  });
}

export interface PixelFaceSpec {
  key: string;
  skin: string;
  hair?: string;
  hairStyle?: 'short' | 'bangs' | 'bandana' | 'bald' | 'visor' | 'villager' | 'skull' | 'animal' | 'warden';
  eyeColor: string;
  sclera?: string;
  beard?: string;
  mouth?: string;
}

export function getDynamicPixelFaceTexture(spec: PixelFaceSpec): THREE.CanvasTexture {
  return makeCanvasTexture(
    `px_face_${spec.key}`,
    8,
    (ctx) => {
      const px = (x: number, y: number, w: number, h: number, col: string) => {
        ctx.fillStyle = col;
        ctx.fillRect(x, y, w, h);
      };
      px(0, 0, 8, 8, spec.skin);

      const hs = spec.hairStyle ?? 'short';
      const hair = spec.hair ?? '#3e2723';
      if (hs === 'short') {
        px(0, 0, 8, 2, hair);
        px(0, 2, 1, 1, hair);
        px(7, 2, 1, 1, hair);
      } else if (hs === 'bangs') {
        px(0, 0, 8, 2, hair);
        px(0, 2, 2, 2, hair);
        px(6, 2, 2, 1, hair);
      } else if (hs === 'bandana') {
        px(0, 0, 8, 3, hair);
      } else if (hs === 'visor') {
        px(0, 0, 8, 2, hair);
        px(1, 3, 6, 2, '#0f172a');
        px(2, 3, 4, 1, spec.eyeColor);
        return;
      } else if (hs === 'warden') {
        px(1, 1, 6, 2, spec.eyeColor);
        px(2, 4, 4, 3, '#0f172a');
        px(2, 5, 4, 1, spec.eyeColor);
        return;
      }

      // Eyes
      if (hs === 'skull') {
        px(1, 3, 2, 2, spec.eyeColor);
        px(5, 3, 2, 2, spec.eyeColor);
        px(3, 5, 2, 1, '#334155');
        px(1, 6, 6, 2, '#475569');
        px(2, 6, 1, 2, spec.skin);
        px(4, 6, 1, 2, spec.skin);
        px(6, 6, 1, 2, spec.skin);
        return;
      }

      if (spec.sclera) {
        px(1, 4, 1, 1, spec.sclera);
        px(2, 4, 1, 1, spec.eyeColor);
        px(5, 4, 1, 1, spec.eyeColor);
        px(6, 4, 1, 1, spec.sclera);
      } else {
        px(1, 4, 2, 1, spec.eyeColor);
        px(5, 4, 2, 1, spec.eyeColor);
      }

      if (hs === 'villager') {
        px(1, 3, 6, 1, '#451a03'); // unibrow
        px(3, 5, 2, 3, '#b97a52'); // classic villager nose
      } else if (hs === 'animal') {
        px(2, 5, 4, 2, spec.mouth ?? '#f472b6');
        px(2, 5, 1, 1, '#18181b');
        px(5, 5, 1, 1, '#18181b');
      } else {
        if (spec.beard) {
          px(2, 6, 4, 2, spec.beard);
        }
        px(3, 6, 2, 1, spec.mouth ?? '#b97a52');
      }
    },
    1,
    1,
    true,
  );
}

export function getStoryFaceTexture(kind: 'alex' | 'luna'): THREE.CanvasTexture {
  return makeCanvasTexture(`story_face_${kind}`, 128, (ctx, s) => {
    ctx.fillStyle = kind === 'alex' ? '#fcd5b5' : '#fbe1ce';
    ctx.fillRect(0, 0, s, s);

    if (kind === 'alex') {
      // Large expressive bright eyes + cheerful grin
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(s * 0.35, s * 0.43, 9, 13, 0, 0, Math.PI * 2);
      ctx.ellipse(s * 0.65, s * 0.43, 9, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(s * 0.35, s * 0.45, 5, 0, Math.PI * 2);
      ctx.arc(s * 0.65, s * 0.45, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s * 0.33, s * 0.39, 3.2, 0, Math.PI * 2);
      ctx.arc(s * 0.63, s * 0.39, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Open friendly smile with white teeth
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s * 0.5, s * 0.64, 18, 0.08 * Math.PI, 0.92 * Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.stroke();
    } else {
      // Luna: purple eyes + confident smirk
      ctx.fillStyle = '#3b0764';
      ctx.beginPath();
      ctx.ellipse(s * 0.35, s * 0.45, 8.5, 11.5, 0, 0, Math.PI * 2);
      ctx.ellipse(s * 0.65, s * 0.45, 8.5, 11.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.arc(s * 0.35, s * 0.46, 5.5, 0, Math.PI * 2);
      ctx.arc(s * 0.65, s * 0.46, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s * 0.33, s * 0.41, 2.8, 0, Math.PI * 2);
      ctx.arc(s * 0.63, s * 0.41, 2.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#7e22ce';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s * 0.38, s * 0.69);
      ctx.quadraticCurveTo(s * 0.52, s * 0.75, s * 0.65, s * 0.66);
      ctx.stroke();
    }
  });
}

export function getHoodCrossTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    'voxel_hood_x',
    16,
    (ctx) => {
      ctx.fillStyle = '#172554';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(0, 0, 16, 2);
      ctx.fillStyle = '#f8fafc';
      for (let i = 4; i <= 11; i++) {
        ctx.fillRect(i, i, 2, 2);
        ctx.fillRect(15 - i, i, 2, 2);
      }
    },
    1,
    1,
    true,
  );
}

export function getVoxelSunsetGroundTexture(
  repeatX = 44,
  repeatY = 44,
): THREE.CanvasTexture {
  return makeCanvasTexture(
    `voxel_sunset_ground_${repeatX}_${repeatY}`,
    16,
    (ctx) => {
      const palette = ['#4d9e36', '#5cb340', '#698f32', '#7c6534', '#4a8c32'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = palette[(x * 5 + y * 11 + x * y) % palette.length];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    },
    repeatX,
    repeatY,
    true,
  );
}




