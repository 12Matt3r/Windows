/**
 * Program Storage Engine - Handles installed program storage using IndexedDB
 * Provides persistent storage for installed programs data
 */

import type { InstalledProgram } from '../engine/InstallerEngine';

const DB_NAME = 'Windows97ProgramStorage';
const DB_VERSION = 1;
const STORE_NAME = 'programs';

class ProgramStorageEngine {
  private db: IDBDatabase | null = null;

  /**
   * Initialize IndexedDB database
   */
  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        console.error('[ProgramStorage] Failed to open database:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        console.log('[ProgramStorage] Database opened successfully');
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create object store for programs
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const objectStore = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          objectStore.createIndex('category', 'category', { unique: false });
          objectStore.createIndex('name', 'name', { unique: false });
          console.log('[ProgramStorage] Object store created');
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
   * Save program to IndexedDB
   */
  async saveProgram(program: InstalledProgram): Promise<void> {
    const db = await this.ensureDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put(program);

      request.onsuccess = () => {
        console.log(`[ProgramStorage] Saved program: ${program.name} (${program.id})`);
        resolve();
      };

      request.onerror = () => {
        console.error('[ProgramStorage] Failed to save program:', request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Get program from IndexedDB
   */
  async getProgram(id: string): Promise<InstalledProgram | null> {
    const db = await this.ensureDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);

      request.onsuccess = () => {
        resolve(request.result || null);
      };

      request.onerror = () => {
        console.error('[ProgramStorage] Failed to get program:', request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Get all programs from IndexedDB
   */
  async getAllPrograms(): Promise<InstalledProgram[]> {
    const db = await this.ensureDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        resolve(request.result || []);
      };

      request.onerror = () => {
        console.error('[ProgramStorage] Failed to get all programs:', request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Delete program from IndexedDB
   */
  async deleteProgram(id: string): Promise<void> {
    const db = await this.ensureDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => {
        console.log(`[ProgramStorage] Deleted program: ${id}`);
        resolve();
      };

      request.onerror = () => {
        console.error('[ProgramStorage] Failed to delete program:', request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Update program metadata
   */
  async updateProgram(id: string, updates: Partial<InstalledProgram>): Promise<void> {
    const program = await this.getProgram(id);
    if (!program) {
      throw new Error(`Program not found: ${id}`);
    }

    const updatedProgram = { ...program, ...updates };
    await this.saveProgram(updatedProgram);
  }

  /**
   * Clear all programs
   */
  async clearAll(): Promise<void> {
    const db = await this.ensureDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.clear();

      request.onsuccess = () => {
        console.log('[ProgramStorage] Cleared all programs');
        resolve();
      };

      request.onerror = () => {
        console.error('[ProgramStorage] Failed to clear programs:', request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Check if any programs exist
   */
  async hasPrograms(): Promise<boolean> {
    const programs = await this.getAllPrograms();
    return programs.length > 0;
  }
}

// Export singleton instance
export const programStorage = new ProgramStorageEngine();
