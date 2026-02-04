/**
 * Plugin Store Component for Windows 97 Ultimate
 * Windows 97-themed interface for browsing, installing, and managing plugins
 */

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Download, 
  Star, 
  Filter, 
  Grid, 
  List, 
  Settings, 
  Trash2, 
  Eye, 
  EyeOff,
  RefreshCw,
  Package,
  Shield,
  Clock,
  User,
  Tag,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Play,
  Pause,
  ExternalLink,
  Info,
  Heart,
  MessageSquare,
  BarChart3,
  Folder,
  ChevronRight,
  ChevronDown,
  HardDrive,
  Wifi,
  Zap
} from 'lucide-react';
import { 
  PluginManifest, 
  PluginInstance, 
  PluginCategory, 
  PluginFilter,
  PluginReview,
  PluginStatistics,
  PluginUpdateInfo
} from '../types/plugin';
import pluginManager from '../services/pluginManager';
import DynamicPluginImporter from './DynamicPluginImporter';

interface PluginStoreProps {
  onClose?: () => void;
}

const PluginStore: React.FC<PluginStoreProps> = ({ onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<PluginCategory | 'all'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedPlugin, setSelectedPlugin] = useState<PluginManifest | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'rating' | 'downloads' | 'updated'>('rating');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [filters, setFilters] = useState<PluginFilter>({});
  const [isLoading, setIsLoading] = useState(false);
  const [statistics, setStatistics] = useState<PluginStatistics | null>(null);
  const [activeTab, setActiveTab] = useState<'browse' | 'installed' | 'updates' | 'statistics' | 'import'>('browse');
  const [installationProgress, setInstallationProgress] = useState<{ [key: string]: number }>({});
  const [reviews, setReviews] = useState<{ [pluginId: string]: PluginReview[] }>({});

  // Plugin data
  const [availablePlugins, setAvailablePlugins] = useState<PluginManifest[]>([]);
  const [installedPlugins, setInstalledPlugins] = useState<PluginInstance[]>([]);
  const [updates, setUpdates] = useState<PluginUpdateInfo[]>([]);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setIsLoading(true);
    try {
      // Load statistics
      const stats = await pluginManager.getStatistics();
      setStatistics(stats);

      // Load installed plugins
      const installed = pluginManager.getAllPlugins();
      setInstalledPlugins(installed);

      // Load available plugins (mock data for demo)
      const available = await loadAvailablePlugins();
      setAvailablePlugins(available);

      // Load reviews
      await loadReviews();

      setIsLoading(false);
    } catch (error) {
      console.error('Failed to load plugin store data:', error);
      setIsLoading(false);
    }
  };

  const loadAvailablePlugins = async (): Promise<PluginManifest[]> => {
    // Mock data - in production, this would fetch from plugin registry
    return [
      {
        id: 'awesome-themes',
        name: 'Awesome Themes Pack',
        version: '1.2.0',
        description: 'Collection of beautiful Windows 97 themes with modern aesthetics',
        author: 'ThemeStudio',
        authorEmail: 'contact@themestudio.com',
        website: 'https://themestudio.com',
        license: 'MIT',
        main: '/plugins/awesome-themes/main.js',
        entry: '/plugins/awesome-themes/index.js',
        icon: '/plugins/awesome-themes/icon.png',
        category: 'themes',
        permissions: [
          { name: 'storage', description: 'Access to local storage', required: true },
          { name: 'themes', description: 'Modify theme settings', required: true }
        ],
        dependencies: [
          { name: 'theme-core', version: '^1.0.0' }
        ],
        minWindows97Version: '3.0.0',
        supportedThemes: ['windows97', 'windowsXP'],
        keywords: ['themes', 'ui', 'customization'],
        rating: 4.8,
        downloads: 15420,
        lastUpdated: '2025-11-15T10:30:00Z',
        screenshots: ['/screenshots/themes-1.png', '/screenshots/themes-2.png']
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
      },
      {
        id: 'ai-assistant',
        name: 'AI Assistant Pro',
        version: '3.0.1',
        description: 'Advanced AI-powered assistant with natural language processing and smart automation',
        author: 'AI Solutions',
        license: 'Commercial',
        main: '/plugins/ai-assistant/main.js',
        entry: '/plugins/ai-assistant/index.js',
        category: 'ai',
        permissions: [
          { name: 'network', description: 'Access to internet', required: true },
          { name: 'ai', description: 'AI processing capabilities', required: true }
        ],
        rating: 4.7,
        downloads: 12680,
        lastUpdated: '2025-11-28T16:20:00Z'
      },
      {
        id: 'communication-hub',
        name: 'Communication Hub',
        version: '1.8.4',
        description: 'Unified communication platform with chat, video calls, and file sharing',
        author: 'ConnectTech',
        license: 'MIT',
        main: '/plugins/communication-hub/main.js',
        entry: '/plugins/communication-hub/index.js',
        category: 'communication',
        permissions: [
          { name: 'camera', description: 'Access to camera', required: false },
          { name: 'microphone', description: 'Access to microphone', required: false },
          { name: 'network', description: 'Network access', required: true }
        ],
        rating: 4.5,
        downloads: 9830,
        lastUpdated: '2025-11-22T11:30:00Z'
      }
    ];
  };

  const loadReviews = async () => {
    // Mock reviews data
    setReviews({
      'awesome-themes': [
        {
          id: '1',
          pluginId: 'awesome-themes',
          userId: 'user1',
          userName: 'ThemeLover99',
          rating: 5,
          title: 'Beautiful collection!',
          content: 'These themes are absolutely gorgeous! Perfect for customizing Windows 97.',
          helpful: 24,
          createdAt: '2025-11-20T10:30:00Z',
          version: '1.2.0'
        },
        {
          id: '2',
          pluginId: 'awesome-themes',
          userId: 'user2',
          userName: 'RetroFan',
          rating: 4,
          title: 'Great but needs more options',
          content: 'Nice themes but would love to see more customization options.',
          helpful: 18,
          createdAt: '2025-11-18T14:15:00Z',
          version: '1.1.8'
        }
      ],
      'productivity-suite': [
        {
          id: '3',
          pluginId: 'productivity-suite',
          userId: 'user3',
          userName: 'WorkFlow',
          rating: 5,
          title: 'Essential tool!',
          content: 'This has completely transformed my productivity workflow.',
          helpful: 31,
          createdAt: '2025-11-25T09:20:00Z',
          version: '2.1.3'
        }
      ]
    });
  };

  const filteredPlugins = React.useMemo(() => {
    // Skip filtering for import and statistics tabs
    if (activeTab === 'import' || activeTab === 'statistics') {
      return [];
    }
    
    let plugins = activeTab === 'browse' ? availablePlugins : installedPlugins.map(p => p.manifest);

    // Apply search filter
    if (searchTerm) {
      plugins = plugins.filter(plugin =>
        plugin.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        plugin.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        plugin.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
        plugin.keywords?.some(keyword => keyword.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Apply category filter
    if (selectedCategory !== 'all') {
      plugins = plugins.filter(plugin => plugin.category === selectedCategory);
    }

    // Apply additional filters
    if (filters.rating) {
      plugins = plugins.filter(plugin => (plugin.rating || 0) >= filters.rating!);
    }
    if (filters.installed !== undefined) {
      plugins = plugins.filter(plugin => {
        const isInstalled = installedPlugins.some(p => p.manifest.id === plugin.id);
        return filters.installed ? isInstalled : !isInstalled;
      });
    }

    // Sort plugins
    plugins.sort((a, b) => {
      let aValue: any, bValue: any;

      switch (sortBy) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'rating':
          aValue = a.rating || 0;
          bValue = b.rating || 0;
          break;
        case 'downloads':
          aValue = a.downloads || 0;
          bValue = b.downloads || 0;
          break;
        case 'updated':
          aValue = new Date(a.lastUpdated || 0).getTime();
          bValue = new Date(b.lastUpdated || 0).getTime();
          break;
        default:
          return 0;
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return plugins;
  }, [availablePlugins, installedPlugins, searchTerm, selectedCategory, filters, sortBy, sortOrder, activeTab]);

  const handleInstall = async (plugin: PluginManifest) => {
    try {
      setInstallationProgress(prev => ({ ...prev, [plugin.id]: 0 }));
      
      // Simulate installation progress
      for (let progress = 0; progress <= 100; progress += 10) {
        setInstallationProgress(prev => ({ ...prev, [plugin.id]: progress }));
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      await pluginManager.installPlugin(plugin.main);
      
      // Refresh installed plugins
      setInstalledPlugins(pluginManager.getAllPlugins());
      
      setInstallationProgress(prev => ({ ...prev, [plugin.id]: undefined }));
      
      // Show success notification
      console.log(`✅ Plugin installed: ${plugin.name}`);
      
    } catch (error) {
      console.error(`❌ Failed to install plugin ${plugin.name}:`, error);
      setInstallationProgress(prev => ({ ...prev, [plugin.id]: undefined }));
    }
  };

  const handleUninstall = async (plugin: PluginManifest) => {
    if (window.confirm(`Are you sure you want to uninstall "${plugin.name}"?`)) {
      try {
        await pluginManager.uninstallPlugin(plugin.id);
        setInstalledPlugins(pluginManager.getAllPlugins());
        console.log(`🗑️ Plugin uninstalled: ${plugin.name}`);
      } catch (error) {
        console.error(`❌ Failed to uninstall plugin ${plugin.name}:`, error);
      }
    }
  };

  const handleToggle = async (plugin: PluginManifest) => {
    try {
      const instance = pluginManager.getPlugin(plugin.id);
      if (instance?.isEnabled) {
        await pluginManager.disablePlugin(plugin.id);
      } else {
        await pluginManager.enablePlugin(plugin.id);
      }
      setInstalledPlugins(pluginManager.getAllPlugins());
    } catch (error) {
      console.error(`❌ Failed to toggle plugin ${plugin.name}:`, error);
    }
  };

  const PluginCard = ({ plugin }: { plugin: PluginManifest }) => {
    const instance = installedPlugins.find(p => p.manifest.id === plugin.id);
    const isInstalled = !!instance;
    const isEnabled = instance?.isEnabled || false;
    const isActive = instance?.isActive || false;
    const progress = installationProgress[plugin.id];
    const pluginReviews = reviews[plugin.id] || [];
    const avgRating = pluginReviews.length > 0 
      ? pluginReviews.reduce((sum, r) => sum + r.rating, 0) / pluginReviews.length 
      : plugin.rating || 0;

    return (
      <div className="bg-gray-200 border-2 border-t-white border-l-white border-r-gray-600 border-b-gray-600 p-3 hover:bg-gray-150 transition-colors">
        {/* Plugin Header */}
        <div className="flex items-start gap-3 mb-2">
          {plugin.icon ? (
            <img 
              src={plugin.icon} 
              alt={plugin.name}
              className="w-12 h-12 object-cover border border-gray-400"
            />
          ) : (
            <div className="w-12 h-12 bg-blue-500 flex items-center justify-center">
              <Package className="w-6 h-6 text-white" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-sm truncate">{plugin.name}</h3>
            <p className="text-xs text-gray-600">by {plugin.author}</p>
            <div className="flex items-center gap-2 mt-1">
              <div className="flex items-center gap-1">
                <Star className="w-3 h-3 text-yellow-600" />
                <span className="text-xs">{avgRating.toFixed(1)}</span>
              </div>
              <span className="text-xs text-gray-500">•</span>
              <span className="text-xs text-gray-600">{plugin.downloads?.toLocaleString()} downloads</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded">
              {plugin.version}
            </span>
            {isInstalled && (
              <div className="flex items-center gap-1">
                {isEnabled ? (
                  <CheckCircle className="w-4 h-4 text-green-600" title="Enabled" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-600" title="Disabled" />
                )}
                {isActive && (
                  <Play className="w-3 h-3 text-blue-600" title="Active" />
                )}
              </div>
            )}
          </div>
        </div>

        {/* Plugin Description */}
        <p className="text-xs text-gray-700 mb-3 line-clamp-2">{plugin.description}</p>

        {/* Plugin Stats */}
        <div className="flex items-center gap-4 mb-3 text-xs text-gray-600">
          <div className="flex items-center gap-1">
            <Tag className="w-3 h-3" />
            <span className="capitalize">{plugin.category}</span>
          </div>
          {plugin.lastUpdated && (
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>{new Date(plugin.lastUpdated).toLocaleDateString()}</span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <MessageSquare className="w-3 h-3" />
            <span>{pluginReviews.length} reviews</span>
          </div>
        </div>

        {/* Installation Progress */}
        {progress !== undefined && (
          <div className="mb-3">
            <div className="flex items-center gap-2 mb-1">
              <RefreshCw className="w-3 h-3 animate-spin" />
              <span className="text-xs">Installing...</span>
            </div>
            <div className="w-full bg-gray-300 h-2 border border-gray-500">
              <div 
                className="bg-blue-600 h-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2">
          {!isInstalled ? (
            <button
              onClick={() => handleInstall(plugin)}
              disabled={progress !== undefined}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-500 text-white text-xs px-3 py-1.5 rounded border border-blue-800 flex items-center justify-center gap-2"
            >
              {progress !== undefined ? (
                <>
                  <RefreshCw className="w-3 h-3 animate-spin" />
                  Installing...
                </>
              ) : (
                <>
                  <Download className="w-3 h-3" />
                  Install
                </>
              )}
            </button>
          ) : (
            <>
              <button
                onClick={() => handleToggle(plugin)}
                className={`flex-1 text-xs px-3 py-1.5 rounded border flex items-center justify-center gap-2 ${
                  isEnabled
                    ? 'bg-yellow-600 hover:bg-yellow-700 text-white border-yellow-800'
                    : 'bg-green-600 hover:bg-green-700 text-white border-green-800'
                }`}
              >
                {isEnabled ? (
                  <>
                    <Pause className="w-3 h-3" />
                    Disable
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3" />
                    Enable
                  </>
                )}
              </button>
              <button
                onClick={() => handleUninstall(plugin)}
                className="bg-red-600 hover:bg-red-700 text-white text-xs px-3 py-1.5 rounded border border-red-800 flex items-center justify-center gap-2"
              >
                <Trash2 className="w-3 h-3" />
                Remove
              </button>
            </>
          )}
          <button
            onClick={() => setSelectedPlugin(plugin)}
            className="bg-gray-500 hover:bg-gray-600 text-white text-xs px-3 py-1.5 rounded border border-gray-700 flex items-center justify-center gap-2"
          >
            <Eye className="w-3 h-3" />
            Details
          </button>
        </div>

        {/* Security Badge */}
        <div className="flex items-center gap-1 mt-2 text-xs">
          <Shield className="w-3 h-3 text-green-600" />
          <span className="text-green-600">Verified</span>
          <span className="text-gray-500">•</span>
          <span className="text-gray-600">{plugin.permissions.filter(p => p.required).length} permissions</span>
        </div>
      </div>
    );
  };

  const PluginDetails = ({ plugin }: { plugin: PluginManifest }) => {
    const instance = installedPlugins.find(p => p.manifest.id === plugin.id);
    const isInstalled = !!instance;
    const pluginReviews = reviews[plugin.id] || [];

    return (
      <div className="bg-gray-200 border-2 border-t-white border-l-white border-r-gray-600 border-b-gray-600 p-4">
        {/* Header */}
        <div className="flex items-start gap-4 mb-4">
          {plugin.icon && (
            <img 
              src={plugin.icon} 
              alt={plugin.name}
              className="w-16 h-16 object-cover border border-gray-400"
            />
          )}
          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-900 mb-1">{plugin.name}</h2>
            <p className="text-sm text-gray-700 mb-2">by {plugin.author}</p>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-600" />
                <span className="font-bold">{plugin.rating?.toFixed(1) || 'N/A'}</span>
                <span className="text-gray-600">({pluginReviews.length} reviews)</span>
              </div>
              <span className="text-gray-600">•</span>
              <span className="text-gray-600">{plugin.downloads?.toLocaleString()} downloads</span>
              <span className="text-gray-600">•</span>
              <span className="text-gray-600">v{plugin.version}</span>
            </div>
          </div>
          <button
            onClick={() => setSelectedPlugin(null)}
            className="bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 rounded border border-gray-700"
          >
            ✕
          </button>
        </div>

        {/* Screenshots */}
        {plugin.screenshots && plugin.screenshots.length > 0 && (
          <div className="mb-4">
            <h3 className="font-bold text-sm mb-2">Screenshots</h3>
            <div className="flex gap-2 overflow-x-auto">
              {plugin.screenshots.map((screenshot, index) => (
                <img
                  key={index}
                  src={screenshot}
                  alt={`Screenshot ${index + 1}`}
                  className="w-32 h-20 object-cover border border-gray-400 flex-shrink-0"
                />
              ))}
            </div>
          </div>
        )}

        {/* Description */}
        <div className="mb-4">
          <h3 className="font-bold text-sm mb-2">Description</h3>
          <p className="text-sm text-gray-700">{plugin.description}</p>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <h4 className="font-bold text-sm mb-2">Details</h4>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-600">Version:</span>
                <span>{plugin.version}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Category:</span>
                <span className="capitalize">{plugin.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">License:</span>
                <span>{plugin.license}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Last Updated:</span>
                <span>{plugin.lastUpdated ? new Date(plugin.lastUpdated).toLocaleDateString() : 'Unknown'}</span>
              </div>
            </div>
          </div>
          <div>
            <h4 className="font-bold text-sm mb-2">Author</h4>
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-2">
                <User className="w-3 h-3" />
                <span>{plugin.author}</span>
              </div>
              {plugin.authorEmail && (
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">📧</span>
                  <a href={`mailto:${plugin.authorEmail}`} className="text-blue-600 hover:underline">
                    {plugin.authorEmail}
                  </a>
                </div>
              )}
              {plugin.website && (
                <div className="flex items-center gap-2">
                  <ExternalLink className="w-3 h-3" />
                  <a href={plugin.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    Website
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Permissions */}
        <div className="mb-4">
          <h4 className="font-bold text-sm mb-2">Permissions</h4>
          <div className="space-y-2">
            {plugin.permissions.map((permission, index) => (
              <div key={index} className="flex items-center gap-2 p-2 bg-gray-100 border border-gray-300">
                <Shield className={`w-4 h-4 ${permission.required ? 'text-red-600' : 'text-blue-600'}`} />
                <div className="flex-1">
                  <span className="font-bold text-xs">{permission.name}</span>
                  <p className="text-xs text-gray-600">{permission.description}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded ${
                  permission.required ? 'bg-red-200 text-red-800' : 'bg-blue-200 text-blue-800'
                }`}>
                  {permission.required ? 'Required' : 'Optional'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Dependencies */}
        {plugin.dependencies && plugin.dependencies.length > 0 && (
          <div className="mb-4">
            <h4 className="font-bold text-sm mb-2">Dependencies</h4>
            <div className="space-y-1">
              {plugin.dependencies.map((dep, index) => (
                <div key={index} className="flex items-center gap-2 text-xs">
                  <Package className="w-3 h-3" />
                  <span>{dep.name}</span>
                  <span className="text-gray-600">v{dep.version}</span>
                  {dep.optional && (
                    <span className="bg-blue-200 text-blue-800 text-xs px-1 rounded">Optional</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Keywords */}
        {plugin.keywords && plugin.keywords.length > 0 && (
          <div className="mb-4">
            <h4 className="font-bold text-sm mb-2">Tags</h4>
            <div className="flex flex-wrap gap-1">
              {plugin.keywords.map((keyword, index) => (
                <span key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-4 border-t border-gray-400">
          {!isInstalled ? (
            <button
              onClick={() => handleInstall(plugin)}
              disabled={installationProgress[plugin.id] !== undefined}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-500 text-white px-4 py-2 rounded border border-blue-800 flex items-center justify-center gap-2"
            >
              {installationProgress[plugin.id] !== undefined ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Installing...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Install Plugin
                </>
              )}
            </button>
          ) : (
            <>
              <button
                onClick={() => handleToggle(plugin)}
                className={`flex-1 px-4 py-2 rounded border flex items-center justify-center gap-2 ${
                  instance?.isEnabled
                    ? 'bg-yellow-600 hover:bg-yellow-700 text-white border-yellow-800'
                    : 'bg-green-600 hover:bg-green-700 text-white border-green-800'
                }`}
              >
                {instance?.isEnabled ? (
                  <>
                    <Pause className="w-4 h-4" />
                    Disable
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Enable
                  </>
                )}
              </button>
              <button
                onClick={() => handleUninstall(plugin)}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded border border-red-800 flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Uninstall
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  const StatisticsPanel = () => {
    if (!statistics) return <div>Loading statistics...</div>;

    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-gray-200 border-2 border-t-white border-l-white border-r-gray-600 border-b-gray-600 p-4">
          <div className="flex items-center gap-3">
            <Package className="w-8 h-8 text-blue-600" />
            <div>
              <div className="text-2xl font-bold">{statistics.totalPlugins}</div>
              <div className="text-xs text-gray-600">Total Plugins</div>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-200 border-2 border-t-white border-l-white border-r-gray-600 border-b-gray-600 p-4">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-8 h-8 text-green-600" />
            <div>
              <div className="text-2xl font-bold">{statistics.enabledPlugins}</div>
              <div className="text-xs text-gray-600">Enabled</div>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-200 border-2 border-t-white border-l-white border-r-gray-600 border-b-gray-600 p-4">
          <div className="flex items-center gap-3">
            <HardDrive className="w-8 h-8 text-yellow-600" />
            <div>
              <div className="text-2xl font-bold">{(statistics.storageUsed / 1024 / 1024).toFixed(1)}MB</div>
              <div className="text-xs text-gray-600">Storage Used</div>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-200 border-2 border-t-white border-l-white border-r-gray-600 border-b-gray-600 p-4">
          <div className="flex items-center gap-3">
            <Clock className="w-8 h-8 text-purple-600" />
            <div>
              <div className="text-2xl font-bold">{statistics.recentInstallations.length}</div>
              <div className="text-xs text-gray-600">Recent Installs</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p>Loading Plugin Store...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-100">
      {/* Header */}
      <div className="bg-gray-200 border-b-2 border-gray-400 p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Package className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">Plugin Store</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => loadInitialData()}
              className="bg-gray-500 hover:bg-gray-600 text-white px-3 py-1.5 rounded border border-gray-700 flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
            <button
              onClick={onClose}
              className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded border border-red-800"
            >
              ✕ Close
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          {[
            { id: 'browse', label: 'Browse', icon: Eye },
            { id: 'installed', label: 'Installed', icon: Package },
            { id: 'updates', label: 'Updates', icon: RefreshCw },
            { id: 'statistics', label: 'Statistics', icon: BarChart3 },
            { id: 'import', label: 'Import', icon: ExternalLink }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`px-4 py-2 rounded border flex items-center gap-2 ${
                activeTab === id
                  ? 'bg-blue-600 text-white border-blue-800'
                  : 'bg-gray-300 text-gray-700 border-gray-500 hover:bg-gray-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden flex">
        {/* Left Panel - List/Grid */}
        <div className="flex-1 flex flex-col">
          {activeTab === 'statistics' && <StatisticsPanel />}
          
          {/* Dynamic Plugin Importer */}
          {activeTab === 'import' && (
            <div className="h-full bg-white m-4 border-2 border-gray-400">
              <DynamicPluginImporter 
                isActive={true}
                onClose={() => {}}
                onMinimize={() => {}}
                onMaximize={() => {}}
              />
            </div>
          )}
          
          {/* Search and Filters */}
          {activeTab !== 'import' && activeTab !== 'statistics' && (
            <div className="bg-gray-200 border-b-2 border-gray-400 p-4 space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-600" />
              <input
                type="text"
                placeholder="Search plugins..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white border-2 border-gray-400 focus:border-blue-500 outline-none"
              />
            </div>

            {/* Filters Row */}
            <div className="flex items-center gap-4 flex-wrap">
              {/* Category Filter */}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as any)}
                className="bg-white border-2 border-gray-400 px-3 py-1 text-sm"
              >
                <option value="all">All Categories</option>
                {['games', 'productivity', 'utilities', 'themes', 'multimedia', 'ai', 'social', 'education', 'developer', 'security', 'communication', 'file-management', 'system', 'custom'].map(cat => (
                  <option key={cat} value={cat} className="capitalize">{cat.replace('-', ' ')}</option>
                ))}
              </select>

              {/* Sort */}
              <select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [by, order] = e.target.value.split('-');
                  setSortBy(by as any);
                  setSortOrder(order as any);
                }}
                className="bg-white border-2 border-gray-400 px-3 py-1 text-sm"
              >
                <option value="rating-desc">Highest Rated</option>
                <option value="downloads-desc">Most Downloads</option>
                <option value="updated-desc">Recently Updated</option>
                <option value="name-asc">Name A-Z</option>
                <option value="name-desc">Name Z-A</option>
              </select>

              {/* View Mode */}
              <div className="flex border-2 border-gray-400 bg-gray-300">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`px-3 py-1 ${viewMode === 'grid' ? 'bg-white' : 'bg-gray-300'}`}
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-3 py-1 ${viewMode === 'list' ? 'bg-white' : 'bg-gray-300'}`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>

              {/* Filter Toggle */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="bg-gray-500 hover:bg-gray-600 text-white px-3 py-1.5 rounded border border-gray-700 flex items-center gap-2"
              >
                <Filter className="w-4 h-4" />
                Filters
                {showFilters ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              </button>
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <div className="bg-gray-100 border border-gray-400 p-3 space-y-2">
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={filters.installed === true}
                      onChange={(e) => setFilters(prev => ({ ...prev, installed: e.target.checked ? true : undefined }))}
                      className="w-4 h-4"
                    />
                    Installed only
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={filters.installed === false}
                      onChange={(e) => setFilters(prev => ({ ...prev, installed: e.target.checked ? false : undefined }))}
                      className="w-4 h-4"
                    />
                    Not installed
                  </label>
                </div>
                <div className="flex items-center gap-4">
                  <label className="text-sm">Minimum rating:</label>
                  <input
                    type="range"
                    min="0"
                    max="5"
                    step="0.5"
                    value={filters.rating || 0}
                    onChange={(e) => setFilters(prev => ({ ...prev, rating: parseFloat(e.target.value) }))}
                    className="w-24"
                  />
                  <span className="text-sm">{filters.rating || 0} stars</span>
                </div>
              </div>
            )}
            </div>
          )}

          {/* Plugin Grid/List */}
          {activeTab !== 'import' && activeTab !== 'statistics' && (
          <div className="flex-1 overflow-auto p-4">
            {filteredPlugins.length === 0 ? (
              <div className="text-center py-12">
                <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 text-lg mb-2">No plugins found</p>
                <p className="text-gray-500">Try adjusting your search or filters</p>
              </div>
            ) : (
              <div className={
                viewMode === 'grid'
                  ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
                  : 'space-y-3'
              }>
                {filteredPlugins.map(plugin => (
                  <PluginCard key={plugin.id} plugin={plugin} />
                ))}
              </div>
            )}
          </div>
          )}
        </div>

        {/* Right Panel - Details */}
        {selectedPlugin && activeTab !== 'import' && activeTab !== 'statistics' && (
          <div className="w-96 border-l-2 border-gray-400 overflow-auto">
            <PluginDetails plugin={selectedPlugin} />
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="bg-gray-300 border-t-2 border-gray-400 px-4 py-2 flex items-center justify-between text-sm">
        <div className="flex items-center gap-4">
          {activeTab === 'import' ? (
            <span>Dynamic Plugin Importer Ready</span>
          ) : activeTab === 'statistics' ? (
            <span>Plugin Statistics Overview</span>
          ) : (
            <>
              <span>{filteredPlugins.length} plugins</span>
              <span>•</span>
              <span>{installedPlugins.filter(p => p.isEnabled).length} enabled</span>
              <span>•</span>
              <span>{updates.length} updates available</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Wifi className="w-4 h-4 text-green-600" />
          <span className="text-green-600">Online</span>
        </div>
      </div>
    </div>
  );
};

export default PluginStore;