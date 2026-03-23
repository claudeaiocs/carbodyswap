import { useState, useCallback } from 'react';
import html2canvas from 'html2canvas';
import type { AppView, CarImage, Measurements, WheelPoint } from './types';
import type { CarSpec } from './data/carDatabase';
import { initialCarImage, calculateMeasurements } from './store';
import { Hero } from './components/Hero';
import { ImageUpload } from './components/ImageUpload';
import { MeasurementCanvas } from './components/MeasurementCanvas';
import { OverlayView } from './components/OverlayView';
import { SilhouetteView } from './components/SilhouetteView';
import { Dashboard } from './components/Dashboard';

const NAV_ITEMS: { view: AppView; label: string; icon: string }[] = [
  { view: 'upload', label: 'Upload', icon: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12' },
  { view: 'measure', label: 'Measure', icon: 'M2 12h5l2-7 3 14 2-7h5' },
  { view: 'overlay', label: 'Overlay', icon: 'M1 3h15v13H1zM8 8h15v13H8z' },
  { view: 'silhouette', label: 'Silhouette', icon: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2' },
  { view: 'dashboard', label: 'Dashboard', icon: 'M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3' },
];

function App() {
  const [view, setView] = useState<AppView>('landing');
  const [car1, setCar1] = useState<CarImage>(initialCarImage('car1'));
  const [car2, setCar2] = useState<CarImage>(initialCarImage('car2'));
  const [measurements1, setMeasurements1] = useState<Measurements | null>(null);
  const [measurements2, setMeasurements2] = useState<Measurements | null>(null);

  const updateCar = useCallback(
    (id: 'car1' | 'car2', updates: Partial<CarImage>) => {
      const setter = id === 'car1' ? setCar1 : setCar2;
      setter((prev) => {
        const updated = { ...prev, ...updates };
        // Recalculate measurements if relevant fields changed
        if (updates.wheelPoints || updates.wheelDiameter_mm) {
          const setMeasure = id === 'car1' ? setMeasurements1 : setMeasurements2;
          if (updated.url) {
            const img = new Image();
            img.onload = () => {
              const m = calculateMeasurements(updated, img.width, img.height);
              setMeasure(m);
            };
            img.src = updated.url;
          }
        }
        return updated;
      });
    },
    []
  );

  const handleExport = useCallback(async () => {
    const el = document.getElementById('dashboard-export');
    if (!el) return;
    try {
      const canvas = await html2canvas(el, {
        backgroundColor: '#0a0a0f',
        scale: 2,
      });
      const link = document.createElement('a');
      link.download = `carbodyswap-${car1.name}-vs-${car2.name}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('Export failed:', err);
    }
  }, [car1.name, car2.name]);

  if (view === 'landing') {
    return <Hero onGetStarted={() => setView('upload')} />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Nav */}
      <nav className="sticky top-0 z-50 bg-carbon-950/90 backdrop-blur-xl border-b border-carbon-700">
        <div className="max-w-7xl mx-auto px-6 flex items-center h-14">
          <button
            onClick={() => setView('landing')}
            className="flex items-center gap-2 mr-8 hover:opacity-80 transition-opacity"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-race-cyan to-race-blue flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                <rect x="1" y="3" width="15" height="13" rx="2" />
                <rect x="8" y="8" width="15" height="13" rx="2" />
              </svg>
            </div>
            <span className="font-bold text-white text-sm">
              Car<span className="text-race-cyan">Body</span>Swap
            </span>
          </button>

          <div className="flex gap-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.view}
                onClick={() => setView(item.view)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                  view === item.view
                    ? 'bg-carbon-800 text-race-cyan border border-carbon-600'
                    : 'text-carbon-400 hover:text-carbon-200 hover:bg-carbon-800/50'
                }`}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d={item.icon} />
                </svg>
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        {view === 'upload' && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">Upload Side Profiles</h2>
            <p className="text-carbon-400 mb-8">
              Upload two side-profile photos of the cars you want to compare. Select from the database for pre-loaded specs.
            </p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <ImageUpload
                  car={car1}
                  onImageSet={(file, url) => updateCar('car1', { file, url, wheelPoints: [] })}
                  onSpecSelect={(spec: CarSpec | null) => updateCar('car1', { selectedSpec: spec })}
                  onNameChange={(name) => updateCar('car1', { name })}
                />
              </div>
              <div>
                <ImageUpload
                  car={car2}
                  onImageSet={(file, url) => updateCar('car2', { file, url, wheelPoints: [] })}
                  onSpecSelect={(spec: CarSpec | null) => updateCar('car2', { selectedSpec: spec })}
                  onNameChange={(name) => updateCar('car2', { name })}
                />
              </div>
            </div>

            {car1.url && car2.url && (
              <div className="mt-8 text-center">
                <button
                  onClick={() => setView('measure')}
                  className="px-6 py-3 bg-gradient-to-r from-race-cyan to-race-blue text-white font-semibold
                             rounded-xl hover:shadow-lg hover:shadow-race-cyan/25 transition-all"
                >
                  Next: Measure Dimensions
                </button>
              </div>
            )}
          </div>
        )}

        {view === 'measure' && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">Measure Dimensions</h2>
            <p className="text-carbon-400 mb-8">
              Click 4 points on each image: front wheel centre, rear wheel centre, ground contact, and roof top.
              Enter the wheel diameter (tyre + rim) in mm for scale reference.
            </p>
            <div className="flex flex-col gap-10">
              <MeasurementCanvas
                car={car1}
                onPointClick={(point: WheelPoint) => {
                  if (car1.wheelPoints.length < 4) {
                    updateCar('car1', { wheelPoints: [...car1.wheelPoints, point] });
                  }
                }}
                onWheelDiameterChange={(d) => updateCar('car1', { wheelDiameter_mm: d })}
                measurements={measurements1}
              />
              <div className="border-t border-carbon-700" />
              <MeasurementCanvas
                car={car2}
                onPointClick={(point: WheelPoint) => {
                  if (car2.wheelPoints.length < 4) {
                    updateCar('car2', { wheelPoints: [...car2.wheelPoints, point] });
                  }
                }}
                onWheelDiameterChange={(d) => updateCar('car2', { wheelDiameter_mm: d })}
                measurements={measurements2}
              />
            </div>

            <div className="mt-8 flex justify-center gap-4">
              <button
                onClick={() => {
                  updateCar('car1', { wheelPoints: [] });
                  updateCar('car2', { wheelPoints: [] });
                  setMeasurements1(null);
                  setMeasurements2(null);
                }}
                className="px-4 py-2 border border-carbon-600 text-carbon-300 rounded-lg hover:border-carbon-400 transition-colors"
              >
                Reset Points
              </button>
              <button
                onClick={() => setView('overlay')}
                className="px-6 py-3 bg-gradient-to-r from-race-cyan to-race-blue text-white font-semibold
                           rounded-xl hover:shadow-lg hover:shadow-race-cyan/25 transition-all"
              >
                Next: Overlay View
              </button>
            </div>
          </div>
        )}

        {view === 'overlay' && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">Overlay Comparison</h2>
            <p className="text-carbon-400 mb-8">
              Blend both images with the opacity slider to visually compare body shapes.
            </p>
            <OverlayView car1={car1} car2={car2} />
            <div className="mt-8 text-center">
              <button
                onClick={() => setView('silhouette')}
                className="px-6 py-3 bg-gradient-to-r from-race-cyan to-race-blue text-white font-semibold
                           rounded-xl hover:shadow-lg hover:shadow-race-cyan/25 transition-all"
              >
                Next: Silhouette Analysis
              </button>
            </div>
          </div>
        )}

        {view === 'silhouette' && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">Silhouette Comparison</h2>
            <p className="text-carbon-400 mb-8">
              Edge-detected outlines overlaid and aligned at front wheel. Green = match, red/cyan = divergence.
            </p>
            <SilhouetteView car1={car1} car2={car2} />
            <div className="mt-8 text-center">
              <button
                onClick={() => setView('dashboard')}
                className="px-6 py-3 bg-gradient-to-r from-race-cyan to-race-blue text-white font-semibold
                           rounded-xl hover:shadow-lg hover:shadow-race-cyan/25 transition-all"
              >
                Next: Comparison Dashboard
              </button>
            </div>
          </div>
        )}

        {view === 'dashboard' && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">Comparison Dashboard</h2>
            <p className="text-carbon-400 mb-8">
              Side-by-side stats, difference calculations, and compatibility scoring.
            </p>
            <Dashboard
              car1={car1}
              car2={car2}
              measurements1={measurements1}
              measurements2={measurements2}
              onExport={handleExport}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-carbon-800 py-6 text-center text-carbon-500 text-xs">
        <p>CarBodySwap — Body Swap Comparison Tool for Car Enthusiasts</p>
      </footer>
    </div>
  );
}

export default App;
