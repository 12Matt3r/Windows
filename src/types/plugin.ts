/**
 * Plugin System Types and Interfaces for Windows 97 Ultimate
 * Defines the complete plugin architecture for third-party extensions
 */

export interface PluginManifest {
  id: string;
  name: string;
  version: string;
  description: string;
  author: string;
  authorEmail?: string;
  website?: string;
  repository?: string;
  license: string;
  main: string;
  entry: string;
  icon?: string;
  screenshots?: string[];
  category: PluginCategory;
  permissions: PluginPermission[];
  dependencies?: PluginDependency[];
  peerDependencies?: PluginDependency[];
  minWindows97Version?: string;
  maxWindows97Version?: string;
  supportedThemes?: string[];
  supportedEras?: string[];
  keywords?: string[];
  rating?: number;
  downloads?: number;
  lastUpdated?: string;
  installationDate?: string;
}

export interface PluginDependency {
  name: string;
  version: string;
  optional?: boolean;
}

export interface PluginPermission {
  name: string;
  description: string;
  required: boolean;
}

export type PluginCategory = 
  | 'games'
  | 'productivity'
  | 'utilities'
  | 'themes'
  | 'multimedia'
  | 'ai'
  | 'social'
  | 'education'
  | 'developer'
  | 'security'
  | 'communication'
  | 'file-management'
  | 'system'
  | 'custom';

export interface PluginHook {
  name: string;
  handler: string;
  priority?: number;
}

export interface PluginAPI {
  windowManager: {
    openWindow: (config: WindowConfig) => string;
    closeWindow: (windowId: string) => void;
    updateWindow: (windowId: string, updates: Partial<WindowConfig>) => void;
  };
  storeManager: {
    getState: (store: string) => any;
    setState: (store: string, path: string, value: any) => void;
    subscribe: (store: string, callback: (state: any) => void) => () => void;
  };
  eventManager: {
    emit: (event: string, data?: any) => void;
    on: (event: string, callback: (data?: any) => void) => () => void;
    off: (event: string, callback: (data?: any) => void) => void;
  };
  storageManager: {
    getItem: (key: string) => Promise<any>;
    setItem: (key: string, value: any) => Promise<void>;
    removeItem: (key: string) => Promise<void>;
    clear: () => Promise<void>;
  };
  notificationManager: {
    show: (notification: NotificationConfig) => void;
    success: (message: string) => void;
    error: (message: string) => void;
    warning: (message: string) => void;
    info: (message: string) => void;
  };
  themeManager: {
    getCurrentTheme: () => any;
    setTheme: (theme: string) => void;
    getThemeOptions: () => string[];
  };
  networkManager: {
    fetch: (url: string, options?: RequestInit) => Promise<Response>;
    download: (url: string, filename?: string) => Promise<void>;
  };
}

export interface WindowConfig {
  title: string;
  icon: React.ReactNode;
  content: React.ReactNode;
  x: number;
  y: number;
  width: number;
  height: number;
  resizable?: boolean;
  maximizable?: boolean;
  minimizable?: boolean;
  closable?: boolean;
}

export interface NotificationConfig {
  title?: string;
  message: string;
  type?: 'info' | 'success' | 'warning' | 'error';
  duration?: number;
  actions?: NotificationAction[];
}

export interface NotificationAction {
  label: string;
  action: () => void;
}

export interface PluginInstance {
  manifest: PluginManifest;
  api: PluginAPI;
  hooks: Map<string, Function>;
  isActive: boolean;
  isEnabled: boolean;
  error?: string;
  lastError?: string;
  loadTime?: number;
  unloadTime?: number;
}

export interface PluginLifecycle {
  onLoad?: () => Promise<void> | void;
  onUnload?: () => Promise<void> | void;
  onEnable?: () => Promise<void> | void;
  onDisable?: () => Promise<void> | void;
  onInstall?: () => Promise<void> | void;
  onUninstall?: () => Promise<void> | void;
  onUpdate?: (oldVersion: string, newVersion: string) => Promise<void> | void;
}

export interface PluginHookRegistration {
  pluginId: string;
  hookName: string;
  handler: Function;
  priority: number;
}

export interface PluginStoreEntry {
  manifest: PluginManifest;
  installed: boolean;
  enabled: boolean;
  rating: number;
  downloads: number;
  category: PluginCategory;
  lastChecked: string;
  updateAvailable?: boolean;
  updateVersion?: string;
  userData?: any;
}

