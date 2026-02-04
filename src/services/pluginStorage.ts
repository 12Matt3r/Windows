/**
 * Plugin Storage Service for Windows 97 Ultimate
 * Handles plugin data persistence, backups, and migrations
 */

import { 
  PluginManifest, 
  PluginInstance, 
  PluginStoreEntry,
  PluginBackup,
  PluginMigration,
  PluginError
} from '../types/plugin';
import { fileStorage } from '../engines/FileStorageEngine';

class PluginStorageService {
  private readonly BASE_PATH = '/plugins';
  private readonly DATABASE_FILE = `${this.BASE_PATH}/database.json`;
  private readonly BACKUP_DIR = `${this.BASE_PATH}/backups`;
  private readonly DATA_DIR = `${this.BASE_PATH}/data`;
  private readonly INSTALLED_DIR = `${this.BASE_PATH}/installed`;
  private readonly TEMP_DIR = `${this.BASE_PATH}/temp`;

  constructor() {
    this.initializeDirectories();
  }

  /**
   * Initialize plugin storage directories
   */
  private async initializeDirectories(): Promise<void> {
    const directories = [
      this.BASE_PATH,
      this.BACKUP_DIR,
      this.DATA_DIR,
      this.INSTALLED_DIR,
      this.TEMP_DIR
    ];

    for (const dir of directories) {
      try {
        await fileStorage.createDirectory(dir);
      } catch (error) {
        console.warn(`Failed to create directory ${dir}:`, error);
      }
    }
  }

  /**
   * Save plugin to storage
   */
  async savePlugin(manifest: PluginManifest, options?: { force?: boolean; skipValidation?: boolean }): Promise<void> {
    try {
      // Validate plugin before saving
      if (!options?.skipValidation) {
        await this.validatePluginForStorage(manifest);
      }

      const pluginId = manifest.id;
      const pluginDir = `${this.INSTALLED_DIR}/${pluginId}`;
      
      // Create plugin directory
      await fileStorage.createDirectory(pluginDir);

      // Save manifest
      await fileStorage.saveFile(
        `${pluginDir}/manifest.json`,
        JSON.stringify(manifest, null, 2)
      );

      // Update database
      await this.updatePluginDatabase(manifest, {
        installed: true,
        enabled: false,
        rating: manifest.rating || 0,
        downloads: manifest.downloads || 0,
        category: manifest.category,
        lastChecked: new Date().toISOString(),
        userData: {}
      });

      console.log(`✅ Plugin saved: ${pluginId}`);

    } catch (error) {
      const pluginError = new Error(`Failed to save plugin: ${error}`) as PluginError;
      pluginError.code = 'SAVE_FAILED';
      pluginError.pluginId = manifest.id;
      console.error('❌ Plugin save failed:', pluginError);
      throw pluginError;
    }
  }

  /**
   * Load plugin from storage
   */
  async loadPlugin(pluginId: string): Promise<PluginManifest | null> {
    try {
      const manifestPath = `${this.INSTALLED_DIR}/${pluginId}/manifest.json`;
      
      if (!(await fileStorage.fileExists(manifestPath))) {
        return null;
      }

      const manifestData = await fileStorage.loadFile(manifestPath);
      const manifest = JSON.parse(manifestData) as PluginManifest;

      // Validate loaded manifest
      await this.validatePluginForStorage(manifest);

      return manifest;

    } catch (error) {
      console.error(`❌ Failed to load plugin ${pluginId}:`, error);
      return null;
    }
  }

  /**
   * Remove plugin from storage
   */
  async removePlugin(pluginId: string, options?: { keepData?: boolean; force?: boolean }): Promise<void> {
    try {
      const pluginDir = `${this.INSTALLED_DIR}/${pluginId}`;
      const dataDir = `${this.DATA_DIR}/${pluginId}`;

      // Remove plugin files
      if (await fileStorage.directoryExists(pluginDir)) {
        await fileStorage.deleteDirectory(pluginDir);
      }

      // Remove user data if not keeping data
      if (!options?.keepData && await fileStorage.directoryExists(dataDir)) {
        await fileStorage.deleteDirectory(dataDir);
      }

      // Update database
      await this.removePluginFromDatabase(pluginId);

      console.log(`🗑️ Plugin removed: ${pluginId}`);

    } catch (error) {
      const pluginError = new Error(`Failed to remove plugin: ${error}`) as PluginError;
      pluginError.code = 'REMOVE_FAILED';
      pluginError.pluginId = pluginId;
      console.error('❌ Plugin removal failed:', pluginError);
      throw pluginError;
    }
  }

