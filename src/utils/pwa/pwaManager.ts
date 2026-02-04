// PWA Registration and Management Utilities

export interface PWAInstallPrompt {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

class PWAManager {
  private deferredPrompt: BeforeInstallPromptEvent | null = null;
  private isInstalled = false;
  private updateAvailable = false;

  constructor() {
    this.init();
  }

  private init() {
    // Check if app is already installed
    this.checkInstallationStatus();
    
    // Listen for install prompt
    this.setupInstallPromptListener();
    
    // Listen for app installed
    this.setupInstalledListener();
    
    // Listen for updates
    this.setupUpdateListener();
  }

  private checkInstallationStatus() {
    // Check if running as PWA
    if (window.matchMedia('(display-mode: standalone)').matches) {
      this.isInstalled = true;
    }
    
    // Check if in iOS standalone mode
    if ((window.navigator as any).standalone === true) {
      this.isInstalled = true;
    }
  }

  private setupInstallPromptListener() {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e as BeforeInstallPromptEvent;
      
      // Show custom install UI or trigger UI update
      this.showInstallButton();
    });
  }

  private setupInstalledListener() {
    window.addEventListener('appinstalled', () => {
      console.log('PWA was installed');
      this.isInstalled = true;
      this.hideInstallButton();
      this.deferredPrompt = null;
    });
  }

  private setupUpdateListener() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        this.updateAvailable = true;
        this.showUpdateNotification();
      });
    }
  }

  async registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/'
        });
        
        console.log('Service Worker registered:', registration);
        
        // Check for updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                this.updateAvailable = true;
                this.showUpdateNotification();
              }
            });
          }
        });
        
        return registration;
      } catch (error) {
        console.error('Service Worker registration failed:', error);
        throw error;
      }
    }
  }

  async showInstallPrompt(): Promise<boolean> {
    if (!this.deferredPrompt) {
      return false;
    }

    try {
      await this.deferredPrompt.prompt();
      const choiceResult = await this.deferredPrompt.userChoice;
      
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted PWA install');
        return true;
      } else {
        console.log('User dismissed PWA install');
        return false;
      }
    } catch (error) {
      console.error('Install prompt failed:', error);
      return false;
    } finally {
      this.deferredPrompt = null;
    }
  }

  private showInstallButton() {
    // Emit custom event to show install UI
    window.dispatchEvent(new CustomEvent('pwa-install-available'));
  }

  private hideInstallButton() {
    // Emit custom event to hide install UI
    window.dispatchEvent(new CustomEvent('pwa-install-completed'));
  }

  private showUpdateNotification() {
    // Emit custom event to show update notification
    window.dispatchEvent(new CustomEvent('pwa-update-available'));
  }

  // Check if app is running in PWA mode
  isPWA(): boolean {
    return this.isInstalled;
  }

  // Check if update is available
  hasUpdate(): boolean {
    return this.updateAvailable;
  }

  // Get install platform information
  getInstallPlatform(): string | null {
    if (this.deferredPrompt) {
      return this.deferredPrompt.platforms.join(', ');
    }
    return null;
  }

  // Request persistent storage
  async requestPersistentStorage(): Promise<boolean> {
    if ('storage' in navigator && 'persist' in navigator.storage) {
      try {
        const isPersisted = await navigator.storage.persist();
        console.log('Persistent storage:', isPersisted);
        return isPersisted;
      } catch (error) {
        console.error('Failed to request persistent storage:', error);
        return false;
      }
    }
    return false;
  }

  // Get storage usage
  async getStorageUsage(): Promise<StorageEstimate> {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      try {
        return await navigator.storage.estimate();
      } catch (error) {
        console.error('Failed to get storage estimate:', error);
        return { usage: 0, quota: 0 };
      }
    }
    return { usage: 0, quota: 0 };
  }
}

// Create global PWA manager instance
export const pwaManager = new PWAManager();

// Utility functions
export const PWAUtils = {
  // Check if device supports PWA features
  isSupported(): boolean {
    return 'serviceWorker' in navigator && 'PushManager' in window;
  },

  // Check if device is iOS
  isIOS(): boolean {
    return /iPad|iPhone|iPod/.test(navigator.userAgent);
  },

  // Check if device is Android
  isAndroid(): boolean {
    return /Android/.test(navigator.userAgent);
  },

  // Check if app is addable to home screen
  isAddable(): boolean {
    return this.isSupported() && !pwaManager.isPWA();
  },

  // Format file size for display
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
};

export default pwaManager;