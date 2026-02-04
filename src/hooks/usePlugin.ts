/**
 * usePlugin Hook for Windows 97 Ultimate
 * React hook for plugin state management and operations
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  PluginManifest, 
  PluginInstance, 
  PluginCategory, 
  PluginFilter,
  PluginStatistics,
  PluginEventPayload,
  PluginError
} from '../types/plugin';
import pluginManager from '../services/pluginManager';
import pluginStorage from '../services/pluginStorage';

interface UsePluginReturn {
  // State
  plugins: PluginInstance[];
  availablePlugins: PluginManifest[];
  installedPlugins: PluginInstance[];
  enabledPlugins: PluginInstance[];
  statistics: PluginStatistics | null;
  isLoading: boolean;
  error: string | null;
  
  // Plugin operations
  installPlugin: (manifestUrl: string, options?: { force?: boolean; skipValidation?: boolean }) => Promise<string>;
  uninstallPlugin: (pluginId: string, options?: { keepData?: boolean; force?: boolean }) => Promise<void>;
  enablePlugin: (pluginId: string) => Promise<void>;
  disablePlugin: (pluginId: string) => Promise<void>;
  reloadPlugin: (pluginId: string) => Promise<void>;
  
  // Utilities
  getPlugin: (pluginId: string) => PluginInstance | undefined;
  searchPlugins: (query: string, filters?: PluginFilter) => PluginManifest[];
  getPluginsByCategory: (category: PluginCategory) => PluginInstance[];
  getRecentPlugins: (limit?: number) => PluginInstance[];
  
  // Data management
  exportPluginData: (pluginId: string, format?: 'json' | 'csv' | 'xml') => Promise<string>;
  importPluginData: (pluginId: string, data: string, format?: 'json' | 'csv' | 'xml') => Promise<void>;
  backupPlugins: () => Promise<string>;
  restorePlugins: (backupId: string, options?: { overwrite?: boolean; validate?: boolean }) => Promise<void>;
  
  // System operations
  cleanupStorage: () => Promise<void>;
  optimizeStorage: () => Promise<{ freed: number; optimized: number }>;
  getStorageUsage: () => Promise<{ [category: string]: number }>;
  
  // Event handling
  onPluginEvent: (eventType: string, callback: (event: PluginEventPayload) => void) => () => void;
  executeCommand: (command: string, args?: string[]) => Promise<any>;
  
  // Refresh functions
  refreshPlugins: () => Promise<void>;
  refreshStatistics: () => Promise<void>;
  clearError: () => void;
}

export const usePlugin = (): UsePluginReturn => {
  // State
  const [plugins, setPlugins] = useState<PluginInstance[]>([]);
  const [availablePlugins, setAvailablePlugins] = useState<PluginManifest[]>([]);
  const [statistics, setStatistics] = useState<PluginStatistics | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize plugin manager on mount
  useEffect(() => {
    const initializePluginManager = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Initialize plugin manager
        await pluginManager.initialize();
        
        // Load initial data
        await refreshPlugins();
        await refreshStatistics();
        
        setIsLoading(false);
      } catch (err) {
        console.error('Failed to initialize plugin manager:', err);
        setError(err instanceof Error ? err.message : 'Failed to initialize plugin system');
        setIsLoading(false);
      }
    };

    initializePluginManager();

    // Cleanup on unmount
    return () => {
      pluginManager.destroy();
    };
  }, []);

  /**
   * Refresh all plugin data
   */
  const refreshPlugins = useCallback(async () => {
    try {
      const allPlugins = pluginManager.getAllPlugins();
      const enabled = pluginManager.getEnabledPlugins();
      const available = await loadAvailablePlugins();
      
      setPlugins(allPlugins);
      setAvailablePlugins(available);
    } catch (err) {
      console.error('Failed to refresh plugins:', err);
      setError('Failed to refresh plugin data');
    }
  }, []);

  /**
   * Refresh statistics
   */
  const refreshStatistics = useCallback(async () => {
    try {
      const stats = await pluginManager.getStatistics();
      setStatistics(stats);
    } catch (err) {
      console.error('Failed to refresh statistics:', err);
      setError('Failed to refresh statistics');
    }
  }, []);

  /**
   * Install plugin
   */
  const installPlugin = useCallback(async (manifestUrl: string, options?: { force?: boolean; skipValidation?: boolean }): Promise<string> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const pluginId = await pluginManager.installPlugin(manifestUrl, options);
      
      // Refresh data
      await refreshPlugins();
      await refreshStatistics();
      
      setIsLoading(false);
      return pluginId;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Plugin installation failed';
      setError(errorMessage);
      setIsLoading(false);
      throw err;
    }
  }, [refreshPlugins, refreshStatistics]);

  /**
   * Uninstall plugin
   */
  const uninstallPlugin = useCallback(async (pluginId: string, options?: { keepData?: boolean; force?: boolean }): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      
      await pluginManager.uninstallPlugin(pluginId, options);
      
      // Refresh data
      await refreshPlugins();
      await refreshStatistics();
      
      setIsLoading(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Plugin uninstallation failed';
      setError(errorMessage);
      setIsLoading(false);
      throw err;
    }
  }, [refreshPlugins, refreshStatistics]);

  /**
   * Enable plugin
   */
  const enablePlugin = useCallback(async (pluginId: string): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      
      await pluginManager.enablePlugin(pluginId);
      
      // Refresh data
      await refreshPlugins();
      await refreshStatistics();
      
      setIsLoading(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Plugin enable failed';
      setError(errorMessage);
      setIsLoading(false);
      throw err;
    }
  }, [refreshPlugins, refreshStatistics]);

  /**
   * Disable plugin
   */
  const disablePlugin = useCallback(async (pluginId: string): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      
      await pluginManager.disablePlugin(pluginId);
      
      // Refresh data
      await refreshPlugins();
      await refreshStatistics();
      
      setIsLoading(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Plugin disable failed';
      setError(errorMessage);
      setIsLoading(false);
      throw err;
    }
  }, [refreshPlugins, refreshStatistics]);

  /**
   * Reload plugin
   */
  const reloadPlugin = useCallback(async (pluginId: string): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Unload then reload
      await pluginManager.unloadPlugin(pluginId);
      await pluginManager.loadPlugin(pluginId);
      
      // Refresh data
      await refreshPlugins();
      
      setIsLoading(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Plugin reload failed';
      setError(errorMessage);
      setIsLoading(false);
      throw err;
    }
  }, [refreshPlugins]);

  /**
   * Get plugin instance
   */
  const getPlugin = useCallback((pluginId: string): PluginInstance | undefined => {
    return pluginManager.getPlugin(pluginId);
  }, []);

  /**
   * Search plugins
   */
  const searchPlugins = useCallback((query: string, filters?: PluginFilter): PluginManifest[] => {
    if (!query && !filters) {
      return availablePlugins;
    }

    let results = [...availablePlugins];

    // Apply search query
    if (query) {
      const searchLower = query.toLowerCase();
      results = results.filter(plugin =>
        plugin.name.toLowerCase().includes(searchLower) ||
        plugin.description.toLowerCase().includes(searchLower) ||
        plugin.author.toLowerCase().includes(searchLower) ||
        plugin.keywords?.some(keyword => keyword.toLowerCase().includes(searchLower))
      );
    }

    // Apply filters
    if (filters) {
      if (filters.category) {
        results = results.filter(plugin => plugin.category === filters.category);
      }
      if (filters.rating) {
        results = results.filter(plugin => (plugin.rating || 0) >= filters.rating!);
      }
      if (filters.author) {
        results = results.filter(plugin => 
          plugin.author.toLowerCase().includes(filters.author!.toLowerCase())
        );
      }
      if (filters.version) {
        results = results.filter(plugin => plugin.version.includes(filters.version!));
      }
    }

    return results;
  }, [availablePlugins]);

  /**
   * Get plugins by category
   */
  const getPluginsByCategory = useCallback((category: PluginCategory): PluginInstance[] => {
    return plugins.filter(plugin => plugin.manifest.category === category);
  }, [plugins]);

  /**
   * Get recent plugins
   */
  const getRecentPlugins = useCallback((limit: number = 10): PluginInstance[] => {
    return plugins
      .filter(plugin => plugin.manifest.installationDate)
      .sort((a, b) => 
        new Date(b.manifest.installationDate!).getTime() - new Date(a.manifest.installationDate!).getTime()
      )
      .slice(0, limit);
  }, [plugins]);

  /**
   * Export plugin data
   */
  const exportPluginData = useCallback(async (pluginId: string, format: 'json' | 'csv' | 'xml' = 'json'): Promise<string> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const data = await pluginStorage.exportPluginData(pluginId, format);
      
      setIsLoading(false);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Plugin data export failed';
      setError(errorMessage);
      setIsLoading(false);
      throw err;
    }
  }, []);

  /**
   * Import plugin data
   */
  const importPluginData = useCallback(async (
    pluginId: string, 
    data: string, 
    format: 'json' | 'csv' | 'xml' = 'json'
  ): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      
      await pluginStorage.importPluginData(pluginId, data, format);
      
      setIsLoading(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Plugin data import failed';
      setError(errorMessage);
      setIsLoading(false);
      throw err;
    }
  }, []);

  /**
   * Backup all plugins
   */
  const backupPlugins = useCallback(async (): Promise<string> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const backupId = await pluginManager.backupPlugins();
      
      setIsLoading(false);
      return backupId;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Plugin backup failed';
      setError(errorMessage);
      setIsLoading(false);
      throw err;
    }
  }, []);

  /**
   * Restore plugins from backup
   */
  const restorePlugins = useCallback(async (
    backupId: string, 
    options?: { overwrite?: boolean; validate?: boolean }
  ): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      
      await pluginManager.restorePlugins(backupId, options);
      
      // Refresh data
      await refreshPlugins();
      await refreshStatistics();
      
      setIsLoading(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Plugin restore failed';
      setError(errorMessage);
      setIsLoading(false);
      throw err;
    }
  }, [refreshPlugins, refreshStatistics]);

  /**
   * Clean up storage
   */
  const cleanupStorage = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      
      await pluginStorage.cleanupTempFiles();
      
      setIsLoading(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Storage cleanup failed';
      setError(errorMessage);
      setIsLoading(false);
      throw err;
    }
  }, []);

  /**
   * Optimize storage
   */
  const optimizeStorage = useCallback(async (): Promise<{ freed: number; optimized: number }> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const result = await pluginStorage.optimizeStorage();
      
      // Refresh statistics
      await refreshStatistics();
      
      setIsLoading(false);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Storage optimization failed';
      setError(errorMessage);
      setIsLoading(false);
      throw err;
    }
  }, [refreshStatistics]);

  /**
   * Get storage usage
   */
  const getStorageUsage = useCallback(async (): Promise<{ [category: string]: number }> => {
    try {
      return await pluginStorage.getStorageUsage();
    } catch (err) {
      console.error('Failed to get storage usage:', err);
      return { total: 0, plugins: 0, data: 0, backups: 0, temp: 0 };
    }
  }, []);

  /**
   * Listen to plugin events
   */
  const onPluginEvent = useCallback((eventType: string, callback: (event: PluginEventPayload) => void) => {
    return pluginManager.on(eventType, callback);
  }, []);

  /**
   * Execute plugin command
   */
  const executeCommand = useCallback(async (command: string, args: string[] = []): Promise<any> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const result = await pluginManager.executeCommand(command, args);
      
      setIsLoading(false);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Command execution failed';
      setError(errorMessage);
      setIsLoading(false);
      throw err;
    }
  }, []);

  /**
   * Clear error
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Memoized derived state
  const installedPlugins = useMemo(() => {
    return plugins.filter(plugin => plugin.manifest);
  }, [plugins]);

  const enabledPlugins = useMemo(() => {
    return plugins.filter(plugin => plugin.isEnabled);
  }, [plugins]);

  // Helper function to load available plugins
  const loadAvailablePlugins = useCallback(async (): Promise<PluginManifest[]> => {
    try {
      // This would typically fetch from a plugin registry
      // For now, we'll return mock data
      return [
        {
          id: 'awesome-themes',
          name: 'Awesome Themes Pack',
          version: '1.2.0',
          description: 'Collection of beautiful Windows 97 themes with modern aesthetics',
          author: 'ThemeStudio',
          license: 'MIT',
          main: '/plugins/awesome-themes/main.js',
          entry: '/plugins/awesome-themes/index.js',
          category: 'themes',
          permissions: [
            { name: 'storage', description: 'Access to local storage', required: true },
            { name: 'themes', description: 'Modify theme settings', required: true }
          ],
          rating: 4.8,
          downloads: 15420,
          lastUpdated: '2025-11-15T10:30:00Z'
        },
        {
          id: 'productivity-suite',
          name: 'Productivity Suite',
          version: '2.1.3',
          description: 'Comprehensive productivity tools including advanced calculator, note-taking, and file manager',
          author: 'ProTools Inc.',
          license: 'GPL-3.0',
          main: '/plugins/productivity-suite/main.js',
          entry: '/plugins/productivity-suite/index.js',
          category: 'productivity',
          permissions: [
            { name: 'file-system', description: 'Access to file system', required: true },
            { name: 'notifications', description: 'Show notifications', required: false }
          ],
          rating: 4.6,
          downloads: 8730,
          lastUpdated: '2025-11-20T14:15:00Z'
        },
        {
          id: 'gaming-enhancements',
          name: 'Gaming Enhancements',
          version: '1.5.2',
          description: 'Advanced gaming features including achievement system, statistics, and cloud saves',
          author: 'GameDev Studio',
          license: 'Apache-2.0',
          main: '/plugins/gaming-enhancements/main.js',
          entry: '/plugins/gaming-enhancements/index.js',
          category: 'games',
          permissions: [
            { name: 'cloud-sync', description: 'Sync data to cloud', required: false },
            { name: 'storage', description: 'Local data storage', required: true }
          ],
          rating: 4.9,
          downloads: 22150,
          lastUpdated: '2025-11-25T09:45:00Z'
        }
      ];
    } catch (err) {
      console.error('Failed to load available plugins:', err);
      return [];
    }
  }, []);

  return {
    // State
    plugins,
    availablePlugins,
    installedPlugins,
    enabledPlugins,
    statistics,
    isLoading,
    error,
    
    // Operations
    installPlugin,
    uninstallPlugin,
    enablePlugin,
    disablePlugin,
    reloadPlugin,
    
    // Utilities
    getPlugin,
    searchPlugins,
    getPluginsByCategory,
    getRecentPlugins,
    
    // Data management
    exportPluginData,
    importPluginData,
    backupPlugins,
    restorePlugins,
    
    // System operations
    cleanupStorage,
    optimizeStorage,
    getStorageUsage,
    
    // Event handling
    onPluginEvent,
    executeCommand,
    
    // Refresh functions
    refreshPlugins,
    refreshStatistics,
    clearError
  };
};