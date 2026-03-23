import React, { useRef, useEffect, useState } from 'react';
import type { CarImage } from '../types';

interface OverlayViewProps {
  car1: CarImage;
  car2: CarImage;
}

export const OverlayView: React.FC<OverlayViewProps> = ({ car1, car2 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [opacity, setOpacity] = useState(0.5);
  const [img1, setImg1] = useState<HTMLImageElement | null>(null);
  const [img2, setImg2] = useState<HTMLImageElement | null>(null);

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
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !img1 || !img2) return;

    const w = 900;
    const h = 500;
    canvas.width = w;
    canvas.height = h;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#111118';
    ctx.fillRect(0, 0, w, h);

    // Align both images: scale to fit, align at front wheel if available
    const drawAligned = (
      img: HTMLImageElement,
      car: CarImage,
      alpha: number
    ) => {
      const s = Math.min(w / img.width, h / img.height) * 0.9;
      let dx = (w - img.width * s) / 2;
      let dy = (h - img.height * s) / 2;

      // If we have wheel points, align at front wheel
      if (car.wheelPoints.length >= 1) {
        const frontWheel = car.wheelPoints[0];
        const targetX = w * 0.3; // Align front wheel at 30% from left
        dx = targetX - frontWheel.x * s;
      }
      if (car.wheelPoints.length >= 3) {
        const ground = car.wheelPoints[2];
        const targetY = h * 0.75; // Align ground at 75% from top
        dy = targetY - ground.y * s;
      }

      ctx.globalAlpha = alpha;
      ctx.drawImage(img, dx, dy, img.width * s, img.height * s);
    };

    drawAligned(img1, car1, 1 - opacity);
    drawAligned(img2, car2, opacity);

    ctx.globalAlpha = 1;

    // Labels
    ctx.font = 'bold 14px monospace';
    ctx.fillStyle = `rgba(0, 212, 255, ${1 - opacity})`;
    ctx.fillText(car1.name, 20, 30);
    ctx.fillStyle = `rgba(230, 57, 70, ${opacity})`;
    ctx.fillText(car2.name, 20, 50);
  }, [img1, img2, opacity, car1, car2]);

  if (!car1.url || !car2.url) {
    return (
      <div className="flex items-center justify-center h-64 bg-carbon-900 rounded-xl border border-carbon-700">
        <p className="text-carbon-500">Upload both images to use overlay mode</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <span className="text-sm text-race-cyan font-mono">{car1.name}</span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={opacity}
          onChange={(e) => setOpacity(Number(e.target.value))}
          className="flex-1 accent-race-cyan h-2 bg-carbon-700 rounded-lg appearance-none cursor-pointer"
        />
        <span className="text-sm text-race-red font-mono">{car2.name}</span>
        <span className="text-xs text-carbon-500 font-mono w-12 text-right">
          {Math.round(opacity * 100)}%
        </span>
      </div>

      <canvas
        ref={canvasRef}
        className="rounded-xl border border-carbon-700 w-full"
        style={{ maxHeight: '500px' }}
      />

      <div className="flex gap-2 justify-center">
        <button
          onClick={() => setOpacity(0)}
          className="px-3 py-1 bg-carbon-800 border border-carbon-700 rounded-lg text-xs text-race-cyan
                     hover:border-race-cyan transition-colors"
        >
          100% {car1.name}
        </button>
        <button
          onClick={() => setOpacity(0.5)}
          className="px-3 py-1 bg-carbon-800 border border-carbon-700 rounded-lg text-xs text-carbon-300
                     hover:border-carbon-400 transition-colors"
        >
          50/50 Blend
        </button>
        <button
          onClick={() => setOpacity(1)}
          className="px-3 py-1 bg-carbon-800 border border-carbon-700 rounded-lg text-xs text-race-red
                     hover:border-race-red transition-colors"
        >
          100% {car2.name}
        </button>
      </div>
    </div>
  );
};
