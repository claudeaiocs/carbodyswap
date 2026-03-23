import type { CarSpec } from './data/carDatabase';

export interface WheelPoint {
  x: number;
  y: number;
}

export interface CarImage {
  id: 'car1' | 'car2';
  file: File | null;
  url: string | null;
  name: string;
  wheelPoints: WheelPoint[]; // 4 points: front-left, front-right, rear-left, rear-right (on side profile: front-top, front-bottom, rear-top, rear-bottom)
  wheelDiameter_mm: number;
  selectedSpec: CarSpec | null;
}

export interface Measurements {
  wheelbase_mm: number;
  groundClearance_mm: number;
  roofHeight_mm: number;
  overallLength_mm: number;
  pixelsPerMm: number;
}

export type AppView = 'landing' | 'upload' | 'measure' | 'overlay' | 'silhouette' | 'dashboard';
