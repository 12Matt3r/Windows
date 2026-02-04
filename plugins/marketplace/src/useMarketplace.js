/**
 * useMarketplace Hook
 * React hook for managing marketplace interactions
 */

import { useState, useEffect } from 'react';

export const useMarketplace = () => {
    const [marketplace, setMarketplace] = useState(null);
    const [featuredPlugins, setFeaturedPlugins] = useState([]);
    const [searchResults, setSearchResults] = useState([]);
    const [developerAccount, setDeveloperAccount] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        initializeMarketplace();
    }, []);

    const initializeMarketplace = async () => {
        try {
            setLoading(true);
            // Mock marketplace initialization
            setMarketplace({
                name: 'Windows 97 Plugin Marketplace',
                version: '1.0.0',
                totalPlugins: 156,
                totalDevelopers: 23,
                totalDownloads: 89432,
                isOnline: true
            });
            
            // Load featured plugins
            setFeaturedPlugins([
                {
                    id: 'calculator-pro-marketplace',
                    name: 'Windows Calculator Pro',
                    description: 'Enhanced scientific calculator with advanced mathematical functions',
                    author: 'MiniMax Agent',
                    category: 'productivity',
                    version: '1.0.0',
                    downloadCount: 15420,
                    rating: 4.8,
                    reviewCount: 127,
                    isFeatured: true,
                    isVerified: true,
                    tags: ['calculator', 'scientific', 'math', 'productivity'],
                    price: 'Free',
                    size: '128KB',
                    securityScore: 95,
                    publishedAt: Date.now() - (30 * 24 * 60 * 60 * 1000),
                    icon: '🧮'
                },
                {
                    id: 'snake-game-marketplace',
                    name: 'Retro Snake Game',
                    description: 'Classic Snake game with authentic retro graphics and multiple difficulty levels',
                    author: 'MiniMax Agent',
                    category: 'games',
                    version: '1.0.0',
                    downloadCount: 8934,
                    rating: 4.6,
                    reviewCount: 89,
                    isFeatured: true,
                    isVerified: true,
                    tags: ['snake', 'game', 'retro', 'arcade', 'classic'],
                    price: 'Free',
                    size: '96KB',
                    securityScore: 92,
                    publishedAt: Date.now() - (25 * 24 * 60 * 60 * 1000),
                    icon: '🐍'
                },
                {
                    id: 'theme-manager-marketplace',
                    name: 'Desktop Theme Manager',
                    description: 'Professional desktop theme management with custom wallpapers and color schemes',
                    author: 'MiniMax Agent',
                    category: 'themes',
                    version: '1.0.0',
                    downloadCount: 12356,
                    rating: 4.9,
                    reviewCount: 156,
                    isFeatured: true,
                    isVerified: true,
                    tags: ['themes', 'wallpaper', 'desktop', 'customization', 'visual'],
                    price: 'Free',
                    size: '245KB',
                    securityScore: 98,
                    publishedAt: Date.now() - (20 * 24 * 60 * 60 * 1000),
                    icon: '🎨'
                }
            ]);
            
            setLoading(false);
        } catch (err) {
            setError(err.message);
            setLoading(false);
        }
    };

    const searchPlugins = async (query, filters = {}) => {
        try {
            setLoading(true);
            
            // Mock search implementation
            let results = featuredPlugins;
            
            if (query && query.trim()) {
                results = results.filter(plugin => 
                    plugin.name.toLowerCase().includes(query.toLowerCase()) ||
                    plugin.description.toLowerCase().includes(query.toLowerCase()) ||
                    plugin.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
                );
            }
            
            if (filters.category && filters.category !== 'all') {
                results = results.filter(plugin => plugin.category === filters.category);
            }
            
            if (filters.minRating) {
                results = results.filter(plugin => plugin.rating >= filters.minRating);
            }
            
            if (filters.isVerified !== undefined) {
                results = results.filter(plugin => plugin.isVerified === filters.isVerified);
            }
            
            // Sort results
            if (filters.sortBy) {
                switch (filters.sortBy) {
                    case 'downloads':
                        results.sort((a, b) => b.downloadCount - a.downloadCount);
                        break;
                    case 'rating':
                        results.sort((a, b) => b.rating - a.rating);
                        break;
                    case 'newest':
                        results.sort((a, b) => b.publishedAt - a.publishedAt);
                        break;
                    default:
                        // Default: featured first, then by downloads
                        results.sort((a, b) => {
                            if (a.isFeatured && !b.isFeatured) return -1;
                            if (!a.isFeatured && b.isFeatured) return 1;
                            return b.downloadCount - a.downloadCount;
                        });
                }
            }
            
            setSearchResults(results);
            setLoading(false);
            
            return {
                results,
                total: results.length,
                query,
                filters
            };
        } catch (err) {
            setError(err.message);
            setLoading(false);
            throw err;
        }
    };

    const getFeaturedPlugins = () => {
        return featuredPlugins.filter(plugin => plugin.isFeatured);
    };

    const getPluginsByCategory = (category) => {
        if (category === 'all') return featuredPlugins;
        return featuredPlugins.filter(plugin => plugin.category === category);
    };

    const downloadPlugin = async (pluginId, version = 'latest') => {
        try {
            setLoading(true);
            
            // Mock download implementation
            const plugin = featuredPlugins.find(p => p.id === pluginId);
            if (!plugin) {
                throw new Error('Plugin not found');
            }
            
            // Simulate download process
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // Update download count
            plugin.downloadCount += 1;
            
            setLoading(false);
            
            return {
                success: true,
                pluginId,
                version,
                message: `Successfully downloaded ${plugin.name}`,
                downloadUrl: `mock-download-url/${pluginId}/${version}`,
                size: plugin.size
            };
        } catch (err) {
            setError(err.message);
            setLoading(false);
            throw err;
        }
    };

    const registerDeveloper = async (developerData) => {
        try {
            setLoading(true);
            
            // Mock developer registration
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            const newDeveloperAccount = {
                id: `dev-${Date.now()}`,
                ...developerData,
                status: 'pending-verification',
                joinedAt: Date.now(),
                stats: {
                    totalPlugins: 0,
                    totalDownloads: 0,
                    averageRating: 0,
                    totalRevenue: 0
                }
            };
            
            setDeveloperAccount(newDeveloperAccount);
            setLoading(false);
            
            return {
                success: true,
                developerId: newDeveloperAccount.id,
                status: 'pending-verification',
                message: 'Developer account created successfully'
            };
        } catch (err) {
            setError(err.message);
            setLoading(false);
            throw err;
        }
    };

    const submitPlugin = async (pluginData) => {
        try {
            setLoading(true);
            
            // Mock plugin submission
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            const submission = {
                id: `submission-${Date.now()}`,
                pluginData,
                status: 'pending',
                submittedAt: Date.now(),
                estimatedReviewTime: '24-48 hours'
            };
            
            setLoading(false);
            
            return {
                success: true,
                submissionId: submission.id,
                status: 'pending',
                message: 'Plugin submitted for review successfully'
            };
        } catch (err) {
            setError(err.message);
            setLoading(false);
            throw err;
        }
    };

    const getPluginDetails = async (pluginId) => {
        try {
            const plugin = featuredPlugins.find(p => p.id === pluginId);
            if (!plugin) {
                throw new Error('Plugin not found');
            }
            
            return {
                ...plugin,
                detailedDescription: `${plugin.description}\n\nThis plugin provides advanced functionality with a focus on user experience and performance. Built with modern best practices and security in mind.`,
                changelog: [
                    {
                        version: '1.0.0',
                        date: new Date(plugin.publishedAt).toLocaleDateString(),
                        changes: ['Initial release', 'Core functionality implemented', 'Security optimizations']
                    }
                ],
                compatibility: {
                    windows97Ultimate: '1.0.0 - 2.0.0',
                    platforms: ['Windows', 'Linux', 'macOS'],
                    requirements: ['Plugin System enabled']
                }
            };
        } catch (err) {
            setError(err.message);
            throw err;
        }
    };

    const getDeveloperStats = (developerId) => {
        // Mock developer statistics
        return {
            totalPlugins: 3,
            totalDownloads: 36710,
            averageRating: 4.8,
            totalRevenue: 0,
            monthlyDownloads: 5234,
            pendingSubmissions: 1,
            topPlugin: featuredPlugins[0]
        };
    };

    const formatNumber = (num) => {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    };

    const clearError = () => {
        setError(null);
    };

    return {
        // State
        marketplace,
        featuredPlugins,
        searchResults,
        developerAccount,
        loading,
        error,
        
        // Actions
        searchPlugins,
        getFeaturedPlugins,
        getPluginsByCategory,
        downloadPlugin,
        registerDeveloper,
        submitPlugin,
        getPluginDetails,
        getDeveloperStats,
        formatNumber,
        clearError,
        initializeMarketplace
    };
};