  /**
   * Get all installed plugins
   */
  async getAllInstalledPlugins(): Promise<PluginManifest[]> {
    try {
      const pluginDirs = await fileStorage.listFiles(this.INSTALLED_DIR);
      const plugins: PluginManifest[] = [];

      for (const pluginDir of pluginDirs) {
        if (pluginDir.startsWith('.')) continue;
        
        const plugin = await this.loadPlugin(pluginDir);
        if (plugin) {
          plugins.push(plugin);
        }
      }

      return plugins;

    } catch (error) {
      console.error('❌ Failed to get installed plugins:', error);
      return [];
    }
  }

  /**
   * Save plugin user data
   */
  async savePluginData(pluginId: string, data: any): Promise<void> {
    try {
      const dataDir = `${this.DATA_DIR}/${pluginId}`;
      await fileStorage.createDirectory(dataDir);
      
      await fileStorage.saveFile(
        `${dataDir}/user-data.json`,
        JSON.stringify(data, null, 2)
      );

    } catch (error) {
      console.error(`❌ Failed to save plugin data for ${pluginId}:`, error);
      throw new Error(`Failed to save plugin data: ${error}`);
    }
  }

  /**
   * Load plugin user data
   */
  async loadPluginData(pluginId: string): Promise<any> {
    try {
      const dataFile = `${this.DATA_DIR}/${pluginId}/user-data.json`;
      
      if (!(await fileStorage.fileExists(dataFile))) {
        return {};
      }

      const dataString = await fileStorage.loadFile(dataFile);
      return JSON.parse(dataString);

    } catch (error) {
      console.error(`❌ Failed to load plugin data for ${pluginId}:`, error);
      return {};
    }
  }

  /**
   * Clear plugin user data
   */
  async clearPluginData(pluginId: string): Promise<void> {
    try {
      const dataDir = `${this.DATA_DIR}/${pluginId}`;
      
      if (await fileStorage.directoryExists(dataDir)) {
        await fileStorage.deleteDirectory(dataDir);
      }

    } catch (error) {
      console.error(`❌ Failed to clear plugin data for ${pluginId}:`, error);
      throw new Error(`Failed to clear plugin data: ${error}`);
    }
  }

  /**
   * Create backup of all plugins
   */
  async createBackup(options?: { description?: string; compress?: boolean }): Promise<string> {
    try {
      const backupId = `backup-${Date.now()}`;
      const backupPath = `${this.BACKUP_DIR}/${backupId}.json`;
      
      const backup = {
        id: backupId,
        timestamp: new Date().toISOString(),
        description: options?.description || 'Manual backup',
        version: '3.0.0',
        plugins: await this.getAllInstalledPlugins(),
        database: await this.loadPluginDatabase(),
        settings: await this.loadGlobalSettings()
      };

      let backupContent = JSON.stringify(backup, null, 2);
      
      // Compress if requested
      if (options?.compress) {
        backupContent = await this.compressData(backupContent);
      }

      await fileStorage.saveFile(backupPath, backupContent);

      console.log(`💾 Backup created: ${backupId}`);
      return backupId;

    } catch (error) {
      console.error('❌ Backup creation failed:', error);
      throw new Error(`Backup creation failed: ${error}`);
    }
  }

  /**
   * Restore from backup
   */
  async restoreFromBackup(backupId: string, options?: { overwrite?: boolean; validate?: boolean }): Promise<void> {
    try {
      const backupPath = `${this.BACKUP_DIR}/${backupId}.json`;
      
      if (!(await fileStorage.fileExists(backupPath))) {
        throw new Error(`Backup not found: ${backupId}`);
      }

      let backupContent = await fileStorage.loadFile(backupPath);
      
      // Decompress if needed
      if (backupContent.startsWith('compressed:')) {
        backupContent = await this.decompressData(backupContent);
      }

      const backup = JSON.parse(backupContent);

      // Validate backup
      if (options?.validate) {
        await this.validateBackup(backup);
      }

      // Remove existing plugins if overwriting
      if (options?.overwrite) {
        const existingPlugins = await this.getAllInstalledPlugins();
        for (const plugin of existingPlugins) {
          await this.removePlugin(plugin.id, { force: true });
        }
      }

      // Restore plugins
      for (const plugin of backup.plugins) {
        await this.savePlugin(plugin, { skipValidation: true });
      }

      // Restore database
      if (backup.database) {
        await this.savePluginDatabase(backup.database);
      }

      // Restore settings
      if (backup.settings) {
        await this.saveGlobalSettings(backup.settings);
      }

      console.log(`🔄 Backup restored: ${backupId}`);

    } catch (error) {
      console.error('❌ Backup restoration failed:', error);
      throw new Error(`Backup restoration failed: ${error}`);
    }
  }

