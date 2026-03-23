import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import type { CarImage } from '../types';
import { carDatabase } from '../data/carDatabase';
import type { CarSpec } from '../data/carDatabase';

interface ImageUploadProps {
  car: CarImage;
  onImageSet: (file: File, url: string) => void;
  onSpecSelect: (spec: CarSpec | null) => void;
  onNameChange: (name: string) => void;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ car, onImageSet, onSpecSelect, onNameChange }) => {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (file) {
        const url = URL.createObjectURL(file);
        onImageSet(file, url);
      }
    },
    [onImageSet]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] },
    multiple: false,
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <input
          type="text"
          value={car.name}
          onChange={(e) => onNameChange(e.target.value)}
          className="bg-carbon-800 border border-carbon-600 rounded-lg px-3 py-2 text-white font-semibold
                     focus:border-race-cyan focus:outline-none text-lg w-48"
        />
        <select
          value={car.selectedSpec?.id || ''}
          onChange={(e) => {
            const spec = carDatabase.find((c) => c.id === e.target.value) || null;
            onSpecSelect(spec);
            if (spec) onNameChange(spec.name);
          }}
          className="bg-carbon-800 border border-carbon-600 rounded-lg px-3 py-2 text-carbon-200
                     focus:border-race-cyan focus:outline-none text-sm flex-1"
        >
          <option value="">Select from database...</option>
          {carDatabase.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.year_range})
            </option>
          ))}
        </select>
      </div>

      {car.url ? (
        <div className="relative group">
          <img
            src={car.url}
            alt={car.name}
            className="w-full rounded-xl border border-carbon-700 object-contain max-h-80 bg-carbon-900"
          />
          <button
            onClick={() => onImageSet(null as unknown as File, '')}
            className="absolute top-3 right-3 bg-carbon-900/80 hover:bg-race-red/80 text-white
                       rounded-lg p-2 opacity-0 group-hover:opacity-100 transition-all"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all
            ${isDragActive
              ? 'border-race-cyan bg-race-cyan/5'
              : 'border-carbon-600 hover:border-carbon-400 bg-carbon-900/50'
            }`}
        >
          <input {...getInputProps()} />
          <svg
            className="mx-auto mb-4 text-carbon-500"
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
          <p className="text-carbon-300 mb-1">
            {isDragActive ? 'Drop image here...' : 'Drag & drop a side-profile photo'}
          </p>
          <p className="text-carbon-500 text-sm">or click to browse • PNG, JPG, WebP</p>
        </div>
      )}

      {car.selectedSpec && (
        <div className="bg-carbon-800/50 border border-carbon-700 rounded-lg p-3">
          <p className="text-xs text-carbon-400 font-mono mb-2">DATABASE SPECS</p>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <Stat label="Wheelbase" value={`${car.selectedSpec.wheelbase_mm}mm`} />
            <Stat label="Length" value={`${car.selectedSpec.overall_length_mm}mm`} />
            <Stat label="Height" value={`${car.selectedSpec.height_mm}mm`} />
            <Stat label="Width" value={`${car.selectedSpec.overall_width_mm}mm`} />
            <Stat label="Track F" value={`${car.selectedSpec.track_front_mm}mm`} />
            <Stat label="Track R" value={`${car.selectedSpec.track_rear_mm}mm`} />
          </div>
        </div>
      )}
    </div>
  );
};

const Stat: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div>
    <span className="text-carbon-500">{label}: </span>
    <span className="text-carbon-200 font-mono">{value}</span>
  </div>
);
