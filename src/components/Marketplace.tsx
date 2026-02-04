/**
 * Marketplace Component
 * Online Plugin Marketplace with authentic Windows 97 design
 */

import React, { useEffect, useState } from 'react';
import { Search, Download, Star, User, Clock, Shield, TrendingUp, Plus } from 'lucide-react';

const Marketplace = ({ isOpen, onClose }) => {
    const [marketplace, setMarketplace] = useState(null);
    const [activeTab, setActiveTab] = useState('discover');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [featuredPlugins, setFeaturedPlugins] = useState([]);
    const [filteredPlugins, setFilteredPlugins] = useState([]);
    const [selectedPlugin, setSelectedPlugin] = useState(null);
    const [showPluginDetails, setShowPluginDetails] = useState(false);
    const [showDeveloperPortal, setShowDeveloperPortal] = useState(false);
    const [developerAccount, setDeveloperAccount] = useState(null);

    const categories = [
        { id: 'all', name: 'All Categories', icon: '📦' },
        { id: 'productivity', name: 'Productivity', icon: '💼' },
        { id: 'games', name: 'Games', icon: '🎮' },
        { id: 'themes', name: 'Themes', icon: '🎨' },
        { id: 'utilities', name: 'Utilities', icon: '🔧' },
        { id: 'multimedia', name: 'Multimedia', icon: '🎵' },
        { id: 'communication', name: 'Communication', icon: '💬' }
    ];

    useEffect(() => {
        if (!isOpen) return;
        
        const initMarketplace = async () => {
            try {
                // Initialize marketplace service (mock for now)
                setMarketplace({
                    name: 'Windows 97 Plugin Marketplace',
                    version: '1.0.0',
                    totalPlugins: 156,
                    totalDevelopers: 23,
                    totalDownloads: 89432
                });
                
                // Load featured plugins (mock data)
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
                
            } catch (error) {
                console.error('Failed to initialize marketplace:', error);
            }
        };
        
        initMarketplace();
    }, [isOpen]);

    useEffect(() => {
        // Filter plugins based on search and category
        let filtered = featuredPlugins;
        
        if (searchQuery.trim()) {
            filtered = filtered.filter(plugin => 
                plugin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                plugin.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                plugin.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
            );
        }
        
        if (selectedCategory !== 'all') {
            filtered = filtered.filter(plugin => plugin.category === selectedCategory);
        }
        
        setFilteredPlugins(filtered);
    }, [searchQuery, selectedCategory, featuredPlugins]);

    const formatNumber = (num) => {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    };

    const formatDate = (timestamp) => {
        const daysAgo = Math.floor((Date.now() - timestamp) / (1000 * 60 * 60 * 24));
        if (daysAgo === 0) return 'Today';
        if (daysAgo === 1) return 'Yesterday';
        if (daysAgo < 30) return `${daysAgo} days ago`;
        if (daysAgo < 365) return `${Math.floor(daysAgo / 30)} months ago`;
        return `${Math.floor(daysAgo / 365)} years ago`;
    };

    const renderStars = (rating) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        
        for (let i = 0; i < 5; i++) {
            if (i < fullStars) {
                stars.push(<Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />);
            } else if (i === fullStars && hasHalfStar) {
                stars.push(<Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400 opacity-50" />);
            } else {
                stars.push(<Star key={i} className="w-4 h-4 text-gray-400" />);
            }
        }
        
        return stars;
    };

    const handlePluginClick = (plugin) => {
        setSelectedPlugin(plugin);
        setShowPluginDetails(true);
    };

    const handleDownload = (plugin) => {
        // Simulate download
        alert(`Downloading ${plugin.name}...`);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            {/* Main Window */}
            <div className="w-[960px] h-[700px] bg-[#c0c0c0] border-4 border-t-white border-l-white border-r-black border-b-black">
                {/* Title Bar */}
                <div className="h-8 bg-[#000080] flex items-center justify-between px-2 text-white text-sm font-bold">
                    <span>🛒 Windows 97 Plugin Marketplace</span>
                    <div className="flex gap-1">
                        <button 
                            className="w-6 h-6 bg-[#c0c0c0] border-2 border-t-white border-l-white border-r-black border-b-black flex items-center justify-center text-black text-xs"
                            onClick={onClose}
                        >
                            _
                        </button>
                        <button 
                            className="w-6 h-6 bg-[#c0c0c0] border-2 border-t-white border-l-white border-r-black border-b-black flex items-center justify-center text-black text-xs"
                            onClick={onClose}
                        >
                            ×
                        </button>
                    </div>
                </div>

                {/* Menu Bar */}
                <div className="h-6 bg-[#c0c0c0] border-b border-t-white border-b-[#808080] flex items-center px-2">
                    <div className="text-xs">
                        <span className="mr-4">File</span>
                        <span className="mr-4">Edit</span>
                        <span className="mr-4">View</span>
                        <span className="mr-4">Plugins</span>
                        <span>Help</span>
                    </div>
                </div>

                {/* Tab Bar */}
                <div className="h-8 bg-[#c0c0c0] border-b border-t-white border-b-[#808080] flex">
                    <button
                        className={`px-4 py-1 text-sm font-bold border-r border-b border-t-white border-b-[#808080] ${
                            activeTab === 'discover' ? 'bg-white' : 'bg-[#c0c0c0]'
                        }`}
                        onClick={() => setActiveTab('discover')}
                    >
                        Discover
                    </button>
                    <button
                        className={`px-4 py-1 text-sm font-bold border-r border-b border-t-white border-b-[#808080] ${
                            activeTab === 'developer' ? 'bg-white' : 'bg-[#c0c0c0]'
                        }`}
                        onClick={() => setShowDeveloperPortal(!showDeveloperPortal)}
                    >
                        Developer Portal
                    </button>
                    <button
                        className={`px-4 py-1 text-sm font-bold border-r border-b border-t-white border-b-[#808080] ${
                            activeTab === 'submissions' ? 'bg-white' : 'bg-[#c0c0c0]'
                        }`}
                        onClick={() => setActiveTab('submissions')}
                    >
                        My Submissions
                    </button>
                    <button
                        className={`px-4 py-1 text-sm font-bold border-r border-b border-t-white border-b-[#808080] ${
                            activeTab === 'downloads' ? 'bg-white' : 'bg-[#c0c0c0]'
                        }`}
                        onClick={() => setActiveTab('downloads')}
                    >
                        Downloads
                    </button>
                </div>

                {/* Content Area */}
                <div className="p-4 h-[550px] overflow-y-auto">
                    {activeTab === 'discover' && (
                        <div>
                            {/* Search Bar */}
                            <div className="mb-4">
                                <div className="flex items-center gap-2">
                                    <div className="flex-1 relative">
                                        <input
                                            type="text"
                                            placeholder="Search plugins..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="w-full h-8 px-2 text-sm bg-white border-2 border-t-white border-l-white border-r-[#808080] border-b-[#808080]"
                                        />
                                        <Search className="absolute right-2 top-1 w-4 h-4 text-gray-600" />
                                    </div>
                                    <button className="px-4 py-1 text-sm font-bold bg-[#c0c0c0] border-2 border-t-white border-l-white border-r-black border-b-black">
                                        Search
                                    </button>
                                </div>
                            </div>

                            {/* Category Filter */}
                            <div className="mb-4">
                                <div className="flex flex-wrap gap-2">
                                    {categories.map((category) => (
                                        <button
                                            key={category.id}
                                            className={`px-3 py-1 text-sm border-2 border-t-white border-l-white border-r-black border-b-black ${
                                                selectedCategory === category.id
                                                    ? 'bg-[#000080] text-white'
                                                    : 'bg-[#c0c0c0]'
                                            }`}
                                            onClick={() => setSelectedCategory(category.id)}
                                        >
                                            {category.icon} {category.name}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Plugin Grid */}
                            <div className="grid grid-cols-3 gap-3">
                                {filteredPlugins.map((plugin) => (
                                    <div
                                        key={plugin.id}
                                        className="border-2 border-t-white border-l-white border-r-black border-b-black bg-[#c0c0c0] p-3 cursor-pointer hover:bg-[#d0d0d0]"
                                        onClick={() => handlePluginClick(plugin)}
                                    >
                                        {/* Plugin Icon and Title */}
                                        <div className="flex items-start gap-3 mb-2">
                                            <div className="w-12 h-12 bg-gradient-to-br from-[#808080] to-[#c0c0c0] border-2 border-t-white border-l-white border-r-black border-b-black flex items-center justify-center text-2xl">
                                                {plugin.icon}
                                            </div>
                                            <div className="flex-1">
                                                <div className="font-bold text-sm">{plugin.name}</div>
                                                <div className="text-xs text-gray-600">by {plugin.author}</div>
                                            </div>
                                            {plugin.isVerified && (
                                                <div className="w-6 h-6 bg-green-500 text-white text-xs flex items-center justify-center rounded-sm">
                                                    ✓
                                                </div>
                                            )}
                                        </div>

                                        {/* Plugin Description */}
                                        <div className="text-xs mb-3 leading-tight">
                                            {plugin.description.length > 80 
                                                ? plugin.description.substring(0, 80) + '...' 
                                                : plugin.description}
                                        </div>

                                        {/* Plugin Stats */}
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-1">
                                                {renderStars(plugin.rating)}
                                                <span className="text-xs">{plugin.rating}</span>
                                            </div>
                                            <div className="text-xs text-gray-600">
                                                {formatNumber(plugin.downloadCount)} downloads
                                            </div>
                                        </div>

                                        {/* Plugin Tags */}
                                        <div className="flex flex-wrap gap-1 mb-2">
                                            {plugin.tags.slice(0, 3).map((tag, index) => (
                                                <span key={index} className="text-xs bg-[#d0d0d0] px-1">
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>

                                        {/* Plugin Actions */}
                                        <div className="flex justify-between items-center">
                                            <div className="text-xs">
                                                <span className="font-bold text-green-600">{plugin.price}</span>
                                                <span className="text-gray-600 ml-2">{plugin.size}</span>
                                            </div>
                                            <div className="flex gap-1">
                                                {plugin.isFeatured && (
                                                    <span className="text-xs bg-yellow-200 px-1">Featured</span>
                                                )}
                                                <button
                                                    className="px-2 py-1 text-xs bg-blue-600 text-white"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDownload(plugin);
                                                    }}
                                                >
                                                    Download
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Results Summary */}
                            <div className="mt-4 text-xs text-gray-600 border-t border-t-white border-b-[#808080] pt-2">
                                Found {filteredPlugins.length} plugins • {marketplace?.totalPlugins || 0} total plugins available
                            </div>
                        </div>
                    )}

                    {activeTab === 'developer' && (
                        <div>
                            <h3 className="text-lg font-bold mb-4">🏢 Developer Portal</h3>
                            {!developerAccount ? (
                                <div className="border-2 border-t-white border-l-white border-r-black border-b-black bg-white p-6">
                                    <div className="text-center">
                                        <h4 className="font-bold mb-2">Become a Plugin Developer</h4>
                                        <p className="text-sm mb-4">
                                            Join our community of plugin developers and share your creations with thousands of users.
                                        </p>
                                        <button className="px-4 py-2 text-sm font-bold bg-[#c0c0c0] border-2 border-t-white border-l-white border-r-black border-b-black">
                                            Register as Developer
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div>
                                    <div className="border-2 border-t-white border-l-white border-r-black border-b-black bg-white p-4 mb-4">
                                        <h4 className="font-bold">Developer Account</h4>
                                        <p className="text-sm">{developerAccount.name}</p>
                                    </div>
                                    <button className="px-4 py-2 text-sm font-bold bg-green-600 text-white">
                                        ➕ Submit New Plugin
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'submissions' && (
                        <div>
                            <h3 className="text-lg font-bold mb-4">📤 My Submissions</h3>
                            <div className="border-2 border-t-white border-l-white border-r-black border-b-black bg-white p-4">
                                <div className="text-center text-gray-600">
                                    <p>No submissions yet</p>
                                    <p className="text-sm">Submit your first plugin to get started</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'downloads' && (
                        <div>
                            <h3 className="text-lg font-bold mb-4">📥 Downloaded Plugins</h3>
                            <div className="border-2 border-t-white border-l-white border-r-black border-b-black bg-white p-4">
                                <div className="text-center text-gray-600">
                                    <p>No downloads yet</p>
                                    <p className="text-sm">Downloaded plugins will appear here</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Status Bar */}
                <div className="h-6 bg-[#c0c0c0] border-t border-t-white border-b-[#808080] flex items-center px-2 text-xs">
                    <div className="flex-1">
                        {marketplace?.totalPlugins || 0} plugins • {marketplace?.totalDevelopers || 0} developers • {formatNumber(marketplace?.totalDownloads || 0)} downloads
                    </div>
                    <div>
                        Online
                    </div>
                </div>
            </div>

            {/* Plugin Details Modal */}
            {showPluginDetails && selectedPlugin && (
                <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-60">
                    <div className="w-[600px] h-[500px] bg-[#c0c0c0] border-4 border-t-white border-l-white border-r-black border-b-black">
                        <div className="h-8 bg-[#000080] flex items-center justify-between px-2 text-white text-sm font-bold">
                            <span>{selectedPlugin.name} - Plugin Details</span>
                            <button 
                                className="w-6 h-6 bg-[#c0c0c0] border-2 border-t-white border-l-white border-r-black border-b-black flex items-center justify-center text-black text-xs"
                                onClick={() => setShowPluginDetails(false)}
                            >
                                ×
                            </button>
                        </div>
                        <div className="p-4 overflow-y-auto">
                            <div className="flex items-start gap-4 mb-4">
                                <div className="w-16 h-16 bg-gradient-to-br from-[#808080] to-[#c0c0c0] border-2 border-t-white border-l-white border-r-black border-b-black flex items-center justify-center text-3xl">
                                    {selectedPlugin.icon}
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-lg font-bold">{selectedPlugin.name}</h3>
                                    <p className="text-sm text-gray-600 mb-2">by {selectedPlugin.author}</p>
                                    <div className="flex items-center gap-2 mb-2">
                                        {renderStars(selectedPlugin.rating)}
                                        <span className="text-sm">({selectedPlugin.rating}) • {selectedPlugin.reviewCount} reviews</span>
                                    </div>
                                    <div className="flex gap-2 text-xs">
                                        {selectedPlugin.isVerified && <span className="bg-green-200 px-2 py-1">Verified</span>}
                                        {selectedPlugin.isFeatured && <span className="bg-yellow-200 px-2 py-1">Featured</span>}
                                        <span className="bg-blue-200 px-2 py-1">{selectedPlugin.category}</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="border-2 border-t-white border-l-white border-r-black border-b-black bg-white p-4 mb-4">
                                <p className="text-sm">{selectedPlugin.description}</p>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <div>
                                    <h4 className="font-bold text-sm mb-2">Statistics</h4>
                                    <div className="text-xs space-y-1">
                                        <div>Downloads: {formatNumber(selectedPlugin.downloadCount)}</div>
                                        <div>Size: {selectedPlugin.size}</div>
                                        <div>Version: {selectedPlugin.version}</div>
                                        <div>Published: {formatDate(selectedPlugin.publishedAt)}</div>
                                    </div>
                                </div>
                                <div>
                                    <h4 className="font-bold text-sm mb-2">Security</h4>
                                    <div className="text-xs space-y-1">
                                        <div>Security Score: {selectedPlugin.securityScore}/100</div>
                                        <div>Risk Level: Low</div>
                                        <div>Permissions: 3</div>
                                        <div>Last Scan: Today</div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-between items-center">
                                <div className="text-sm">
                                    <span className="font-bold text-green-600 text-lg">{selectedPlugin.price}</span>
                                </div>
                                <div className="flex gap-2">
                                    <button 
                                        className="px-4 py-2 text-sm font-bold bg-[#c0c0c0] border-2 border-t-white border-l-white border-r-black border-b-black"
                                        onClick={() => setShowPluginDetails(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        className="px-4 py-2 text-sm font-bold bg-blue-600 text-white"
                                        onClick={() => {
                                            handleDownload(selectedPlugin);
                                            setShowPluginDetails(false);
                                        }}
                                    >
                                        📥 Download
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Marketplace;