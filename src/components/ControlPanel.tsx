import { useThemeStore } from '../store/themeStore';
import { Palette, Monitor, Shield, HardDrive, Globe, Volume2, Settings, Zap, Cpu, Database } from 'lucide-react';
import { compatibilityEngine } from '../engine/CompatibilityEngine';
import { useEffect, useState } from 'react';

const ControlPanel = () => {
  const {
    currentTheme,
    setTheme,
    compatibilityMode,
    enableXPCompatibility,
    enableVistaCompatibility,
    setCompatibilityMode,
    setXPCompatibility,
    setVistaCompatibility,
  } = useThemeStore();

  const [runtimeStatus, setRuntimeStatus] = useState(compatibilityEngine.getRuntimeStatus());

  // Synchronize compatibility engine with UI state
  useEffect(() => {
    if (compatibilityMode) {
      if (enableXPCompatibility) {
        compatibilityEngine.enableDotNetFramework(['2.0', '3.5']);
        compatibilityEngine.enableDirectX(['9', '10']);
      }
      if (enableVistaCompatibility) {
        compatibilityEngine.enableDotNetFramework(['2.0', '3.5', '3.5.1']);
        compatibilityEngine.enableDirectX(['10', '11']);
      }
    } else {
      compatibilityEngine.reset();
    }
    setRuntimeStatus(compatibilityEngine.getRuntimeStatus());
  }, [compatibilityMode, enableXPCompatibility, enableVistaCompatibility]);

  const controlPanelItems = [
    {
      icon: <Palette size={32} />,
      title: 'Display & Themes',
      description: 'Change theme and visual appearance',
      action: 'themes',
    },
    {
      icon: <Shield size={32} />,
      title: 'Compatibility Settings',
      description: 'Configure program compatibility options',
      action: 'compatibility',
    },
    {
      icon: <Monitor size={32} />,
      title: 'System Properties',
      description: 'View system information and settings',
      action: 'system',
    },
    {
      icon: <HardDrive size={32} />,
      title: 'Program Management',
      description: 'Add or remove programs',
      action: 'programs',
    },
    {
      icon: <Globe size={32} />,
      title: 'Network Settings',
      description: 'Configure network and internet',
      action: 'network',
    },
    {
      icon: <Volume2 size={32} />,
      title: 'Sound & Audio',
      description: 'Adjust sound settings',
      action: 'sound',
    },
  ];

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b-2 border-gray-300 bg-gradient-to-b from-gray-100 to-gray-200">
        <div className="flex items-center gap-3">
          <Settings size={32} className="text-blue-600" />
          <div>
            <h2 className="text-xl font-bold text-gray-800">Control Panel</h2>
            <p className="text-sm text-gray-600">Configure your Windows 97 Ultimate system</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* Theme Switcher Section */}
        <div className="mb-6 p-4 bg-blue-50 border-2 border-blue-200">
          <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
            <Palette size={20} />
            Theme Selection
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setTheme('windows97')}
              className={`p-4 border-2 transition-all ${
                currentTheme === 'windows97'
                  ? 'border-blue-600 bg-blue-100'
                  : 'border-gray-300 bg-white hover:border-blue-400'
              }`}
            >
              <div className="text-4xl mb-2">💻</div>
              <div className="font-bold text-sm">Windows 97 Classic</div>
              <div className="text-xs text-gray-600 mt-1">Original teal & gray theme</div>
            </button>
            <button
              onClick={() => setTheme('windowsXP')}
              className={`p-4 border-2 transition-all ${
                currentTheme === 'windowsXP'
                  ? 'border-blue-600 bg-blue-100'
                  : 'border-gray-300 bg-white hover:border-blue-400'
              }`}
            >
              <div className="text-4xl mb-2">🪟</div>
              <div className="font-bold text-sm">Windows XP Luna</div>
              <div className="text-xs text-gray-600 mt-1">Modern blue & green theme</div>
            </button>
          </div>
        </div>

        {/* Compatibility Settings */}
        <div className="mb-6 p-4 bg-green-50 border-2 border-green-200">
          <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
            <Shield size={20} />
            Program Compatibility
          </h3>
          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={compatibilityMode}
                onChange={(e) => setCompatibilityMode(e.target.checked)}
                className="w-4 h-4"
              />
              <div>
                <div className="font-semibold text-sm">Enable Compatibility Mode</div>
                <div className="text-xs text-gray-600">
                  Allow programs from different Windows versions to run
                </div>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={enableXPCompatibility}
                onChange={(e) => setXPCompatibility(e.target.checked)}
                disabled={!compatibilityMode}
                className="w-4 h-4"
              />
              <div>
                <div className="font-semibold text-sm">Windows XP Compatibility</div>
                <div className="text-xs text-gray-600">
                  Support Windows XP applications (.NET 2.0/3.5, DirectX 9)
                </div>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={enableVistaCompatibility}
                onChange={(e) => setVistaCompatibility(e.target.checked)}
                disabled={!compatibilityMode}
                className="w-4 h-4"
              />
              <div>
                <div className="font-semibold text-sm">Windows Vista Compatibility</div>
                <div className="text-xs text-gray-600">
                  Support Windows Vista applications (DirectX 10/11, Aero effects)
                </div>
              </div>
            </label>
          </div>
        </div>

        {/* Control Panel Items Grid */}
        <div className="grid grid-cols-2 gap-4">
          {controlPanelItems.map((item, index) => (
            <button
              key={index}
              className="p-4 bg-white border-2 border-gray-300 hover:border-blue-400 hover:shadow-md transition-all text-left"
            >
              <div className="flex items-start gap-3">
                <div className="text-blue-600">{item.icon}</div>
                <div>
                  <div className="font-bold text-sm text-gray-800">{item.title}</div>
                  <div className="text-xs text-gray-600 mt-1">{item.description}</div>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Runtime Status */}
        {compatibilityMode && (
          <div className="mt-6 p-4 bg-yellow-50 border-2 border-yellow-200">
            <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
              <Cpu size={20} />
              Compatibility Runtime Status
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">.NET Framework:</span>
                <span className={`font-semibold text-xs px-2 py-1 rounded ${
                  runtimeStatus.dotNetVersion.length > 0 ? 'bg-green-200 text-green-800' : 'bg-gray-200 text-gray-600'
                }`}>
                  {runtimeStatus.dotNetVersion.length > 0 
                    ? `v${runtimeStatus.dotNetVersion.join(', v')}`
                    : 'Disabled'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">DirectX:</span>
                <span className={`font-semibold text-xs px-2 py-1 rounded ${
                  runtimeStatus.directXVersion.length > 0 ? 'bg-green-200 text-green-800' : 'bg-gray-200 text-gray-600'
                }`}>
                  {runtimeStatus.directXVersion.length > 0 
                    ? `DX${runtimeStatus.directXVersion.join(', DX')}`
                    : 'Disabled'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Running Processes:</span>
                <span className="font-semibold">{runtimeStatus.processCount}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Memory Usage:</span>
                <span className="font-semibold">{(runtimeStatus.memoryUsage / 1024).toFixed(2)} MB</span>
              </div>
            </div>
          </div>
        )}

        {/* System Information */}
        <div className="mt-6 p-4 bg-gray-50 border-2 border-gray-300">
          <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
            <Zap size={20} />
            System Information
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Operating System:</span>
              <span className="font-semibold">Windows 97 Ultimate</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Current Theme:</span>
              <span className="font-semibold">
                {currentTheme === 'windows97' ? 'Windows 97 Classic' : 'Windows XP Luna'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Compatibility Mode:</span>
              <span className={`font-semibold ${compatibilityMode ? 'text-green-600' : 'text-gray-500'}`}>
                {compatibilityMode ? 'Enabled' : 'Disabled'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Supported Platforms:</span>
              <span className="font-semibold text-xs">
                Win97 {enableXPCompatibility && '| WinXP'} {enableVistaCompatibility && '| Vista'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Registry Access:</span>
              <span className={`font-semibold text-xs px-2 py-1 rounded ${
                runtimeStatus.registryAccess ? 'bg-green-200 text-green-800' : 'bg-gray-200 text-gray-600'
              }`}>
                {runtimeStatus.registryAccess ? 'Enabled' : 'Disabled'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-3 border-t-2 border-gray-300 bg-gray-100 text-xs text-gray-600 text-center">
        Windows 97 Ultimate Control Panel - Manage your system settings
      </div>
    </div>
  );
};

export default ControlPanel;
