import { useState, useEffect } from 'react';
import { Wifi, WifiOff, Phone, Settings, Activity } from 'lucide-react';
import { dialupEngine, type ConnectionConfig, type ConnectionStatus } from '../engine/DialupEngine';

const DialupConnector = () => {
  const [config, setConfig] = useState<ConnectionConfig>({
    ispName: 'NetZero',
    username: 'user1997',
    password: '********',
    phoneNumber: '1-800-555-1234',
    speed: '56k',
  });

  const [status, setStatus] = useState<ConnectionStatus>(dialupEngine.getStatus());
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const unsubscribe = dialupEngine.onStatusChange((newStatus) => {
      setStatus(newStatus);
    });

    return () => unsubscribe();
  }, []);

  const handleConnect = async () => {
    await dialupEngine.connect(config);
  };

  const handleDisconnect = () => {
    dialupEngine.disconnect();
  };

  const stats = dialupEngine.getNetworkStats();

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b-2 border-gray-300 bg-gradient-to-b from-blue-100 to-blue-200">
        <div className="flex items-center gap-3">
          {status.isConnected ? (
            <Wifi size={32} className="text-green-600" />
          ) : (
            <WifiOff size={32} className="text-gray-600" />
          )}
          <div>
            <h2 className="text-xl font-bold text-gray-800">Dial-Up Networking</h2>
            <p className="text-sm text-gray-600">56k Modem Connection Manager</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {/* Connection Status Card */}
        <div className={`p-4 border-2 rounded mb-4 ${
          status.isConnected 
            ? 'bg-green-50 border-green-300' 
            : status.isConnecting 
            ? 'bg-yellow-50 border-yellow-300'
            : 'bg-gray-50 border-gray-300'
        }`}>
          <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
            <Activity size={20} />
            Connection Status
          </h3>
          
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Status:</span>
              <span className={`font-semibold ${
                status.isConnected ? 'text-green-600' :
                status.isConnecting ? 'text-yellow-600' :
                status.stage === 'error' ? 'text-red-600' :
                'text-gray-600'
              }`}>
                {status.message}
              </span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-600">Connection Speed:</span>
              <span className="font-semibold">{status.speed}</span>
            </div>
            
            {status.isConnected && (
              <>
                <div className="flex justify-between">
                  <span className="text-gray-600">Connected Time:</span>
                  <span className="font-semibold">
                    {dialupEngine.formatTime(status.connectionTime)}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Bytes Received:</span>
                  <span className="font-semibold">{dialupEngine.formatBytes(stats.bytesReceived)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Bytes Sent:</span>
                  <span className="font-semibold">{dialupEngine.formatBytes(stats.bytesSent)}</span>
                </div>
              </>
            )}
          </div>

          {/* Progress Bar (when connecting) */}
          {status.isConnecting && (
            <div className="mt-4">
              <div className="w-full h-6 bg-gray-200 border-2 border-gray-400">
                <div
                  className="h-full bg-gradient-to-r from-blue-400 to-blue-600 flex items-center justify-center transition-all duration-500"
                  style={{ width: `${status.progress}%` }}
                >
                  <span className="text-white font-bold text-xs">
                    {status.progress}%
                  </span>
                </div>
              </div>
            </div>
          )}

          {status.error && (
            <div className="mt-3 p-2 bg-red-100 border-2 border-red-300 rounded">
              <p className="text-red-800 text-xs">{status.error}</p>
            </div>
          )}
        </div>

        {/* Connection Settings */}
        <div className="p-4 bg-white border-2 border-gray-300 rounded mb-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-gray-800 flex items-center gap-2">
              <Settings size={20} />
              Connection Settings
            </h3>
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="text-xs text-blue-600 hover:text-blue-800"
            >
              {showSettings ? 'Hide' : 'Show'} Details
            </button>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">ISP:</span>
              <span className="font-semibold">{config.ispName}</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-600">Phone Number:</span>
              <span className="font-semibold">{config.phoneNumber}</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-600">Modem Speed:</span>
              <span className="font-semibold">{config.speed}</span>
            </div>

            {showSettings && (
              <>
                <div className="pt-2 border-t-2 border-gray-200 mt-2">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Username:</span>
                    <span className="font-semibold">{config.username}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Password:</span>
                    <span className="font-semibold">{config.password}</span>
                  </div>
                </div>

                {/* Speed Selection */}
                <div className="pt-2 border-t-2 border-gray-200 mt-2">
                  <label className="text-gray-600 block mb-1">Connection Speed:</label>
                  <select
                    value={config.speed}
                    onChange={(e) => setConfig({ ...config, speed: e.target.value as any })}
                    className="w-full p-1 border-2 border-gray-400 text-sm"
                    disabled={status.isConnected || status.isConnecting}
                  >
                    <option value="28.8k">28.8 kbps</option>
                    <option value="33.6k">33.6 kbps</option>
                    <option value="56k">56 kbps (V.90)</option>
                  </select>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Information Box */}
        <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded">
          <h4 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
            <Phone size={18} />
            Connection Information
          </h4>
          <ul className="text-xs text-gray-700 space-y-1">
            <li>• Authentic 56k modem sound effects during connection</li>
            <li>• Realistic dial-up speeds (24-53 kbps typical)</li>
            <li>• Connection time and data transfer tracking</li>
            <li>• Period-appropriate ISP simulation</li>
            <li>• Disconnect to change settings</li>
          </ul>
        </div>
      </div>

      {/* Connection Controls */}
      <div className="p-4 border-t-2 border-gray-300 bg-gray-100">
        <div className="flex gap-3 justify-center">
          {!status.isConnected && !status.isConnecting && (
            <button
              onClick={handleConnect}
              className="px-8 py-3 bg-green-600 hover:bg-green-700 text-white font-bold border-2 border-green-800 shadow-md hover:shadow-lg transition-all flex items-center gap-2"
            >
              <Phone size={18} />
              Connect
            </button>
          )}

          {status.isConnected && (
            <button
              onClick={handleDisconnect}
              className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white font-bold border-2 border-red-800 shadow-md hover:shadow-lg transition-all flex items-center gap-2"
            >
              <WifiOff size={18} />
              Disconnect
            </button>
          )}

          {status.isConnecting && (
            <button
              disabled
              className="px-8 py-3 bg-gray-400 text-white font-bold border-2 border-gray-600 cursor-not-allowed"
            >
              Connecting...
            </button>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="p-2 border-t-2 border-gray-300 bg-gray-50 text-xs text-gray-600 text-center">
        Dial-Up Networking - Windows 97 Ultimate | Authentic 56k Modem Experience
      </div>
    </div>
  );
};

export default DialupConnector;
