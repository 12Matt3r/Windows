/**
 * ROM Storage Engine - Handles ROM file storage using IndexedDB
 * Provides persistent storage for large ROM files that don't fit in localStorage
 */

const DB_NAME = 'Windows97ROMStorage';
const DB_VERSION = 1;
const STORE_NAME = 'roms';

export interface StoredROM {
  id: string;
  title: string;
  platform: string;
  year: number;
  romData: Uint8Array;
  uploadedAt: Date;
  isFavorite: boolean;
  playTime: number;
  lastPlayed?: Date;
}

class ROMStorageEngine {
  private db: IDBDatabase | null = null;

  /**
   * Initialize IndexedDB database
   */
  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        console.error('[ROMStorage] Failed to open database:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        console.log('[ROMStorage] Database opened successfully');
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create object store for ROMs
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const objectStore = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          objectStore.createIndex('platform', 'platform', { unique: false });
          objectStore.createIndex('title', 'title', { unique: false });
          console.log('[ROMStorage] Object store created');
        }
      };
    });
  }

  /**
   * Ensure database is initialized
   */
  private async ensureDB(): Promise<IDBDatabase> {
    if (!this.db) {
      await this.init();
    }
    if (!this.db) {
      throw new Error('Failed to initialize database');
    }
    return this.db;
  }

  /**
   * Save ROM to IndexedDB
   */
  async saveROM(rom: StoredROM): Promise<void> {
    const db = await this.ensureDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put(rom);

      request.onsuccess = () => {
        console.log(`[ROMStorage] Saved ROM: ${rom.title} (${rom.id})`);
        resolve();
      };

      request.onerror = () => {
        console.error('[ROMStorage] Failed to save ROM:', request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Get ROM from IndexedDB
   */
  async getROM(id: string): Promise<StoredROM | null> {
    const db = await this.ensureDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);

      request.onsuccess = () => {
        resolve(request.result || null);
      };

      request.onerror = () => {
        console.error('[ROMStorage] Failed to get ROM:', request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Get all ROMs from IndexedDB
   */
  async getAllROMs(): Promise<StoredROM[]> {
    const db = await this.ensureDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        resolve(request.result || []);
      };

      request.onerror = () => {
        console.error('[ROMStorage] Failed to get all ROMs:', request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Delete ROM from IndexedDB
   */
  async deleteROM(id: string): Promise<void> {
    const db = await this.ensureDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => {
        console.log(`[ROMStorage] Deleted ROM: ${id}`);
        resolve();
      };

      request.onerror = () => {
        console.error('[ROMStorage] Failed to delete ROM:', request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Update ROM metadata (favorite, play time, etc.)
   */
  async updateROM(id: string, updates: Partial<StoredROM>): Promise<void> {
    const rom = await this.getROM(id);
    if (!rom) {
      throw new Error(`ROM not found: ${id}`);
    }

    const updatedROM = { ...rom, ...updates };
    await this.saveROM(updatedROM);
  }

  /**
   * Clear all ROMs
   */
  async clearAll(): Promise<void> {
    const db = await this.ensureDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.clear();

      request.onsuccess = () => {
        console.log('[ROMStorage] Cleared all ROMs');
        resolve();
      };

      request.onerror = () => {
        console.error('[ROMStorage] Failed to clear ROMs:', request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Get storage usage statistics
   */
  async getStorageStats(): Promise<{ count: number; totalSize: number }> {
    const roms = await this.getAllROMs();
    const totalSize = roms.reduce((sum, rom) => sum + rom.romData.byteLength, 0);
    
    return {
      count: roms.length,
      totalSize,
    };
  }
}

// Export singleton instance
export const romStorage = new ROMStorageEngine();
