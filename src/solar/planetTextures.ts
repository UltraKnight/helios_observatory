import * as THREE from 'three';
import type { PlanetTextureType } from '../data/solarSystemData';

function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function makePlanetTexture(
  type: PlanetTextureType,
  baseHex: string,
  maxAnisotropy: number,
  seed = 101
): THREE.CanvasTexture {
  const rng = createRng(seed);
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);

    if (type === 'sun') {
      const grad = ctx.createRadialGradient(w / 2, h / 2, 16, w / 2, h / 2, w / 2);
      grad.addColorStop(0, '#FFF8DF');
      grad.addColorStop(0.45, '#FDB813');
      grad.addColorStop(1, '#E86A17');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 420; i++) {
        ctx.fillStyle =
          i % 3 === 0 ? 'rgba(255, 248, 210, 0.24)' : 'rgba(215, 72, 12, 0.20)';
        ctx.beginPath();
        ctx.arc(rng() * w, rng() * h, 2 + rng() * 10, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (type === 'earth') {
      const ocean = ctx.createLinearGradient(0, 0, 0, h);
      ocean.addColorStop(0, '#1B497D');
      ocean.addColorStop(0.5, '#1D4E89');
      ocean.addColorStop(1, '#163D6B');
      ctx.fillStyle = ocean;
      ctx.fillRect(0, 0, w, h);

      // Continents
      for (let i = 0; i < 42; i++) {
        ctx.fillStyle = i % 4 === 0 ? '#508951' : '#367542';
        ctx.beginPath();
        ctx.ellipse(
          rng() * w,
          36 + rng() * (h - 72),
          14 + rng() * 44,
          10 + rng() * 24,
          rng() * Math.PI,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      // Subtle arid desert patches
      ctx.fillStyle = 'rgba(186, 164, 114, 0.45)';
      for (let i = 0; i < 16; i++) {
        ctx.beginPath();
        ctx.ellipse(
          rng() * w,
          60 + rng() * (h - 120),
          8 + rng() * 20,
          5 + rng() * 12,
          rng() * Math.PI,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      // Polar ice caps
      ctx.fillStyle = '#E8EEF2';
      ctx.fillRect(0, 0, w, 16);
      ctx.fillRect(0, h - 16, w, 16);
    } else if (type === 'jupiter' || type === 'saturn' || type === 'banded') {
      for (let y = 0; y < h; y += 6) {
        const bandTone =
          (y / 6) % 2 === 0 ? 'rgba(255, 250, 240, 0.16)' : 'rgba(65, 38, 16, 0.18)';
        ctx.fillStyle = bandTone;
        ctx.fillRect(0, y, w, 3 + rng() * 5);
      }

      if (type === 'jupiter') {
        // Turbulent equatorial wisps
        ctx.fillStyle = 'rgba(240, 215, 180, 0.22)';
        for (let i = 0; i < 36; i++) {
          ctx.fillRect(rng() * w, 40 + rng() * (h - 80), 28 + rng() * 70, 2 + rng() * 3);
        }
        // Great Red Spot
        ctx.fillStyle = '#B94A2C';
        ctx.beginPath();
        ctx.ellipse(320, 156, 30, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(245, 200, 165, 0.45)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    } else if (type === 'mars' || type === 'rocky') {
      for (let i = 0; i < 200; i++) {
        ctx.fillStyle =
          i % 2 === 0 ? 'rgba(15, 12, 10, 0.20)' : 'rgba(255, 230, 210, 0.12)';
        ctx.beginPath();
        ctx.arc(rng() * w, rng() * h, 1.5 + rng() * 9, 0, Math.PI * 2);
        ctx.fill();
      }
      if (type === 'mars') {
        // Dark basalt plains
        ctx.fillStyle = 'rgba(85, 34, 22, 0.28)';
        for (let i = 0; i < 14; i++) {
          ctx.beginPath();
          ctx.ellipse(
            rng() * w,
            40 + rng() * (h - 80),
            18 + rng() * 40,
            10 + rng() * 20,
            rng() * Math.PI,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
        // Polar ice caps
        ctx.fillStyle = '#F0ECE8';
        ctx.fillRect(0, 0, w, 12);
        ctx.fillRect(0, h - 12, w, 12);
      }
    } else {
      // Ice giants (Uranus / Neptune)
      for (let y = 0; y < h; y += 10) {
        ctx.fillStyle =
          (y / 10) % 2 === 0 ? 'rgba(255, 255, 255, 0.11)' : 'rgba(12, 26, 56, 0.14)';
        ctx.fillRect(0, y, w, 4 + rng() * 4);
      }
      if (type === 'neptune') {
        ctx.fillStyle = 'rgba(22, 42, 110, 0.45)';
        ctx.beginPath();
        ctx.ellipse(210, 146, 26, 13, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.max(1, maxAnisotropy);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

export function makeCloudTexture(maxAnisotropy: number, seed = 404): THREE.CanvasTexture {
  const rng = createRng(seed);
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < 95; i++) {
      ctx.fillStyle = `rgba(255, 255, 255, ${0.14 + rng() * 0.28})`;
      ctx.beginPath();
      ctx.ellipse(
        rng() * w,
        24 + rng() * (h - 48),
        16 + rng() * 52,
        4 + rng() * 10,
        (rng() - 0.5) * 0.35,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function makeSaturnRingTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 16;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0.0, 'rgba(205, 185, 145, 0.0)');
    grad.addColorStop(0.08, 'rgba(188, 166, 124, 0.35)');
    grad.addColorStop(0.24, 'rgba(222, 196, 142, 0.85)');
    grad.addColorStop(0.45, 'rgba(235, 216, 174, 0.92)');
    // Cassini Division gap
    grad.addColorStop(0.54, 'rgba(90, 78, 56, 0.12)');
    grad.addColorStop(0.58, 'rgba(90, 78, 56, 0.12)');
    grad.addColorStop(0.62, 'rgba(216, 194, 148, 0.78)');
    grad.addColorStop(0.86, 'rgba(196, 176, 134, 0.45)');
    grad.addColorStop(1.0, 'rgba(196, 176, 134, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  return tex;
}
