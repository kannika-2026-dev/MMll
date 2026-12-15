import * as THREE from 'three';

export interface SignTextureOptions {
  width?: number;
  height?: number;
  bgColor: string;
  borderColor?: string;
  lines: Array<{
    text: string;
    color: string;
    fontSize: number;
    fontWeight?: string;
  }>;
}

/**
 * Creates a crisp CanvasTexture with Thai signboard text (no external image assets).
 */
export function createThaiSignTexture({
  width = 512,
  height = 192,
  bgColor,
  borderColor,
  lines,
}: SignTextureOptions): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, width, height);

    if (borderColor) {
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = Math.max(8, Math.round(height * 0.055));
      const inset = ctx.lineWidth / 2 + 4;
      ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
    }

    // Subtle wood/panel grain lines for visual richness
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    for (let y = 12; y < height; y += 22) {
      ctx.fillRect(0, y, width, 3);
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const totalHeight = lines.reduce((acc, l) => acc + l.fontSize * 1.25, 0);
    let currentY = (height - totalHeight) / 2;

    for (const line of lines) {
      const weight = line.fontWeight ?? '700';
      ctx.font = `${weight} ${line.fontSize}px "Prompt", "IBM Plex Sans Thai", "Noto Sans Thai", sans-serif`;
      const centerY = currentY + (line.fontSize * 1.25) / 2;

      // Soft drop shadow for high contrast
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillText(line.text, width / 2 + 2, centerY + 2, width - 36);

      ctx.fillStyle = line.color;
      ctx.fillText(line.text, width / 2, centerY, width - 36);
      currentY += line.fontSize * 1.25;
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a subtle procedural grass/soil micro-variation texture for ground richness.
 */
export function createMeadowNoiseTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#6ec25a';
    ctx.fillRect(0, 0, size, size);

    // Deterministic pseudo-random patches so ground feels lively and low-poly warm
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < 420; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 3 + rand() * 14;
      ctx.fillStyle =
        rand() > 0.5 ? 'rgba(130, 212, 92, 0.24)' : 'rgba(78, 165, 68, 0.18)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.needsUpdate = true;
  return tex;
}
