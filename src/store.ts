import type { CarImage, Measurements } from './types';
import type { CarSpec } from './data/carDatabase';

// We'll use React state instead of zustand since it's not in deps
// Using a simple context-based approach instead

export const initialCarImage = (id: 'car1' | 'car2'): CarImage => ({
  id,
  file: null,
  url: null,
  name: id === 'car1' ? 'Car A' : 'Car B',
  wheelPoints: [],
  wheelDiameter_mm: 0,
  selectedSpec: null,
});

export function calculateMeasurements(car: CarImage, imageWidth: number, _imageHeight: number): Measurements | null {
  if (car.wheelPoints.length < 4 || car.wheelDiameter_mm <= 0) return null;

  // Points: [frontWheelCenter, rearWheelCenter, groundLine, roofLine]
  // Actually we use: [frontWheelTop, frontWheelBottom, rearWheelTop, rearWheelBottom]
  // Simplified: user clicks front wheel center, rear wheel center (2 clicks)
  // Then we use wheel diameter for scale
  // Let's use 4 clicks: front wheel center, rear wheel center, ground point, roof point

  const [frontWheel, rearWheel, groundPoint, roofPoint] = car.wheelPoints;

  // Calculate pixels per mm from wheel positions and known diameter
  // The wheel diameter in pixels is estimated from click precision
  // We'll use the distance between front and rear wheel centers for wheelbase
  const wheelbasePx = Math.abs(rearWheel.x - frontWheel.x);

  // We need a known reference - wheel diameter
  // Assume the wheel diameter is visible in the image
  // pixelsPerMm from wheelbase can be calculated if we have another reference
  // Let's use a simpler approach: user enters wheel diameter,
  // and we calculate scale from the wheel size visible in image

  // For now, we'll ask for front wheel diameter and use the vertical extent of wheel clicks
  // Actually, let's keep it simple: user clicks 4 points:
  // 1. Front wheel center
  // 2. Rear wheel center
  // 3. Bottom of front wheel (ground contact)
  // 4. Top of roof

  const wheelRadiusPx = Math.abs(groundPoint.y - frontWheel.y);
  const wheelRadiusMm = car.wheelDiameter_mm / 2;

  if (wheelRadiusPx === 0) return null;

  const pixelsPerMm = wheelRadiusPx / wheelRadiusMm;

  const wheelbase_mm = wheelbasePx / pixelsPerMm;
  const groundClearance_mm = 0; // Ground clearance is from ground to lowest body point
  const roofHeight_mm = Math.abs(roofPoint.y - groundPoint.y) / pixelsPerMm;

  // Estimate overall length: roughly wheelbase * 1.5 (or use image bounds)
  const overallLength_mm = (imageWidth / pixelsPerMm);

  return {
    wheelbase_mm: Math.round(wheelbase_mm),
    groundClearance_mm: Math.round(groundClearance_mm),
    roofHeight_mm: Math.round(roofHeight_mm),
    overallLength_mm: Math.round(overallLength_mm),
    pixelsPerMm,
  };
}

export function calculateCompatibility(m1: Measurements | null, m2: Measurements | null, s1: CarSpec | null, s2: CarSpec | null): number {
  if (s1 && s2) {
    // Use database specs
    const diffs = [
      1 - Math.abs(s1.wheelbase_mm - s2.wheelbase_mm) / Math.max(s1.wheelbase_mm, s2.wheelbase_mm),
      1 - Math.abs(s1.overall_length_mm - s2.overall_length_mm) / Math.max(s1.overall_length_mm, s2.overall_length_mm),
      1 - Math.abs(s1.height_mm - s2.height_mm) / Math.max(s1.height_mm, s2.height_mm),
      1 - Math.abs(s1.overall_width_mm - s2.overall_width_mm) / Math.max(s1.overall_width_mm, s2.overall_width_mm),
      1 - Math.abs(s1.track_front_mm - s2.track_front_mm) / Math.max(s1.track_front_mm, s2.track_front_mm),
    ];
    return Math.round(diffs.reduce((a, b) => a + b, 0) / diffs.length * 100);
  }

  if (!m1 || !m2) return 0;

  const diffs = [
    1 - Math.abs(m1.wheelbase_mm - m2.wheelbase_mm) / Math.max(m1.wheelbase_mm, m2.wheelbase_mm),
    1 - Math.abs(m1.roofHeight_mm - m2.roofHeight_mm) / Math.max(m1.roofHeight_mm, m2.roofHeight_mm),
    1 - Math.abs(m1.overallLength_mm - m2.overallLength_mm) / Math.max(m1.overallLength_mm, m2.overallLength_mm),
  ];

  return Math.round(diffs.reduce((a, b) => a + b, 0) / diffs.length * 100);
}
