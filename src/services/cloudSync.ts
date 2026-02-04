// Cloud Synchronization Service
// Handles data syncing between devices and cloud storage

export interface CloudSyncConfig {
  endpoint: string;
  apiKey?: string;
  autoSync: boolean;
  syncInterval: number; // in milliseconds
  maxRetries: number;
}

export interface SyncData {
  id: string;
  type: 'game' | 'note' | 'calculator' | 'file' | 'settings';
  data: any;
  timestamp: number;
  version: string;
  deviceId: string;
}

export interface SyncStatus {
  lastSync: number | null;
  isSyncing: boolean;
  hasUnsyncedChanges: boolean;
  syncErrors: string[];
  pendingItems: number;
}

class CloudSyncService {
  private config: CloudSyncConfig;
  private deviceId: string;
  private isOnline: boolean = navigator.onLine;
  private syncQueue: SyncData[] = [];
  private syncInProgress = false;

  constructor(config: CloudSyncConfig) {
    this.config = config;
    this.deviceId = this.generateDeviceId();
    this.setupEventListeners();
    this.loadSyncQueue();
  }

  private generateDeviceId(): string {
    // Generate unique device identifier
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    ctx!.textBaseline = 'top';
    ctx!.font = '14px Arial';
    ctx!.fillText('Device fingerprint', 2, 2);
    
    const fingerprint = [
      navigator.userAgent,
      navigator.language,
      screen.width + 'x' + screen.height,
      new Date().getTimezoneOffset(),
      canvas.toDataURL()
    ].join('|');
    
    // Simple hash
    let hash = 0;
    for (let i = 0; i < fingerprint.length; i++) {
      const char = fingerprint.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    
    return 'device_' + Math.abs(hash).toString(36);
  }

  private setupEventListeners() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.triggerSync();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
    });
  }

  private async loadSyncQueue() {
    try {
      const stored = localStorage.getItem('cloud_sync_queue');
      if (stored) {
        this.syncQueue = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load sync queue:', error);
    }
  }

  private async saveSyncQueue() {
    try {
      localStorage.setItem('cloud_sync_queue', JSON.stringify(this.syncQueue));
    } catch (error) {
      console.error('Failed to save sync queue:', error);
    }
  }

  // Add data to sync queue
  async queueSync(item: Omit<SyncData, 'id' | 'timestamp' | 'deviceId'>): Promise<void> {
    const syncItem: SyncData = {
      ...item,
      id: this.generateId(),
      timestamp: Date.now(),
      deviceId: this.deviceId
    };

    this.syncQueue.push(syncItem);
    await this.saveSyncQueue();

    if (this.isOnline && this.config.autoSync) {
      this.triggerSync();
    }
  }

  // Manual sync trigger
  async triggerSync(): Promise<boolean> {
    if (this.syncInProgress || !this.isOnline || this.syncQueue.length === 0) {
      return false;
    }

    this.syncInProgress = true;

    try {
      const itemsToSync = [...this.syncQueue];
      const syncResult = await this.syncItems(itemsToSync);

      if (syncResult.success) {
        // Remove successfully synced items
        this.syncQueue = this.syncQueue.filter(item => 
          !syncResult.syncedIds.includes(item.id)
        );
        await this.saveSyncQueue();
        
        // Trigger sync event
        window.dispatchEvent(new CustomEvent('cloud-sync-completed', {
          detail: { syncedCount: syncResult.syncedIds.length }
        }));
        
        return true;
      } else {
        console.error('Sync failed:', syncResult.errors);
        return false;
      }
    } catch (error) {
      console.error('Sync operation failed:', error);
      return false;
    } finally {
      this.syncInProgress = false;
    }
  }

  // Sync items to cloud
  private async syncItems(items: SyncData[]): Promise<{
    success: boolean;
    syncedIds: string[];
    errors: string[];
  }> {
    const results = {
      success: true,
      syncedIds: [] as string[],
      errors: [] as string[]
    };

    for (const item of items) {
      try {
        const success = await this.syncSingleItem(item);
        if (success) {
          results.syncedIds.push(item.id);
        } else {
          results.errors.push(`Failed to sync ${item.type}: ${item.id}`);
          results.success = false;
        }
      } catch (error) {
        results.errors.push(`Error syncing ${item.type}: ${item.id} - ${error}`);
        results.success = false;
      }
    }

    return results;
  }

  // Sync single item
  private async syncSingleItem(item: SyncData): Promise<boolean> {
    const maxRetries = this.config.maxRetries;
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetch(this.config.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(this.config.apiKey && { 'Authorization': `Bearer ${this.config.apiKey}` })
          },
          body: JSON.stringify({
            action: 'sync',
            deviceId: this.deviceId,
            data: item
          })
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();
        return result.success === true;
      } catch (error) {
        lastError = error as Error;
        console.warn(`Sync attempt ${attempt} failed for ${item.type}:`, error);
        
        if (attempt < maxRetries) {
          // Exponential backoff
          await this.delay(Math.pow(2, attempt) * 1000);
        }
      }
    }

    console.error(`All sync attempts failed for ${item.type}:`, lastError);
    return false;
  }

  // Fetch synced data from cloud
  async fetchCloudData(): Promise<SyncData[]> {
    if (!this.isOnline) {
      throw new Error('Cannot fetch data while offline');
    }

    try {
      const response = await fetch(`${this.config.endpoint}?action=fetch&deviceId=${this.deviceId}`, {
        headers: {
          ...(this.config.apiKey && { 'Authorization': `Bearer ${this.config.apiKey}` })
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      return result.data || [];
    } catch (error) {
      console.error('Failed to fetch cloud data:', error);
      throw error;
    }
  }

  // Get sync status
  getSyncStatus(): SyncStatus {
    return {
      lastSync: this.getLastSyncTime(),
      isSyncing: this.syncInProgress,
      hasUnsyncedChanges: this.syncQueue.length > 0,
      syncErrors: this.getSyncErrors(),
      pendingItems: this.syncQueue.length
    };
  }

  private getLastSyncTime(): number | null {
    const stored = localStorage.getItem('last_sync_time');
    return stored ? parseInt(stored, 10) : null;
  }

  private getSyncErrors(): string[] {
    const stored = localStorage.getItem('sync_errors');
    return stored ? JSON.parse(stored) : [];
  }

  private generateId(): string {
    return 'sync_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Clear all queued items (use with caution)
  clearQueue(): void {
    this.syncQueue = [];
    this.saveSyncQueue();
  }

  // Export data for backup
  exportData(): string {
    return JSON.stringify({
      deviceId: this.deviceId,
      syncQueue: this.syncQueue,
      lastSync: this.getLastSyncTime()
    });
  }

  // Import data from backup
  importData(data: string): boolean {
    try {
      const parsed = JSON.parse(data);
      if (parsed.deviceId && parsed.syncQueue) {
        this.deviceId = parsed.deviceId;
        this.syncQueue = parsed.syncQueue;
        this.saveSyncQueue();
        return true;
      }
    } catch (error) {
      console.error('Failed to import data:', error);
    }
    return false;
  }
}

// Default configuration for local development
const defaultConfig: CloudSyncConfig = {
  endpoint: '/api/sync', // Replace with actual cloud endpoint
  autoSync: true,
  syncInterval: 30000, // 30 seconds
  maxRetries: 3
};

// Create global cloud sync service
export const cloudSync = new CloudSyncService(defaultConfig);

export default cloudSync;