import { useState } from 'react';

interface EffectSettings {
  windowDepth: boolean;
  softShadows: boolean;
  glowBloom: boolean;
  motionBlur: boolean;
  particles: boolean;
  glassEffect: boolean;
  refraction: boolean;
  quality: 'low' | 'medium' | 'high' | 'ultra';
}

const RealityCompositor = () => {
  const [effects, setEffects] = useState<EffectSettings>({
    windowDepth: true,
    softShadows: true,
    glowBloom: true,
    motionBlur: false,
    particles: true,
    glassEffect: true,
    refraction: false,
    quality: 'high',
  });

  const [performanceMode, setPerformanceMode] = useState<'balanced' | 'performance' | 'quality'>(
    'balanced'
  );

  const [gpuInfo, setGpuInfo] = useState({
    renderer: 'WebGL 2.0',
    vendor: 'GPU Vendor',
    fps: 60,
    memory: '45%',
    temperature: 'Normal',
  });

  const toggleEffect = (key: keyof EffectSettings) => {
    setEffects({ ...effects, [key]: !effects[key] });
  };

  const presets = {
    minimal: {
      windowDepth: false,
      softShadows: false,
      glowBloom: false,
      motionBlur: false,
      particles: false,
      glassEffect: false,
      refraction: false,
      quality: 'low' as const,
    },
    balanced: {
      windowDepth: true,
      softShadows: true,
      glowBloom: true,
      motionBlur: false,
      particles: true,
      glassEffect: true,
      refraction: false,
      quality: 'medium' as const,
    },
    maximum: {
      windowDepth: true,
      softShadows: true,
      glowBloom: true,
      motionBlur: true,
      particles: true,
      glassEffect: true,
      refraction: true,
      quality: 'ultra' as const,
    },
  };

  const applyPreset = (preset: keyof typeof presets) => {
    setEffects(presets[preset]);
  };

  return (
    <div className="flex h-full bg-gradient-to-br from-slate-900 to-purple-900 text-white">
      {/* Sidebar */}
      <div className="w-64 bg-black/30 backdrop-blur-sm border-r border-purple-500/30 p-4 overflow-y-auto">
        <div className="mb-6">
          <div className="font-bold text-lg text-cyan-300 mb-1">Reality Compositor</div>
          <div className="text-xs text-gray-400">GPU Graphics Engine</div>
        </div>

        {/* Performance Stats */}
        <div className="mb-6 p-3 bg-purple-900/30 rounded-lg border border-purple-500/30">
          <div className="text-xs font-bold text-purple-300 mb-2">GPU STATUS</div>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-400">FPS:</span>
              <span className="text-green-400 font-bold">{gpuInfo.fps}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">VRAM:</span>
              <span className="text-cyan-400">{gpuInfo.memory}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Renderer:</span>
              <span className="text-blue-400">{gpuInfo.renderer}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Temp:</span>
              <span className="text-green-400">{gpuInfo.temperature}</span>
            </div>
          </div>
        </div>

        {/* Presets */}
        <div className="mb-6">
          <div className="text-xs font-bold text-purple-300 mb-2">PRESETS</div>
          <div className="space-y-2">
            <button
              onClick={() => applyPreset('minimal')}
              className="w-full px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded text-sm"
            >
              Minimal
            </button>
            <button
              onClick={() => applyPreset('balanced')}
              className="w-full px-3 py-2 bg-purple-700 hover:bg-purple-600 rounded text-sm"
            >
              Balanced
            </button>
            <button
              onClick={() => applyPreset('maximum')}
              className="w-full px-3 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded text-sm font-bold"
            >
              Maximum Quality
            </button>
          </div>
        </div>

        {/* Performance Mode */}
        <div>
          <div className="text-xs font-bold text-purple-300 mb-2">PERFORMANCE MODE</div>
          <select
            value={performanceMode}
            onChange={(e) =>
              setPerformanceMode(e.target.value as 'balanced' | 'performance' | 'quality')
            }
            className="w-full px-3 py-2 bg-purple-900/50 border border-purple-500/30 rounded text-sm"
          >
            <option value="performance">Performance</option>
            <option value="balanced">Balanced</option>
            <option value="quality">Quality</option>
          </select>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <div>
            <h2 className="text-2xl font-bold mb-2">Visual Effects Control</h2>
            <p className="text-gray-400">
              Configure GPU-accelerated rendering effects for the ultimate visual experience
            </p>
          </div>

          {/* Effects Grid */}
          <div className="grid grid-cols-2 gap-4">
            {/* Window Depth */}
            <div className="bg-black/20 backdrop-blur-sm border border-purple-500/30 rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-bold text-cyan-300">Window Depth</div>
                  <div className="text-xs text-gray-400 mt-1">
                    3D window cards with depth sorting
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={effects.windowDepth}
                    onChange={() => toggleEffect('windowDepth')}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-700 peer-focus:ring-2 peer-focus:ring-cyan-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600"></div>
                </label>
              </div>
              <div className="h-24 bg-gradient-to-br from-cyan-900/30 to-blue-900/30 rounded flex items-center justify-center text-xs text-gray-400">
                Effect Preview
              </div>
            </div>

            {/* Soft Shadows */}
            <div className="bg-black/20 backdrop-blur-sm border border-purple-500/30 rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-bold text-cyan-300">Soft Shadows</div>
                  <div className="text-xs text-gray-400 mt-1">Gaussian blur shadow maps</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={effects.softShadows}
                    onChange={() => toggleEffect('softShadows')}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-700 peer-focus:ring-2 peer-focus:ring-cyan-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600"></div>
                </label>
              </div>
              <div className="h-24 bg-gradient-to-br from-purple-900/30 to-pink-900/30 rounded flex items-center justify-center text-xs text-gray-400">
                Effect Preview
              </div>
            </div>

            {/* Glow Bloom */}
            <div className="bg-black/20 backdrop-blur-sm border border-purple-500/30 rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-bold text-cyan-300">Glow Bloom</div>
                  <div className="text-xs text-gray-400 mt-1">
                    Post-process bloom effect
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={effects.glowBloom}
                    onChange={() => toggleEffect('glowBloom')}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-700 peer-focus:ring-2 peer-focus:ring-cyan-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600"></div>
                </label>
              </div>
              <div className="h-24 bg-gradient-to-br from-yellow-900/30 to-orange-900/30 rounded flex items-center justify-center text-xs text-gray-400">
                Effect Preview
              </div>
            </div>

            {/* Motion Blur */}
            <div className="bg-black/20 backdrop-blur-sm border border-purple-500/30 rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-bold text-cyan-300">Motion Blur</div>
                  <div className="text-xs text-gray-400 mt-1">Velocity buffer blur</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={effects.motionBlur}
                    onChange={() => toggleEffect('motionBlur')}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-700 peer-focus:ring-2 peer-focus:ring-cyan-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600"></div>
                </label>
              </div>
              <div className="h-24 bg-gradient-to-br from-green-900/30 to-emerald-900/30 rounded flex items-center justify-center text-xs text-gray-400">
                Effect Preview
              </div>
            </div>

            {/* Particles */}
            <div className="bg-black/20 backdrop-blur-sm border border-purple-500/30 rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-bold text-cyan-300">UI Particles</div>
                  <div className="text-xs text-gray-400 mt-1">Additive particle effects</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={effects.particles}
                    onChange={() => toggleEffect('particles')}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-700 peer-focus:ring-2 peer-focus:ring-cyan-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600"></div>
                </label>
              </div>
              <div className="h-24 bg-gradient-to-br from-pink-900/30 to-rose-900/30 rounded flex items-center justify-center text-xs text-gray-400">
                Effect Preview
              </div>
            </div>

            {/* Glass Effect */}
            <div className="bg-black/20 backdrop-blur-sm border border-purple-500/30 rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-bold text-cyan-300">Glass Effect</div>
                  <div className="text-xs text-gray-400 mt-1">Glassmorphism rendering</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={effects.glassEffect}
                    onChange={() => toggleEffect('glassEffect')}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-700 peer-focus:ring-2 peer-focus:ring-cyan-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600"></div>
                </label>
              </div>
              <div className="h-24 bg-gradient-to-br from-indigo-900/30 to-violet-900/30 rounded flex items-center justify-center text-xs text-gray-400">
                Effect Preview
              </div>
            </div>
          </div>

          {/* Advanced Settings */}
          <div className="bg-black/20 backdrop-blur-sm border border-purple-500/30 rounded-lg p-6">
            <div className="font-bold text-cyan-300 mb-4">Advanced Settings</div>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="text-sm text-gray-400 block mb-2">Render Quality</label>
                <select
                  value={effects.quality}
                  onChange={(e) =>
                    setEffects({
                      ...effects,
                      quality: e.target.value as 'low' | 'medium' | 'high' | 'ultra',
                    })
                  }
                  className="w-full px-3 py-2 bg-purple-900/50 border border-purple-500/30 rounded"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="ultra">Ultra</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-400 block mb-2">Anti-Aliasing</label>
                <select className="w-full px-3 py-2 bg-purple-900/50 border border-purple-500/30 rounded">
                  <option value="none">None</option>
                  <option value="fxaa">FXAA</option>
                  <option value="msaa">MSAA 4x</option>
                  <option value="taa">TAA</option>
                </select>
              </div>
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-gradient-to-r from-cyan-900/20 to-blue-900/20 border border-cyan-500/30 rounded-lg p-4">
            <div className="text-sm">
              <div className="font-bold text-cyan-300 mb-2">GPU Acceleration Active</div>
              <div className="text-gray-400 text-xs">
                Reality Compositor uses WebGL/WebGPU for hardware-accelerated rendering. Visual
                effects are computed in real-time on your GPU for smooth 60fps performance.
                Disable effects if experiencing performance issues.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RealityCompositor;
