import React from 'react';
import type { CarImage, Measurements } from '../types';
import { calculateCompatibility } from '../store';

interface DashboardProps {
  car1: CarImage;
  car2: CarImage;
  measurements1: Measurements | null;
  measurements2: Measurements | null;
  onExport: () => void;
}

function getTrafficLight(diff: number, threshold: { green: number; amber: number }): {
  color: string;
  bg: string;
  label: string;
} {
  const abs = Math.abs(diff);
  if (abs <= threshold.green) return { color: 'text-race-green', bg: 'bg-race-green/20', label: 'GOOD' };
  if (abs <= threshold.amber) return { color: 'text-race-amber', bg: 'bg-race-amber/20', label: 'CLOSE' };
  return { color: 'text-race-red', bg: 'bg-race-red/20', label: 'DIFF' };
}

export const Dashboard: React.FC<DashboardProps> = ({
  car1,
  car2,
  measurements1,
  measurements2,
  onExport,
}) => {
  const spec1 = car1.selectedSpec;
  const spec2 = car2.selectedSpec;
  const compatibility = calculateCompatibility(measurements1, measurements2, spec1, spec2);
  const hasSpecs = spec1 && spec2;

  const rows = hasSpecs
    ? [
        { label: 'Wheelbase', v1: spec1.wheelbase_mm, v2: spec2.wheelbase_mm, unit: 'mm', thresholds: { green: 50, amber: 150 } },
        { label: 'Overall Length', v1: spec1.overall_length_mm, v2: spec2.overall_length_mm, unit: 'mm', thresholds: { green: 100, amber: 300 } },
        { label: 'Height', v1: spec1.height_mm, v2: spec2.height_mm, unit: 'mm', thresholds: { green: 30, amber: 80 } },
        { label: 'Width', v1: spec1.overall_width_mm, v2: spec2.overall_width_mm, unit: 'mm', thresholds: { green: 30, amber: 80 } },
        { label: 'Track (Front)', v1: spec1.track_front_mm, v2: spec2.track_front_mm, unit: 'mm', thresholds: { green: 30, amber: 80 } },
        { label: 'Track (Rear)', v1: spec1.track_rear_mm, v2: spec2.track_rear_mm, unit: 'mm', thresholds: { green: 30, amber: 80 } },
        { label: 'Windscreen Angle', v1: spec1.windscreen_angle_deg, v2: spec2.windscreen_angle_deg, unit: '°', thresholds: { green: 3, amber: 8 } },
      ]
    : measurements1 && measurements2
    ? [
        { label: 'Wheelbase', v1: measurements1.wheelbase_mm, v2: measurements2.wheelbase_mm, unit: 'mm', thresholds: { green: 50, amber: 150 } },
        { label: 'Roof Height', v1: measurements1.roofHeight_mm, v2: measurements2.roofHeight_mm, unit: 'mm', thresholds: { green: 30, amber: 80 } },
        { label: 'Overall Length', v1: measurements1.overallLength_mm, v2: measurements2.overallLength_mm, unit: 'mm', thresholds: { green: 100, amber: 300 } },
      ]
    : [];

  return (
    <div className="flex flex-col gap-6" id="dashboard-export">
      {/* Compatibility Score */}
      <div className="flex flex-col items-center py-8 bg-carbon-900/80 border border-carbon-700 rounded-2xl">
        <p className="text-sm text-carbon-400 font-mono mb-2">COMPATIBILITY SCORE</p>
        <div className="relative w-40 h-40">
          <svg className="w-40 h-40 transform -rotate-90" viewBox="0 0 120 120">
            <circle
              cx="60"
              cy="60"
              r="52"
              stroke="#252532"
              strokeWidth="8"
              fill="none"
            />
            <circle
              cx="60"
              cy="60"
              r="52"
              stroke={compatibility >= 80 ? '#2ecc71' : compatibility >= 60 ? '#f39c12' : '#e63946'}
              strokeWidth="8"
              fill="none"
              strokeDasharray={`${(compatibility / 100) * 327} 327`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span
              className={`text-4xl font-bold font-mono ${
                compatibility >= 80 ? 'text-race-green' : compatibility >= 60 ? 'text-race-amber' : 'text-race-red'
              }`}
            >
              {compatibility}%
            </span>
          </div>
        </div>
        <p className="mt-3 text-sm text-carbon-300">
          {compatibility >= 80
            ? 'Excellent match — minimal fabrication needed'
            : compatibility >= 60
            ? 'Decent match — moderate modifications required'
            : 'Challenging swap — significant fabrication work'}
        </p>
      </div>

      {/* Comparison Table */}
      <div className="bg-carbon-900/80 border border-carbon-700 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-5 gap-px bg-carbon-700">
          <div className="bg-carbon-800 p-3 text-xs text-carbon-400 font-mono">DIMENSION</div>
          <div className="bg-carbon-800 p-3 text-xs text-race-cyan font-mono text-center">{car1.name}</div>
          <div className="bg-carbon-800 p-3 text-xs text-race-red font-mono text-center">{car2.name}</div>
          <div className="bg-carbon-800 p-3 text-xs text-carbon-400 font-mono text-center">DIFF</div>
          <div className="bg-carbon-800 p-3 text-xs text-carbon-400 font-mono text-center">STATUS</div>
        </div>

        {rows.length === 0 ? (
          <div className="p-8 text-center text-carbon-500">
            Select cars from database or complete measurements to see comparison
          </div>
        ) : (
          rows.map((row) => {
            const diff = row.v1 - row.v2;
            const traffic = getTrafficLight(diff, row.thresholds);

            return (
              <div key={row.label} className="grid grid-cols-5 gap-px bg-carbon-700">
                <div className="bg-carbon-900 p-3 text-sm text-carbon-200">{row.label}</div>
                <div className="bg-carbon-900 p-3 text-sm text-white font-mono text-center">
                  {row.v1}
                  <span className="text-carbon-500 text-xs ml-0.5">{row.unit}</span>
                </div>
                <div className="bg-carbon-900 p-3 text-sm text-white font-mono text-center">
                  {row.v2}
                  <span className="text-carbon-500 text-xs ml-0.5">{row.unit}</span>
                </div>
                <div className={`bg-carbon-900 p-3 text-sm font-mono text-center ${traffic.color}`}>
                  {diff > 0 ? '+' : ''}
                  {diff}
                  <span className="text-xs ml-0.5">{row.unit}</span>
                </div>
                <div className="bg-carbon-900 p-3 flex justify-center">
                  <span className={`px-2 py-0.5 rounded text-xs font-mono font-bold ${traffic.bg} ${traffic.color}`}>
                    {traffic.label}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Notes */}
      {hasSpecs && (
        <div className="grid grid-cols-2 gap-4">
          <SpecCard spec={spec1} color="race-cyan" />
          <SpecCard spec={spec2} color="race-red" />
        </div>
      )}

      {/* Export */}
      <button
        onClick={onExport}
        className="self-center px-6 py-3 bg-gradient-to-r from-race-cyan to-race-blue text-white font-semibold
                   rounded-xl hover:shadow-lg hover:shadow-race-cyan/25 transition-all flex items-center gap-2"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        Export as PNG
      </button>
    </div>
  );
};

const SpecCard: React.FC<{ spec: { name: string; year_range: string; wheelbase_mm: number; overall_length_mm: number; height_mm: number; overall_width_mm: number }; color: string }> = ({
  spec,
  color,
}) => (
  <div className={`bg-carbon-800/50 border border-carbon-700 rounded-xl p-4`}>
    <h4 className={`font-semibold text-${color} mb-1`}>{spec.name}</h4>
    <p className="text-xs text-carbon-500 mb-3">{spec.year_range}</p>
    <div className="grid grid-cols-2 gap-1 text-xs font-mono">
      <span className="text-carbon-500">WB: <span className="text-carbon-200">{spec.wheelbase_mm}mm</span></span>
      <span className="text-carbon-500">L: <span className="text-carbon-200">{spec.overall_length_mm}mm</span></span>
      <span className="text-carbon-500">H: <span className="text-carbon-200">{spec.height_mm}mm</span></span>
      <span className="text-carbon-500">W: <span className="text-carbon-200">{spec.overall_width_mm}mm</span></span>
    </div>
  </div>
);
