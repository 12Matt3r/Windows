// React Hook for PWA Features
import { useState, useEffect, useCallback } from 'react';
import { pwaManager, PWAUtils, BeforeInstallPromptEvent } from '../utils/pwa/pwaManager';

interface PWAState {
  isInstalled: boolean;
  isInstallable: boolean;
  hasUpdate: boolean;
  isOnline: boolean;
  storageUsage: number;
  storageQuota: number;
  installPromptAvailable: boolean;
}

interface PWAStateWithActions extends PWAState {
  installApp: () => Promise<boolean>;
  updateApp: () => void;
  requestPersistentStorage: () => Promise<boolean>;
  formatStorage: (bytes: number) => string;
}

export function usePWA(): PWAStateWithActions {
  const [state, setState] = useState<PWAState>({
    isInstalled: false,
    isInstallable: false,
    hasUpdate: false,
    isOnline: navigator.onLine,
    storageUsage: 0,
    storageQuota: 0,
    installPromptAvailable: false
  });

  // Update state function
  const updateState = useCallback(() => {
    setState(prev => ({
      ...prev,
      isInstalled: pwaManager.isPWA(),
      isInstallable: PWAUtils.isAddable(),
      hasUpdate: pwaManager.hasUpdate(),
      isOnline: navigator.onLine
    }));
  }, []);

  // Install app function
  const installApp = useCallback(async (): Promise<boolean> => {
    try {
      const success = await pwaManager.showInstallPrompt();
      updateState();
      return success;
    } catch (error) {
      console.error('Install app failed:', error);
      return false;
    }
  }, [updateState]);

  // Update app function
  const updateApp = useCallback(() => {
    window.location.reload();
  }, []);

  // Request persistent storage
  const requestPersistentStorage = useCallback(async (): Promise<boolean> => {
    try {
      const granted = await pwaManager.requestPersistentStorage();
      return granted;
    } catch (error) {
      console.error('Request persistent storage failed:', error);
      return false;
    }
  }, []);

  // Format storage
  const formatStorage = useCallback((bytes: number): string => {
    return PWAUtils.formatFileSize(bytes);
  }, []);

  useEffect(() => {
    // Initialize PWA manager
    const initPWA = async () => {
      try {
        await pwaManager.registerServiceWorker();
        
        // Get storage usage
        const estimate = await pwaManager.getStorageUsage();
        setState(prev => ({
          ...prev,
          storageUsage: estimate.usage || 0,
          storageQuota: estimate.quota || 0
        }));
        
        updateState();
      } catch (error) {
        console.error('PWA initialization failed:', error);
      }
    };

    initPWA();
  }, [updateState]);

  useEffect(() => {
    // Listen for PWA events
    const handleInstallAvailable = () => {
      setState(prev => ({ ...prev, installPromptAvailable: true }));
    };

    const handleInstallCompleted = () => {
      setState(prev => ({ ...prev, installPromptAvailable: false }));
    };

    const handleUpdateAvailable = () => {
      setState(prev => ({ ...prev, hasUpdate: true }));
    };

    const handleOnline = () => {
      setState(prev => ({ ...prev, isOnline: true }));
    };

    const handleOffline = () => {
      setState(prev => ({ ...prev, isOnline: false }));
    };

    // Add event listeners
    window.addEventListener('pwa-install-available', handleInstallAvailable);
    window.addEventListener('pwa-install-completed', handleInstallCompleted);
    window.addEventListener('pwa-update-available', handleUpdateAvailable);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Periodic state updates
    const interval = setInterval(updateState, 5000);

    return () => {
      window.removeEventListener('pwa-install-available', handleInstallAvailable);
      window.removeEventListener('pwa-install-completed', handleInstallCompleted);
      window.removeEventListener('pwa-update-available', handleUpdateAvailable);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, [updateState]);

  return {
    ...state,
    installApp,
    updateApp,
    requestPersistentStorage,
    formatStorage
  };
}

export default usePWA;