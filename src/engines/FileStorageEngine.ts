// FileStorageEngine.ts - IndexedDB-based file storage system
// Manages persistent storage of user files with folder organization

export interface StoredFile {
  id: string;
  name: string;
  type: string;
  size: number;
  data: ArrayBuffer;
  thumbnail?: string;
  folderId: string;
  uploadedAt: Date;
  modifiedAt: Date;
}

export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  createdAt: Date;
  modifiedAt: Date;
}

export class FileStorageEngine {
  private dbName = 'Windows97FileSystem';
  private version = 1;
  private db: IDBDatabase | null = null;
  
  // Storage quota (50MB for demo)
  private readonly MAX_STORAGE_SIZE = 50 * 1024 * 1024;

  constructor() {
    this.initDatabase();
  }

  private async initDatabase(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Files object store
        if (!db.objectStoreNames.contains('files')) {
          const fileStore = db.createObjectStore('files', { keyPath: 'id' });
          fileStore.createIndex('folderId', 'folderId', { unique: false });
          fileStore.createIndex('type', 'type', { unique: false });
          fileStore.createIndex('uploadedAt', 'uploadedAt', { unique: false });
        }

        // Folders object store
        if (!db.objectStoreNames.contains('folders')) {
          const folderStore = db.createObjectStore('folders', { keyPath: 'id' });
          folderStore.createIndex('parentId', 'parentId', { unique: false });
        }
      };
    });
  }

  private async ensureDb(): Promise<IDBDatabase> {
    if (!this.db) {
      await this.initDatabase();
    }
    return this.db!;
  }

  // File operations
  async saveFile(file: File, folderId: string = 'root'): Promise<StoredFile> {
    const db = await this.ensureDb();
    
    // Check storage quota
    const currentSize = await this.getTotalStorageSize();
    if (currentSize + file.size > this.MAX_STORAGE_SIZE) {
      throw new Error('Storage quota exceeded. Please delete some files.');
    }

    const arrayBuffer = await file.arrayBuffer();
    const thumbnail = await this.generateThumbnail(file);

    const storedFile: StoredFile = {
      id: this.generateId(),
      name: file.name,
      type: file.type,
      size: file.size,
      data: arrayBuffer,
      thumbnail,
      folderId,
      uploadedAt: new Date(),
      modifiedAt: new Date(),
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['files'], 'readwrite');
      const store = transaction.objectStore('files');
      const request = store.add(storedFile);

      request.onsuccess = () => resolve(storedFile);
      request.onerror = () => reject(request.error);
    });
  }

  async getFile(id: string): Promise<StoredFile | null> {
    const db = await this.ensureDb();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['files'], 'readonly');
      const store = transaction.objectStore('files');
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async getFilesInFolder(folderId: string): Promise<StoredFile[]> {
    const db = await this.ensureDb();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['files'], 'readonly');
      const store = transaction.objectStore('files');
      const index = store.index('folderId');
      const request = index.getAll(folderId);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async deleteFile(id: string): Promise<void> {
    const db = await this.ensureDb();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['files'], 'readwrite');
      const store = transaction.objectStore('files');
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async updateFile(id: string, updates: Partial<StoredFile>): Promise<void> {
    const db = await this.ensureDb();
    const file = await this.getFile(id);
    
    if (!file) throw new Error('File not found');

    const updatedFile = { ...file, ...updates, modifiedAt: new Date() };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['files'], 'readwrite');
      const store = transaction.objectStore('files');
      const request = store.put(updatedFile);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // Folder operations
  async createFolder(name: string, parentId: string | null = null): Promise<Folder> {
    const db = await this.ensureDb();

    const folder: Folder = {
      id: this.generateId(),
      name,
      parentId,
      createdAt: new Date(),
      modifiedAt: new Date(),
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['folders'], 'readwrite');
      const store = transaction.objectStore('folders');
      const request = store.add(folder);

      request.onsuccess = () => resolve(folder);
      request.onerror = () => reject(request.error);
    });
  }

  async getFolder(id: string): Promise<Folder | null> {
    const db = await this.ensureDb();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['folders'], 'readonly');
      const store = transaction.objectStore('folders');
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async getFoldersInFolder(parentId: string | null): Promise<Folder[]> {
    const db = await this.ensureDb();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['folders'], 'readonly');
      const store = transaction.objectStore('folders');
      const index = store.index('parentId');
      const request = index.getAll(parentId);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async deleteFolder(id: string): Promise<void> {
    const db = await this.ensureDb();

    // Delete all files in folder
    const files = await this.getFilesInFolder(id);
    for (const file of files) {
      await this.deleteFile(file.id);
    }

    // Delete all subfolders recursively
    const subfolders = await this.getFoldersInFolder(id);
    for (const subfolder of subfolders) {
      await this.deleteFolder(subfolder.id);
    }

    // Delete folder itself
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['folders'], 'readwrite');
      const store = transaction.objectStore('folders');
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async renameFolder(id: string, newName: string): Promise<void> {
    const db = await this.ensureDb();
    const folder = await this.getFolder(id);
    
    if (!folder) throw new Error('Folder not found');

    const updatedFolder = { ...folder, name: newName, modifiedAt: new Date() };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['folders'], 'readwrite');
      const store = transaction.objectStore('folders');
      const request = store.put(updatedFolder);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async renameFile(id: string, newName: string): Promise<void> {
    await this.updateFile(id, { name: newName });
  }

  async moveFolder(id: string, newParentId: string | null): Promise<void> {
    const db = await this.ensureDb();
    const folder = await this.getFolder(id);
    
    if (!folder) throw new Error('Folder not found');

    const updatedFolder = { ...folder, parentId: newParentId, modifiedAt: new Date() };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['folders'], 'readwrite');
      const store = transaction.objectStore('folders');
      const request = store.put(updatedFolder);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // Utility functions
  private async generateThumbnail(file: File): Promise<string | undefined> {
    if (!file.type.startsWith('image/')) return undefined;

    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) return resolve(undefined);

          // Create thumbnail (max 200x200)
          const maxSize = 200;
          let width = img.width;
          let height = img.height;

          if (width > height && width > maxSize) {
            height = (height * maxSize) / width;
            width = maxSize;
          } else if (height > maxSize) {
            width = (width * maxSize) / height;
            height = maxSize;
          }

          canvas.width = width;
          canvas.height = height;
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.7));
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
  }

  private async getTotalStorageSize(): Promise<number> {
    const db = await this.ensureDb();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['files'], 'readonly');
      const store = transaction.objectStore('files');
      const request = store.getAll();

      request.onsuccess = () => {
        const files = request.result as StoredFile[];
        const totalSize = files.reduce((sum, file) => sum + file.size, 0);
        resolve(totalSize);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getStorageInfo(): Promise<{ used: number; total: number; percentage: number }> {
    const used = await this.getTotalStorageSize();
    const total = this.MAX_STORAGE_SIZE;
    const percentage = (used / total) * 100;

    return { used, total, percentage };
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // Initialize default folders
  async initializeDefaultFolders(): Promise<void> {
    const folders = await this.getFoldersInFolder(null);
    if (folders.length === 0) {
      await this.createFolder('My Pictures', null);
      await this.createFolder('My Music', null);
      await this.createFolder('My Videos', null);
      await this.createFolder('Documents', null);
    }
  }
}

// Singleton instance
export const fileStorage = new FileStorageEngine();
