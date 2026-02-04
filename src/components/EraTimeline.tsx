import { useState } from 'react';
import { useEraStore, OS_ERAS } from '../store/eraStore';

const EraTimeline = () => {
  const { currentEra, setCurrentEra } = useEraStore();
  const [hoveredEra, setHoveredEra] = useState<string | null>(null);

  const handleEraSelect = (eraId: string) => {
    const era = OS_ERAS.find((e) => e.id === eraId);
    if (era) {
      setCurrentEra(era);
    }
  };

  const eraYears = [1981, 1990, 1995, 1998, 2001, 2007, 2009, 2015, 2021, 2025];
  const minYear = 1981;
  const maxYear = 2025;

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-slate-900 via-purple-900 to-blue-900 text-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-800 to-blue-800 px-6 py-4 border-b-2 border-purple-500">
        <div className="flex items-center gap-3">
          <div className="text-3xl">⏰</div>
          <div>
            <h1 className="text-xl font-bold">Retro Time Machine</h1>
            <p className="text-sm text-purple-200">
              Navigate through computing history - 1981 to 2025
            </p>
          </div>
        </div>
      </div>

      {/* Current Era Display */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4 border-b-2 border-blue-400">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-bold">{currentEra.name}</div>
            <div className="text-sm text-blue-100">{currentEra.description}</div>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold">{currentEra.year}</div>
            <div className="text-xs text-blue-200">Current Era</div>
          </div>
        </div>
      </div>

      {/* Timeline Visualization */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-6">
          {/* Timeline Bar */}
          <div className="relative bg-slate-800 rounded-lg p-8">
            <div className="relative h-40">
              {/* Timeline line */}
              <div className="absolute top-1/2 left-0 right-0 h-2 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full"></div>

              {/* Era markers */}
              {OS_ERAS.map((era) => {
                const position = ((era.year - minYear) / (maxYear - minYear)) * 100;
                const isActive = era.id === currentEra.id;
                const isHovered = era.id === hoveredEra;

                return (
                  <div
                    key={era.id}
                    className="absolute top-1/2 transform -translate-y-1/2"
                    style={{ left: `${position}%` }}
                  >
                    <button
                      onClick={() => handleEraSelect(era.id)}
                      onMouseEnter={() => setHoveredEra(era.id)}
                      onMouseLeave={() => setHoveredEra(null)}
                      className={`w-8 h-8 rounded-full border-4 transition-all ${
                        isActive
                          ? 'bg-yellow-400 border-yellow-200 scale-150 shadow-lg shadow-yellow-400/50'
                          : isHovered
                          ? 'bg-white border-purple-300 scale-125'
                          : 'bg-blue-500 border-blue-300 hover:scale-110'
                      }`}
                    />
                    <div
                      className={`absolute top-12 left-1/2 transform -translate-x-1/2 whitespace-nowrap transition-opacity ${
                        isHovered || isActive ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      <div className="text-xs font-bold text-white bg-slate-800 px-2 py-1 rounded">
                        {era.year}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Year labels */}
            <div className="flex justify-between mt-4 text-xs text-slate-400">
              {eraYears.map((year) => (
                <div key={year}>{year}</div>
              ))}
            </div>
          </div>

          {/* Era Cards Grid */}
          <div className="grid grid-cols-3 gap-4">
            {OS_ERAS.map((era) => {
              const isActive = era.id === currentEra.id;

              return (
                <button
                  key={era.id}
                  onClick={() => handleEraSelect(era.id)}
                  className={`text-left p-4 rounded-lg border-2 transition-all ${
                    isActive
                      ? 'bg-gradient-to-br from-blue-600 to-purple-600 border-yellow-400 shadow-lg shadow-blue-500/50'
                      : 'bg-slate-800 border-slate-600 hover:border-purple-400 hover:bg-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-lg font-bold">{era.name}</div>
                    <div className="text-2xl font-bold text-blue-300">{era.year}</div>
                  </div>
                  <div className="text-sm text-slate-300 mb-3">{era.description}</div>

                  <div className="space-y-2">
                    <div>
                      <div className="text-xs font-semibold text-green-400 mb-1">Features:</div>
                      <div className="flex flex-wrap gap-1">
                        {era.features.slice(0, 3).map((feature, idx) => (
                          <span
                            key={idx}
                            className="text-xs bg-green-900/50 text-green-300 px-2 py-0.5 rounded"
                          >
                            {feature}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs font-semibold text-red-400 mb-1">Limitations:</div>
                      <div className="flex flex-wrap gap-1">
                        {era.limitations.slice(0, 2).map((limit, idx) => (
                          <span
                            key={idx}
                            className="text-xs bg-red-900/50 text-red-300 px-2 py-0.5 rounded"
                          >
                            {limit}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {isActive && (
                    <div className="mt-3 text-center">
                      <div className="inline-block bg-yellow-400 text-black text-xs font-bold px-3 py-1 rounded-full">
                        ACTIVE ERA
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Current Era Details */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-lg p-6 border-2 border-purple-500">
            <h3 className="text-xl font-bold mb-4 text-purple-300">
              Currently Exploring: {currentEra.name}
            </h3>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-semibold text-green-400 mb-2">Available Features:</h4>
                <ul className="space-y-1">
                  {currentEra.features.map((feature, idx) => (
                    <li key={idx} className="text-sm text-slate-300 flex items-center gap-2">
                      <span className="text-green-400">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-red-400 mb-2">Era Limitations:</h4>
                <ul className="space-y-1">
                  {currentEra.limitations.map((limit, idx) => (
                    <li key={idx} className="text-sm text-slate-300 flex items-center gap-2">
                      <span className="text-red-400">✗</span>
                      {limit}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-4 p-4 bg-blue-900/30 rounded border border-blue-500/50">
              <div className="text-sm">
                <span className="font-semibold text-blue-300">Pro Tip:</span>
                <span className="text-slate-300 ml-2">
                  Each era has unique software, hardware, and internet experiences. Explore to
                  discover authentic computing history!
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EraTimeline;