  /**
   * Get backup information
   */
  async getBackupInfo(backupId: string): Promise<any> {
    try {
      const backupPath = `${this.BACKUP_DIR}/${backupId}.json`;
      
      if (!(await fileStorage.fileExists(backupPath))) {
        return null;
      }

      const backupContent = await fileStorage.loadFile(backupPath);
      
      // Decompress if needed
      let content = backupContent;
      if (content.startsWith('compressed:')) {
        content = await this.decompressData(content);
      }

      const backup = JSON.parse(content);
      
      return {
        id: backup.id,
        timestamp: backup.timestamp,
        description: backup.description,
        version: backup.version,
        pluginCount: backup.plugins?.length || 0,
        size: backupContent.length
      };

    } catch (error) {
      console.error(`❌ Failed to get backup info for ${backupId}:`, error);
      return null;
    }
  }

  /**
   * List all backups
   */
  async listBackups(): Promise<any[]> {
    try {
      const backupFiles = await fileStorage.listFiles(this.BACKUP_DIR);
      const backups: any[] = [];

      for (const backupFile of backupFiles) {
        if (!backupFile.endsWith('.json')) continue;
        
        const backupId = backupFile.replace('.json', '');
        const backupInfo = await this.getBackupInfo(backupId);
        
        if (backupInfo) {
          backups.push(backupInfo);
        }
      }

      return backups.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    } catch (error) {
      console.error('❌ Failed to list backups:', error);
      return [];
    }
  }

  /**
   * Delete backup
   */
  async deleteBackup(backupId: string): Promise<void> {
    try {
      const backupPath = `${this.BACKUP_DIR}/${backupId}.json`;
      
      if (await fileStorage.fileExists(backupPath)) {
        await fileStorage.deleteFile(backupPath);
        console.log(`🗑️ Backup deleted: ${backupId}`);
      }

    } catch (error) {
      console.error(`❌ Failed to delete backup ${backupId}:`, error);
      throw new Error(`Backup deletion failed: ${error}`);
    }
  }

  /**
   * Export plugin data
   */
  async exportPluginData(pluginId: string, format: 'json' | 'csv' | 'xml' = 'json'): Promise<string> {
    try {
      const data = await this.loadPluginData(pluginId);
      const plugin = await this.loadPlugin(pluginId);
      
      if (!plugin) {
        throw new Error(`Plugin not found: ${pluginId}`);
      }

      switch (format) {
        case 'json':
          return JSON.stringify({
            plugin: plugin,
            data: data,
            exportedAt: new Date().toISOString(),
            exportFormat: 'json'
          }, null, 2);

        case 'csv':
          return this.convertToCSV(data);

        case 'xml':
          return this.convertToXML({ plugin, data, exportedAt: new Date().toISOString() });

        default:
          throw new Error(`Unsupported export format: ${format}`);
      }

    } catch (error) {
      console.error(`❌ Failed to export plugin data for ${pluginId}:`, error);
      throw new Error(`Export failed: ${error}`);
    }
  }

  /**
   * Import plugin data
   */
  async importPluginData(pluginId: string, dataString: string, format: 'json' | 'csv' | 'xml' = 'json'): Promise<void> {
    try {
      let data: any;

      switch (format) {
        case 'json':
          const parsed = JSON.parse(dataString);
          data = parsed.data || parsed;
          break;

        case 'csv':
          data = this.convertFromCSV(dataString);
          break;

        case 'xml':
          data = this.convertFromXML(dataString);
          break;

        default:
          throw new Error(`Unsupported import format: ${format}`);
      }

      // Validate imported data
      await this.validateImportedData(pluginId, data);

      // Save imported data
      await this.savePluginData(pluginId, data);

      console.log(`📥 Plugin data imported for ${pluginId}`);

    } catch (error) {
      console.error(`❌ Failed to import plugin data for ${pluginId}:`, error);
      throw new Error(`Import failed: ${error}`);
    }
  }

