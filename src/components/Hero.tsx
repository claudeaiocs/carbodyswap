import React from 'react';

interface HeroProps {
  onGetStarted: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onGetStarted }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background grid effect */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="w-full h-full"
          style={{
            backgroundImage:
              'linear-gradient(rgba(0,212,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.3) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      {/* Gradient orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-race-cyan/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-race-red/10 rounded-full blur-[120px]" />

      <div className="relative z-10 text-center px-8 max-w-4xl">
        {/* Logo / Title */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-race-cyan to-race-blue flex items-center justify-center">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="3" width="15" height="13" rx="2" />
                <rect x="8" y="8" width="15" height="13" rx="2" />
              </svg>
            </div>
            <span className="text-carbon-400 text-sm font-mono tracking-widest uppercase">Body Swap Tool</span>
          </div>
        </div>

        <h1 className="text-6xl font-bold mb-6 tracking-tight">
          <span className="text-white">Car</span>
          <span className="text-race-cyan">Body</span>
          <span className="text-white">Swap</span>
        </h1>

        <p className="text-xl text-carbon-300 mb-4 max-w-2xl mx-auto leading-relaxed">
          The ultimate visual comparison tool for body swap projects.
          Overlay silhouettes, measure dimensions, and find your perfect donor match.
        </p>

        <p className="text-carbon-400 mb-10 text-sm">
          Upload side-profile photos, click wheel centres, and let the tool calculate
          wheelbase, height, and compatibility — all in your browser.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button
            onClick={onGetStarted}
            className="px-8 py-4 bg-gradient-to-r from-race-cyan to-race-blue text-white font-semibold rounded-xl
                       hover:shadow-lg hover:shadow-race-cyan/25 transition-all duration-300 hover:scale-105 text-lg"
          >
            Start Comparing
          </button>
          <a
            href="#features"
            className="px-8 py-4 border border-carbon-600 text-carbon-200 rounded-xl
                       hover:border-carbon-400 transition-all duration-300 text-lg"
          >
            How It Works
          </a>
        </div>

        {/* Feature highlights */}
        <div id="features" className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          <FeatureCard
            icon={
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            }
            title="Upload & Overlay"
            description="Drop two side-profile photos, blend them with an opacity slider, and see exactly how bodies compare."
          />
          <FeatureCard
            icon={
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M2 12h5l2-7 3 14 2-7h5" />
              </svg>
            }
            title="Auto Measurements"
            description="Click wheel centres, enter tyre diameter, and get wheelbase, roof height, and ground clearance in millimetres."
          />
          <FeatureCard
            icon={
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            }
            title="Compatibility Score"
            description="Get a percentage match with traffic-light indicators. Uses a database of popular swap candidates."
          />
        </div>

        {/* Car database preview */}
        <div className="mt-20 mb-12">
          <p className="text-carbon-400 text-sm mb-4 font-mono">PRE-LOADED SPECS DATABASE</p>
          <div className="flex flex-wrap justify-center gap-2">
            {[
              'MX-5 NA', 'MX-5 NB', 'MR2 SW20', 'Porsche 924', 'Porsche 944',
              'Ford Sierra', 'BMW E30', 'TR7', 'TVR Cerbera', 'Lotus Elan',
              'Caterham Seven', 'VW Beetle'
            ].map((car) => (
              <span
                key={car}
                className="px-3 py-1 rounded-full bg-carbon-800 border border-carbon-700 text-carbon-300 text-xs font-mono"
              >
                {car}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const FeatureCard: React.FC<{ icon: React.ReactNode; title: string; description: string }> = ({
  icon,
  title,
  description,
}) => (
  <div className="p-6 rounded-xl bg-carbon-900/80 border border-carbon-700 hover:border-carbon-500 transition-colors">
    <div className="text-race-cyan mb-3">{icon}</div>
    <h3 className="text-white font-semibold mb-2">{title}</h3>
    <p className="text-carbon-400 text-sm leading-relaxed">{description}</p>
  </div>
);
