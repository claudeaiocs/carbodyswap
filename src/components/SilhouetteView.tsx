import React, { useRef, useEffect, useState } from 'react';
import type { CarImage } from '../types';

interface SilhouetteViewProps {
  car1: CarImage;
  car2: CarImage;
}

function sobelEdgeDetection(imageData: ImageData): ImageData {
  const { width, height, data } = imageData;
  const gray = new Float32Array(width * height);

  // Convert to grayscale
  for (let i = 0; i < width * height; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    gray[i] = 0.299 * r + 0.587 * g + 0.114 * b;
  }

  // Sobel kernels
  const gx = [-1, 0, 1, -2, 0, 2, -1, 0, 1];
  const gy = [-1, -2, -1, 0, 0, 0, 1, 2, 1];

  const output = new ImageData(width, height);
  const threshold = 30;

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      let sumX = 0;
      let sumY = 0;

      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const idx = (y + ky) * width + (x + kx);
          const ki = (ky + 1) * 3 + (kx + 1);
          sumX += gray[idx] * gx[ki];
          sumY += gray[idx] * gy[ki];
        }
      }

      const magnitude = Math.sqrt(sumX * sumX + sumY * sumY);
      const val = magnitude > threshold ? 255 : 0;
      const oi = (y * width + x) * 4;
      output.data[oi] = val;
      output.data[oi + 1] = val;
      output.data[oi + 2] = val;
      output.data[oi + 3] = 255;
    }
  }

  return output;
}

function extractSilhouette(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  car: CarImage,
  targetW: number,
  targetH: number,
  alignX: number,
  alignY: number
): ImageData {
  const ctx = canvas.getContext('2d')!;
  canvas.width = targetW;
  canvas.height = targetH;

  const s = Math.min(targetW / img.width, targetH / img.height) * 0.85;

  let dx = (targetW - img.width * s) / 2;
  let dy = (targetH - img.height * s) / 2;

  if (car.wheelPoints.length >= 1) {
    dx = alignX - car.wheelPoints[0].x * s;
  }
  if (car.wheelPoints.length >= 3) {
    dy = alignY - car.wheelPoints[2].y * s;
  }

  ctx.clearRect(0, 0, targetW, targetH);
  ctx.drawImage(img, dx, dy, img.width * s, img.height * s);

  const imageData = ctx.getImageData(0, 0, targetW, targetH);
  return sobelEdgeDetection(imageData);
}

export const SilhouetteView: React.FC<SilhouetteViewProps> = ({ car1, car2 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tempCanvasRef = useRef<HTMLCanvasElement>(null);
  const [img1, setImg1] = useState<HTMLImageElement | null>(null);
  const [img2, setImg2] = useState<HTMLImageElement | null>(null);
  const [sensitivity, setSensitivity] = useState(50);

  useEffect(() => {
    if (car1.url) {
      const img = new Image();
      img.onload = () => setImg1(img);
      img.src = car1.url;
    }
    if (car2.url) {
      const img = new Image();
      img.onload = () => setImg2(img);
      img.src = car2.url;
    }
  }, [car1.url, car2.url]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const tempCanvas = tempCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !tempCanvas || !ctx || !img1 || !img2) return;

    const w = 900;
    const h = 500;
    canvas.width = w;
    canvas.height = h;

    const alignX = w * 0.3;
    const alignY = h * 0.75;

    // Extract silhouettes
    const sil1 = extractSilhouette(tempCanvas, img1, car1, w, h, alignX, alignY);
    const sil2 = extractSilhouette(tempCanvas, img2, car2, w, h, alignX, alignY);

    // Create comparison: green where match, red where diverge
    const result = ctx.createImageData(w, h);
    const dilateRadius = Math.round(sensitivity / 15);

    for (let i = 0; i < w * h; i++) {
      const idx = i * 4;
      const v1 = sil1.data[idx] > 128;
      const v2 = sil2.data[idx] > 128;

      // Check nearby pixels for fuzzy matching
      let nearMatch = false;
      if (v1 || v2) {
        const x = i % w;
        const y = Math.floor(i / w);
        for (let dy = -dilateRadius; dy <= dilateRadius && !nearMatch; dy++) {
          for (let dx = -dilateRadius; dx <= dilateRadius && !nearMatch; dx++) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
              const ni = (ny * w + nx) * 4;
              const nv1 = sil1.data[ni] > 128;
              const nv2 = sil2.data[ni] > 128;
              if (v1 && nv2) nearMatch = true;
              if (v2 && nv1) nearMatch = true;
            }
          }
        }
      }

      if (v1 && v2) {
        // Both have edge here - green (match)
        result.data[idx] = 46;
        result.data[idx + 1] = 204;
        result.data[idx + 2] = 113;
        result.data[idx + 3] = 255;
      } else if (nearMatch) {
        // Close match - yellow/amber
        result.data[idx] = 243;
        result.data[idx + 1] = 156;
        result.data[idx + 2] = 18;
        result.data[idx + 3] = 200;
      } else if (v1) {
        // Only car1 - cyan
        result.data[idx] = 0;
        result.data[idx + 1] = 212;
        result.data[idx + 2] = 255;
        result.data[idx + 3] = 220;
      } else if (v2) {
        // Only car2 - red
        result.data[idx] = 230;
        result.data[idx + 1] = 57;
        result.data[idx + 2] = 70;
        result.data[idx + 3] = 220;
      } else {
        // Background
        result.data[idx] = 17;
        result.data[idx + 1] = 17;
        result.data[idx + 2] = 24;
        result.data[idx + 3] = 255;
      }
    }

    ctx.putImageData(result, 0, 0);

    // Legend
    ctx.font = 'bold 12px monospace';
    ctx.fillStyle = '#2ecc71';
    ctx.fillText('■ Match', 20, 25);
    ctx.fillStyle = '#f39c12';
    ctx.fillText('■ Close', 100, 25);
    ctx.fillStyle = '#00d4ff';
    ctx.fillText(`■ ${car1.name} only`, 170, 25);
    ctx.fillStyle = '#e63946';
    ctx.fillText(`■ ${car2.name} only`, 350, 25);
  }, [img1, img2, car1, car2, sensitivity]);

  if (!car1.url || !car2.url) {
    return (
      <div className="flex items-center justify-center h-64 bg-carbon-900 rounded-xl border border-carbon-700">
        <p className="text-carbon-500">Upload both images for silhouette comparison</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <span className="text-sm text-carbon-400">Edge sensitivity:</span>
        <input
          type="range"
          min="10"
          max="100"
          value={sensitivity}
          onChange={(e) => setSensitivity(Number(e.target.value))}
          className="flex-1 accent-race-green h-2 bg-carbon-700 rounded-lg appearance-none cursor-pointer"
        />
        <span className="text-xs text-carbon-500 font-mono w-8">{sensitivity}</span>
      </div>

      <canvas
        ref={canvasRef}
        className="rounded-xl border border-carbon-700 w-full"
        style={{ maxHeight: '500px' }}
      />
      <canvas ref={tempCanvasRef} className="hidden" />

      <div className="bg-carbon-800/50 border border-carbon-700 rounded-lg p-4">
        <p className="text-sm text-carbon-300">
          Silhouettes are aligned at the <span className="text-race-cyan">front wheel</span> position.
          Green edges indicate where both body shapes match. Red and cyan show where they diverge.
          Adjust sensitivity to control edge detection threshold.
        </p>
      </div>
    </div>
  );
};