  /**
   * Calculate storage usage
   */
  async getStorageUsage(): Promise<{ [category: string]: number }> {
    try {
      const usage = {
        plugins: 0,
        data: 0,
        backups: 0,
        temp: 0,
        total: 0
      };

      // Calculate plugin storage
      const installedPlugins = await this.getAllInstalledPlugins();
      for (const plugin of installedPlugins) {
        const pluginDir = `${this.INSTALLED_DIR}/${plugin.id}`;
        if (await fileStorage.directoryExists(pluginDir)) {
          usage.plugins += await fileStorage.getDirectorySize(pluginDir);
        }
      }

      // Calculate data storage
      const dataDirs = await fileStorage.listFiles(this.DATA_DIR);
      for (const dataDir of dataDirs) {
        const fullPath = `${this.DATA_DIR}/${dataDir}`;
        if (await fileStorage.directoryExists(fullPath)) {
          usage.data += await fileStorage.getDirectorySize(fullPath);
        }
      }

      // Calculate backup storage
      const backupFiles = await fileStorage.listFiles(this.BACKUP_DIR);
      for (const backupFile of backupFiles) {
        const fullPath = `${this.BACKUP_DIR}/${backupFile}`;
        if (await fileStorage.fileExists(fullPath)) {
          const stats = await fileStorage.getFileStats(fullPath);
          usage.backups += stats.size || 0;
        }
      }

      // Calculate temp storage
      const tempFiles = await fileStorage.listFiles(this.TEMP_DIR);
      for (const tempFile of tempFiles) {
        const fullPath = `${this.TEMP_DIR}/${tempFile}`;
        if (await fileStorage.fileExists(fullPath)) {
          const stats = await fileStorage.getFileStats(fullPath);
          usage.temp += stats.size || 0;
        }
      }

      usage.total = usage.plugins + usage.data + usage.backups + usage.temp;

      return usage;

    } catch (error) {
      console.error('❌ Failed to calculate storage usage:', error);
      return { total: 0, plugins: 0, data: 0, backups: 0, temp: 0 };
    }
  }

  /**
   * Clean up temporary files
   */
  async cleanupTempFiles(): Promise<void> {
    try {
      const tempFiles = await fileStorage.listFiles(this.TEMP_DIR);
      
      for (const tempFile of tempFiles) {
        const fullPath = `${this.TEMP_DIR}/${tempFile}`;
        
        // Delete files older than 24 hours
        const stats = await fileStorage.getFileStats(fullPath);
        const fileAge = Date.now() - (stats.modifiedTime?.getTime() || 0);
        
        if (fileAge > 24 * 60 * 60 * 1000) {
          await fileStorage.deleteFile(fullPath);
        }
      }

      console.log('🧹 Temporary files cleaned up');

    } catch (error) {
      console.error('❌ Failed to cleanup temp files:', error);
      throw new Error(`Cleanup failed: ${error}`);
    }
  }

  /**
   * Optimize plugin storage
   */
  async optimizeStorage(): Promise<{ freed: number; optimized: number }> {
    try {
      let freed = 0;
      let optimized = 0;

      // Clean up old backups (keep last 10)
      const backups = await this.listBackups();
      if (backups.length > 10) {
        const toDelete = backups.slice(10);
        for (const backup of toDelete) {
          await this.deleteBackup(backup.id);
          freed += backup.size || 0;
        }
        optimized += toDelete.length;
      }

      // Compress old plugin data
      const installedPlugins = await this.getAllInstalledPlugins();
      for (const plugin of installedPlugins) {
        const data = await this.loadPluginData(plugin.id);
        if (Object.keys(data).length > 0) {
          const compressed = await this.compressData(JSON.stringify(data));
          await this.savePluginData(plugin.id, { __compressed: compressed });
          optimized++;
        }
      }

      // Clean up temp files
      await this.cleanupTempFiles();

      console.log(`🔧 Storage optimization completed: ${freed} bytes freed, ${optimized} items optimized`);
      
      return { freed, optimized };

    } catch (error) {
      console.error('❌ Storage optimization failed:', error);
      throw new Error(`Optimization failed: ${error}`);
    }
  }

  // Private helper methods

  private async validatePluginForStorage(manifest: PluginManifest): Promise<void> {
    const requiredFields = ['id', 'name', 'version', 'main', 'category'];
    
    for (const field of requiredFields) {
      if (!manifest[field as keyof PluginManifest]) {
        throw new Error(`Missing required field: ${field}`);
      }
    }

    // Validate ID format
    if (!/^[a-zA-Z0-9_-]+$/.test(manifest.id)) {
      throw new Error('Plugin ID contains invalid characters');
    }

    // Validate version format
    if (!/^\d+\.\d+\.\d+(-[\w.-]+)?$/.test(manifest.version)) {
      throw new Error('Invalid version format');
    }
  }

