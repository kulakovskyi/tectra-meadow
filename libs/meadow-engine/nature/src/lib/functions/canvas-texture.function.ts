import * as THREE from 'three';
import { createRng } from '@meadow-engine/core';

function canvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const element = document.createElement('canvas');
  element.width = size;
  element.height = size;
  const context = element.getContext('2d');
  if (!context) throw new Error('2D canvas is not available');
  return [element, context];
}

function finish(element: HTMLCanvasElement, srgb = true): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(element);
  if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function createLeafTexture(): THREE.CanvasTexture {
  const [element, context] = canvas(64);
  const gradient = context.createLinearGradient(0, 64, 0, 0);
  gradient.addColorStop(0, '#d9d9d9');
  gradient.addColorStop(1, '#ffffff');
  context.fillStyle = gradient;
  context.beginPath();
  context.moveTo(32, 62);
  context.bezierCurveTo(2, 44, 6, 12, 32, 2);
  context.bezierCurveTo(58, 12, 62, 44, 32, 62);
  context.fill();
  context.strokeStyle = 'rgba(0,0,0,0.18)';
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(32, 60);
  context.lineTo(32, 8);
  context.stroke();
  return finish(element);
}

export function createBlossomTexture(): THREE.CanvasTexture {
  const [element, context] = canvas(64);
  context.translate(32, 32);
  for (let k = 0; k < 5; k++) {
    context.save();
    context.rotate((k / 5) * Math.PI * 2);
    const gradient = context.createLinearGradient(0, 0, 0, -30);
    gradient.addColorStop(0, '#f4e4e8');
    gradient.addColorStop(1, '#ffffff');
    context.fillStyle = gradient;
    context.beginPath();
    context.moveTo(0, 0);
    context.bezierCurveTo(-15, -8, -15, -26, -5, -30);
    context.lineTo(0, -26);
    context.lineTo(5, -30);
    context.bezierCurveTo(15, -26, 15, -8, 0, 0);
    context.fill();
    context.restore();
  }
  context.fillStyle = '#e88aa6';
  context.beginPath();
  context.arc(0, 0, 5, 0, Math.PI * 2);
  context.fill();
  return finish(element);
}

export function createPetalTexture(): THREE.CanvasTexture {
  const [element, context] = canvas(64);
  const gradient = context.createRadialGradient(32, 40, 2, 32, 32, 30);
  gradient.addColorStop(0, '#ffffff');
  gradient.addColorStop(1, '#f1f1f1');
  context.fillStyle = gradient;
  context.beginPath();
  context.moveTo(32, 60);
  context.bezierCurveTo(4, 40, 10, 6, 26, 6);
  context.quadraticCurveTo(32, 14, 38, 6);
  context.bezierCurveTo(54, 6, 60, 40, 32, 60);
  context.fill();
  return finish(element);
}

export function createWingTexture(): THREE.CanvasTexture {
  const [element, context] = canvas(128);
  context.fillStyle = '#ffffff';
  context.beginPath();
  context.moveTo(4, 64);
  context.bezierCurveTo(10, 4, 110, -6, 124, 40);
  context.bezierCurveTo(126, 60, 100, 66, 80, 64);
  context.bezierCurveTo(110, 76, 118, 118, 84, 124);
  context.bezierCurveTo(50, 128, 14, 96, 4, 64);
  context.fill();
  context.globalCompositeOperation = 'source-atop';
  context.fillStyle = 'rgba(20, 16, 24, 0.9)';
  context.lineWidth = 7;
  context.strokeStyle = 'rgba(20, 16, 24, 0.9)';
  context.beginPath();
  context.moveTo(4, 64);
  context.bezierCurveTo(10, 4, 110, -6, 124, 40);
  context.bezierCurveTo(126, 60, 100, 66, 80, 64);
  context.bezierCurveTo(110, 76, 118, 118, 84, 124);
  context.bezierCurveTo(50, 128, 14, 96, 4, 64);
  context.stroke();
  for (const [x, y, r] of [
    [104, 30, 5],
    [112, 46, 4],
    [96, 108, 4],
    [86, 116, 3],
  ]) {
    context.fillStyle = 'rgba(255,255,255,0.95)';
    context.beginPath();
    context.arc(x, y, r, 0, Math.PI * 2);
    context.fill();
  }
  context.strokeStyle = 'rgba(20, 16, 24, 0.55)';
  context.lineWidth = 2;
  for (const [x, y] of [
    [100, 20],
    [110, 52],
    [70, 100],
    [96, 92],
  ]) {
    context.beginPath();
    context.moveTo(8, 64);
    context.quadraticCurveTo(50, 60, x, y);
    context.stroke();
  }
  return finish(element);
}

export function createBarkTexture(): THREE.CanvasTexture {
  const [element, context] = canvas(256);
  const rng = createRng(19);
  context.fillStyle = '#6a5442';
  context.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 260; i++) {
    const x = rng() * 256;
    const shade = 70 + rng() * 60;
    context.strokeStyle = `rgba(${shade * 0.55}, ${shade * 0.42}, ${shade * 0.32}, ${0.25 + rng() * 0.5})`;
    context.lineWidth = 1 + rng() * 4;
    context.beginPath();
    context.moveTo(x, 0);
    let px = x;
    for (let y = 0; y <= 256; y += 16) {
      px += (rng() - 0.5) * 6;
      context.lineTo(px, y);
    }
    context.stroke();
  }
  const texture = finish(element);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function createGlowTexture(): THREE.CanvasTexture {
  const [element, context] = canvas(64);
  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);
  return finish(element);
}
