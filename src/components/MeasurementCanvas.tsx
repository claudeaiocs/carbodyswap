import React, { useRef, useEffect, useState, useCallback } from 'react';
import type { CarImage, WheelPoint, Measurements } from '../types';

interface MeasurementCanvasProps {
  car: CarImage;
  onPointClick: (point: WheelPoint) => void;
  onWheelDiameterChange: (diameter: number) => void;
  measurements: Measurements | null;
}

const POINT_LABELS = [
  'Front wheel centre',
  'Rear wheel centre',
  'Ground contact (bottom of front wheel)',
  'Top of roof',
];

const POINT_COLORS = ['#00d4ff', '#3498db', '#2ecc71', '#e63946'];

export const MeasurementCanvas: React.FC<MeasurementCanvasProps> = ({
  car,
  onPointClick,
  onWheelDiameterChange,
  measurements,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [imgElement, setImgElement] = useState<HTMLImageElement | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 400 });
  const [scale, setScale] = useState(1);

  // Load image
  useEffect(() => {
    if (!car.url) return;
    const img = new Image();
    img.onload = () => {
      setImgElement(img);
      const container = containerRef.current;
      if (container) {
        const maxW = container.clientWidth;
        const s = Math.min(maxW / img.width, 600 / img.height);
        setScale(s);
        setCanvasSize({ width: img.width * s, height: img.height * s });
      }
    };
    img.src = car.url;
  }, [car.url]);

  // Draw canvas
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !imgElement) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(imgElement, 0, 0, canvas.width, canvas.height);

    // Draw clicked points
    car.wheelPoints.forEach((point, i) => {
      const x = point.x * scale;
      const y = point.y * scale;

      // Crosshair
      ctx.strokeStyle = POINT_COLORS[i];
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 15, y);
      ctx.lineTo(x + 15, y);
      ctx.moveTo(x, y - 15);
      ctx.lineTo(x, y + 15);
      ctx.stroke();

      // Circle
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.stroke();

      // Label
      ctx.fillStyle = POINT_COLORS[i];
      ctx.font = 'bold 11px monospace';
      ctx.fillText(POINT_LABELS[i], x + 14, y - 14);
    });

    // Draw measurement lines if we have all 4 points
    if (car.wheelPoints.length >= 4 && measurements) {
      const [fw, rw, ground, roof] = car.wheelPoints.map((p) => ({
        x: p.x * scale,
        y: p.y * scale,
      }));

      ctx.setLineDash([6, 4]);
      ctx.lineWidth = 1.5;

      // Wheelbase line
      ctx.strokeStyle = '#f39c12';
      ctx.beginPath();
      ctx.moveTo(fw.x, fw.y);
      ctx.lineTo(rw.x, rw.y);
      ctx.stroke();
      ctx.fillStyle = '#f39c12';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(`Wheelbase: ${measurements.wheelbase_mm}mm`, (fw.x + rw.x) / 2 - 80, fw.y - 10);

      // Height line
      ctx.strokeStyle = '#e63946';
      ctx.beginPath();
      ctx.moveTo(fw.x + 40, ground.y);
      ctx.lineTo(fw.x + 40, roof.y);
      ctx.stroke();
      ctx.fillStyle = '#e63946';
      ctx.fillText(`Height: ${measurements.roofHeight_mm}mm`, fw.x + 50, (ground.y + roof.y) / 2);

      // Ground line
      ctx.strokeStyle = '#2ecc71';
      ctx.beginPath();
      ctx.moveTo(0, ground.y);
      ctx.lineTo(canvas.width, ground.y);
      ctx.stroke();

      ctx.setLineDash([]);
    }
  }, [imgElement, car.wheelPoints, measurements, scale]);

  useEffect(() => {
    draw();
  }, [draw]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (car.wheelPoints.length >= 4) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / scale;
    const y = (e.clientY - rect.top) / scale;

    onPointClick({ x, y });
  };

  if (!car.url) {
    return (
      <div className="flex items-center justify-center h-64 bg-carbon-900 rounded-xl border border-carbon-700">
        <p className="text-carbon-500">Upload an image first</p>
      </div>
    );
  }

  const currentStep = car.wheelPoints.length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-white font-semibold">{car.name}</h3>
          {currentStep < 4 && (
            <p className="text-sm text-race-cyan">
              Click: <span className="font-mono">{POINT_LABELS[currentStep]}</span>{' '}
              <span className="text-carbon-500">({currentStep + 1}/4)</span>
            </p>
          )}
          {currentStep >= 4 && (
            <p className="text-sm text-race-green font-mono">All points marked</p>
          )}
        </div>

        <div className="flex items-center gap-3">
          <label className="text-sm text-carbon-400">Wheel ⌀ (mm):</label>
          <input
            type="number"
            value={car.wheelDiameter_mm || ''}
            onChange={(e) => onWheelDiameterChange(Number(e.target.value))}
            placeholder="e.g. 590"
            className="bg-carbon-800 border border-carbon-600 rounded-lg px-3 py-1.5 text-white
                       focus:border-race-cyan focus:outline-none w-24 text-sm font-mono"
          />
        </div>
      </div>

      {/* Point indicator chips */}
      <div className="flex gap-2">
        {POINT_LABELS.map((label, i) => (
          <span
            key={label}
            className={`px-2 py-1 rounded text-xs font-mono border ${
              i < currentStep
                ? 'border-transparent text-white'
                : i === currentStep
                ? 'border-race-cyan text-race-cyan animate-pulse'
                : 'border-carbon-700 text-carbon-500'
            }`}
            style={i < currentStep ? { backgroundColor: POINT_COLORS[i] + '40', color: POINT_COLORS[i] } : {}}
          >
            {i + 1}. {label.split(' ').slice(0, 2).join(' ')}
          </span>
        ))}
      </div>

      <div ref={containerRef} className="relative">
        <canvas
          ref={canvasRef}
          width={canvasSize.width}
          height={canvasSize.height}
          onClick={handleCanvasClick}
          className={`rounded-xl border border-carbon-700 ${currentStep < 4 ? 'cursor-crosshair' : 'cursor-default'}`}
        />
      </div>

      {measurements && (
        <div className="grid grid-cols-4 gap-3">
          <MeasureBox label="Wheelbase" value={measurements.wheelbase_mm} unit="mm" color="text-race-amber" />
          <MeasureBox label="Roof Height" value={measurements.roofHeight_mm} unit="mm" color="text-race-red" />
          <MeasureBox label="Overall Length" value={measurements.overallLength_mm} unit="mm" color="text-race-cyan" />
          <MeasureBox label="Scale" value={Math.round(measurements.pixelsPerMm * 100) / 100} unit="px/mm" color="text-carbon-300" />
        </div>
      )}
    </div>
  );
};

const MeasureBox: React.FC<{ label: string; value: number; unit: string; color: string }> = ({
  label,
  value,
  unit,
  color,
}) => (
  <div className="bg-carbon-800/50 border border-carbon-700 rounded-lg p-3 text-center">
    <p className="text-xs text-carbon-500 mb-1">{label}</p>
    <p className={`text-lg font-mono font-bold ${color}`}>
      {value}
      <span className="text-xs text-carbon-500 ml-1">{unit}</span>
    </p>
  </div>
);