  private async updatePluginDatabase(manifest: PluginManifest, entry: Partial<PluginStoreEntry>): Promise<void> {
    const db = await this.loadPluginDatabase();
    
    db.plugins = db.plugins || {};
    db.plugins[manifest.id] = {
      manifest,
      installed: entry.installed || false,
      enabled: entry.enabled || false,
      rating: entry.rating || 0,
      downloads: entry.downloads || 0,
      category: entry.category || 'custom',
      lastChecked: entry.lastChecked || new Date().toISOString(),
      userData: entry.userData || {}
    };

    await this.savePluginDatabase(db);
  }

  private async removePluginFromDatabase(pluginId: string): Promise<void> {
    const db = await this.loadPluginDatabase();
    
    if (db.plugins && db.plugins[pluginId]) {
      delete db.plugins[pluginId];
      await this.savePluginDatabase(db);
    }
  }

  private async loadPluginDatabase(): Promise<any> {
    try {
      if (await fileStorage.fileExists(this.DATABASE_FILE)) {
        const dbData = await fileStorage.loadFile(this.DATABASE_FILE);
        return JSON.parse(dbData);
      }
    } catch (error) {
      console.warn('⚠️ Failed to load plugin database:', error);
    }
    
    return { plugins: {}, settings: {}, metadata: {} };
  }

  private async savePluginDatabase(db: any): Promise<void> {
    await fileStorage.saveFile(this.DATABASE_FILE, JSON.stringify(db, null, 2));
  }

  private async loadGlobalSettings(): Promise<any> {
    const db = await this.loadPluginDatabase();
    return db.settings || {};
  }

  private async saveGlobalSettings(settings: any): Promise<void> {
    const db = await this.loadPluginDatabase();
    db.settings = settings;
    await this.savePluginDatabase(db);
  }

  private async validateBackup(backup: any): Promise<void> {
    if (!backup.id || !backup.timestamp || !backup.plugins) {
      throw new Error('Invalid backup format');
    }
  }

  private async compressData(data: string): Promise<string> {
    // Simple compression - in production, use proper compression library
    return `compressed:${btoa(data)}`;
  }

  private async decompressData(compressedData: string): Promise<string> {
    if (!compressedData.startsWith('compressed:')) {
      throw new Error('Invalid compressed data format');
    }
    
    const base64Data = compressedData.replace('compressed:', '');
    return atob(base64Data);
  }

  private convertToCSV(data: any): string {
    // Simple CSV conversion for plugin data
    const rows = [];
    for (const [key, value] of Object.entries(data)) {
      rows.push(`${key},${JSON.stringify(value)}`);
    }
    return 'key,value\n' + rows.join('\n');
  }

  private convertFromCSV(csvData: string): any {
    const lines = csvData.split('\n');
    const result: any = {};
    
    for (let i = 1; i < lines.length; i++) {
      const [key, value] = lines[i].split(',');
      if (key && value) {
        try {
          result[key] = JSON.parse(value);
        } catch {
          result[key] = value;
        }
      }
    }
    
    return result;
  }

  private convertToXML(data: any): string {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<pluginData>
  <plugin>
    <id>${data.plugin.id}</id>
    <name>${data.plugin.name}</name>
    <version>${data.plugin.version}</version>
  </plugin>
  <exportedAt>${data.exportedAt}</exportedAt>
  <data>${JSON.stringify(data.data)}</data>
</pluginData>`;
    
    return xml;
  }

  private convertFromXML(xmlData: string): any {
    // Simple XML parsing - in production, use proper XML parser
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlData, 'text/xml');
    
    const dataElement = xmlDoc.querySelector('data');
    if (dataElement) {
      try {
        return JSON.parse(dataElement.textContent || '{}');
      } catch {
        return {};
      }
    }
    
    return {};
  }

  private async validateImportedData(pluginId: string, data: any): Promise<void> {
    if (typeof data !== 'object' || data === null) {
      throw new Error('Invalid data format');
    }
    
    // Check for reasonable data size
    const dataSize = JSON.stringify(data).length;
    if (dataSize > 10 * 1024 * 1024) { // 10MB limit
      throw new Error('Data too large');
    }
  }
}

// Export singleton instance
export const pluginStorage = new PluginStorageService();
export default pluginStorage;