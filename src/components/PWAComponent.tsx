// PWA Status and Installation Component
import React, { useState, useEffect } from 'react';
import { Download, RefreshCw, Wifi, WifiOff, HardDrive, CheckCircle, AlertCircle, X } from 'lucide-react';
import { usePWA } from '../hooks/usePWA';

interface PWAComponentProps {
  onClose?: () => void;
}

const PWAComponent: React.FC<PWAComponentProps> = ({ onClose }) => {
  const {
    isInstalled,
    isInstallable,
    hasUpdate,
    isOnline,
    storageUsage,
    storageQuota,
    installApp,
    updateApp,
    requestPersistentStorage,
    formatStorage
  } = usePWA();

  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [persistentStorageGranted, setPersistentStorageGranted] = useState(false);
  const [showStorageInfo, setShowStorageInfo] = useState(false);

  useEffect(() => {
    // Show install prompt when available
    if (isInstallable && !isInstalled) {
      setShowInstallPrompt(true);
    }

    // Handle custom install events
    const handleInstallAvailable = () => {
      setShowInstallPrompt(true);
    };

    const handleInstallCompleted = () => {
      setShowInstallPrompt(false);
    };

    window.addEventListener('pwa-install-available', handleInstallAvailable);
    window.addEventListener('pwa-install-completed', handleInstallCompleted);

    return () => {
      window.removeEventListener('pwa-install-available', handleInstallAvailable);
      window.removeEventListener('pwa-install-completed', handleInstallCompleted);
    };
  }, [isInstallable, isInstalled]);

  const handleInstall = async () => {
    setInstalling(true);
    try {
      const success = await installApp();
      if (success) {
        console.log('App installed successfully');
      } else {
        console.log('App installation was cancelled or failed');
      }
    } catch (error) {
      console.error('Installation failed:', error);
    } finally {
      setInstalling(false);
      setShowInstallPrompt(false);
    }
  };

  const handleUpdate = () => {
    updateApp();
  };

  const handleRequestPersistentStorage = async () => {
    const granted = await requestPersistentStorage();
    setPersistentStorageGranted(granted);
  };

  const storagePercentage = storageQuota > 0 ? (storageUsage / storageQuota) * 100 : 0;

  return (
    <div style={{
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      backgroundColor: '#C0C0C0',
      border: '2px outset #808080',
      boxShadow: '4px 4px 8px rgba(0,0,0,0.5)',
      padding: '20px',
      minWidth: '400px',
      maxWidth: '500px',
      zIndex: 1000,
      fontFamily: 'MS Sans Serif, sans-serif',
      fontSize: '11px'
    }}>
      {/* Header */}
      <div style={{
        backgroundColor: '#000080',
        color: 'white',
        padding: '4px 8px',
        margin: '-20px -20px 15px -20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Download size={16} />
          <span style={{ fontWeight: 'bold' }}>Windows 97 Ultimate - PWA</span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'white',
              cursor: 'pointer',
              padding: '0',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Installation Status */}
      <div style={{ marginBottom: '15px' }}>
        <h3 style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#000' }}>Installation Status</h3>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
          {isInstalled ? (
            <CheckCircle size={16} color="green" />
          ) : (
            <AlertCircle size={16} color="orange" />
          )}
          <span>
            {isInstalled ? 'Installed as PWA' : 'Not installed'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
          {isOnline ? (
            <Wifi size={16} color="green" />
          ) : (
            <WifiOff size={16} color="red" />
          )}
          <span>
            {isOnline ? 'Online' : 'Offline'}
          </span>
        </div>

        {hasUpdate && (
          <div style={{ 
            backgroundColor: '#FFFFE0', 
            border: '1px solid #D0D0D0', 
            padding: '8px', 
            marginTop: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div>
              <strong>Update Available!</strong>
              <div style={{ fontSize: '10px', marginTop: '2px' }}>
                A new version of Windows 97 Ultimate is available.
              </div>
            </div>
            <button
              onClick={handleUpdate}
              style={{
                backgroundColor: '#C0C0C0',
                border: '2px outset #808080',
                padding: '4px 8px',
                cursor: 'pointer',
                fontSize: '10px'
              }}
            >
              <RefreshCw size={12} style={{ marginRight: '4px' }} />
              Update
            </button>
          </div>
        )}
      </div>

      {/* Install Prompt */}
      {showInstallPrompt && !isInstalled && (
        <div style={{ 
          backgroundColor: '#E0E0E0', 
          border: '2px inset #808080', 
          padding: '12px', 
          marginBottom: '15px',
          textAlign: 'center'
        }}>
          <div style={{ marginBottom: '8px' }}>
            <Download size={24} color="#008080" />
          </div>
          <div style={{ marginBottom: '10px' }}>
            <strong>Install Windows 97 Ultimate</strong>
            <div style={{ fontSize: '10px', marginTop: '4px' }}>
              Get the full experience with offline support and native app features
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
            <button
              onClick={handleInstall}
              disabled={installing}
              style={{
                backgroundColor: '#C0C0C0',
                border: '2px outset #808080',
                padding: '6px 12px',
                cursor: installing ? 'not-allowed' : 'pointer',
                fontSize: '11px'
              }}
            >
              {installing ? 'Installing...' : 'Install App'}
            </button>
            <button
              onClick={() => setShowInstallPrompt(false)}
              style={{
                backgroundColor: '#C0C0C0',
                border: '2px outset #808080',
                padding: '6px 12px',
                cursor: 'pointer',
                fontSize: '11px'
              }}
            >
              Not Now
            </button>
          </div>
        </div>
      )}

      {/* Storage Information */}
      <div style={{ marginBottom: '15px' }}>
        <h3 style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#000' }}>Storage</h3>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
          <HardDrive size={16} />
          <span>
            {formatStorage(storageUsage)} of {formatStorage(storageQuota)} used
          </span>
        </div>

        {/* Storage usage bar */}
        <div style={{
          width: '100%',
          height: '8px',
          backgroundColor: '#E0E0E0',
          border: '1px inset #808080',
          marginBottom: '8px'
        }}>
          <div style={{
            width: `${Math.min(storagePercentage, 100)}%`,
            height: '100%',
            backgroundColor: storagePercentage > 80 ? '#FF0000' : storagePercentage > 60 ? '#FF8000' : '#008000',
            transition: 'width 0.3s ease'
          }} />
        </div>

        {!persistentStorageGranted && (
          <button
            onClick={handleRequestPersistentStorage}
            style={{
              backgroundColor: '#C0C0C0',
              border: '2px outset #808080',
              padding: '4px 8px',
              cursor: 'pointer',
              fontSize: '10px',
              width: '100%'
            }}
          >
            Request Persistent Storage
          </button>
        )}

        {persistentStorageGranted && (
          <div style={{ 
            fontSize: '10px', 
            color: 'green', 
            textAlign: 'center',
            marginTop: '4px'
          }}>
            ✓ Persistent storage granted
          </div>
        )}
      </div>

      {/* PWA Features */}
      <div style={{ marginBottom: '15px' }}>
        <h3 style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#000' }}>PWA Features</h3>
        
        <div style={{ fontSize: '10px', lineHeight: '1.4' }}>
          <div>✓ Offline support</div>
          <div>✓ Install to home screen</div>
          <div>✓ Cross-platform compatibility</div>
          <div>✓ Background sync</div>
          <div>✓ Push notifications</div>
          <div>✓ Responsive design</div>
        </div>
      </div>

      {/* Platform Information */}
      <div style={{ fontSize: '10px', color: '#666', textAlign: 'center' }}>
        {isInstalled && (
          <div style={{ marginBottom: '4px' }}>
            Running as installed PWA
          </div>
        )}
        <div>
          Platform: {navigator.platform} | 
          User Agent: {navigator.userAgent.includes('Mobile') ? 'Mobile' : 'Desktop'}
        </div>
      </div>
    </div>
  );
};

export default PWAComponent;