export interface PluginFilter {
  category?: PluginCategory;
  search?: string;
  rating?: number;
  author?: string;
  version?: string;
  installed?: boolean;
  enabled?: boolean;
  sortBy?: 'name' | 'rating' | 'downloads' | 'updated' | 'author';
  sortOrder?: 'asc' | 'desc';
}

export interface PluginError extends Error {
  pluginId?: string;
  pluginName?: string;
  code: string;
  timestamp: string;
  stack?: string;
}

export interface PluginValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  manifest?: PluginManifest;
}

export interface PluginUpdateInfo {
  pluginId: string;
  currentVersion: string;
  availableVersion: string;
  releaseNotes: string;
  downloadUrl: string;
  size: number;
  isMandatory: boolean;
}

export interface PluginStatistics {
  totalPlugins: number;
  installedPlugins: number;
  enabledPlugins: number;
  pluginsByCategory: Record<PluginCategory, number>;
  recentInstallations: Array<{
    pluginId: string;
    pluginName: string;
    installDate: string;
  }>;
  storageUsed: number;
  lastBackupDate?: string;
}

export interface PluginSecurityScan {
  pluginId: string;
  isScanned: boolean;
  isSecure: boolean;
  threats: Array<{
    type: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    description: string;
    recommendation?: string;
  }>;
  lastScanDate: string;
  scanVersion: string;
}

export interface PluginCompatibility {
  windows97Version: string;
  themeSupport: string[];
  eraSupport: string[];
  dependencyConflicts: Array<{
    dependency: string;
    conflictType: 'version' | 'compatibility' | 'security';
    description: string;
  }>;
  recommendations: string[];
}

export interface PluginSource {
  id: string;
  name: string;
  description: string;
  url: string;
  apiUrl?: string;
  isEnabled: boolean;
  lastSync: string;
  pluginCount: number;
  trustLevel: 'verified' | 'community' | 'unverified';
}

export interface PluginBackup {
  id: string;
  pluginId: string;
  version: string;
  backupDate: string;
  filePath: string;
  size: number;
  checksum: string;
  notes?: string;
}

export interface PluginMigration {
  fromVersion: string;
  toVersion: string;
  scripts: Array<{
    name: string;
    type: 'data' | 'preferences' | 'settings';
    script: string;
  }>;
  backupRequired: boolean;
  estimatedDuration: number;
}

export interface PluginEventPayload {
  type: 'install' | 'uninstall' | 'enable' | 'disable' | 'update' | 'error' | 'load' | 'unload';
  pluginId: string;
  pluginName: string;
  timestamp: string;
  data?: any;
  error?: PluginError;
}

export interface PluginRegistryEntry {
  manifest: PluginManifest;
  downloadUrl: string;
  signature?: string;
  checksum: string;
  size: number;
  lastUpdated: string;
  categories: PluginCategory[];
  compatibility: PluginCompatibility;
  securityScan: PluginSecurityScan;
  reviews: PluginReview[];
  metadata: {
    popularity: number;
    quality: number;
    maintenance: number;
    community: number;
  };
}

export interface PluginReview {
  id: string;
  pluginId: string;
  userId: string;
  userName: string;
  rating: number;
  title: string;
  content: string;
  helpful: number;
  createdAt: string;
  updatedAt?: string;
  version: string;
}

export interface PluginInstallationProgress {
  pluginId: string;
  status: 'downloading' | 'validating' | 'installing' | 'configuring' | 'completed' | 'failed';
  progress: number; // 0-100
  stage: string;
  error?: string;
  estimatedTimeRemaining?: number;
}

export interface PluginCommand {
  name: string;
  description: string;
  handler: (args: string[], api: PluginAPI) => Promise<void> | void;
  usage: string;
  permissions: string[];
}

export interface PluginWorkerMessage {
  type: 'install' | 'uninstall' | 'enable' | 'disable' | 'update' | 'validate' | 'backup' | 'restore';
  pluginId: string;
  data?: any;
  requestId: string;
}

export interface PluginWorkerResponse {
  type: 'success' | 'error' | 'progress';
  requestId: string;
  data?: any;
  error?: string;
  progress?: number;
}

// Re-export commonly used types
export type {
  PluginManifest as Manifest,
  PluginInstance as Instance,
  PluginAPI as API,
  PluginLifecycle as Lifecycle,
  PluginCategory as Category
};