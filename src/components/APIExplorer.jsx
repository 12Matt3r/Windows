import React, { useState } from 'react';

const APIExplorer = ({ 
    apiDocumentation = [],
    searchResults = [],
    onSearchAPI,
    onGetAPIClass
}) => {
    const [activeTab, setActiveTab] = useState('browser');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedClass, setSelectedClass] = useState(null);
    const [selectedMethod, setSelectedMethod] = useState(null);
    const [favorites, setFavorites] = useState([]);
    const [showSearchDialog, setShowSearchDialog] = useState(false);

    // Sample API data
    const sampleAPI = apiDocumentation.length > 0 ? apiDocumentation : [
        {
            class: 'SystemManager',
            description: 'Core system management service providing unified API for performance monitoring, process control, and system administration',
            methods: [
                {
                    name: 'getPerformanceMetrics',
                    parameters: [
                        { name: 'refreshInterval', type: 'number', description: 'Refresh interval in milliseconds', optional: true }
                    ],
                    returnType: 'PerformanceMetrics',
                    description: 'Retrieves real-time system performance data including CPU, memory, and disk usage metrics',
                    example: 'systemManager.getPerformanceMetrics(1000)',
                    since: '1.0.0',
                    deprecated: false
                },
                {
                    name: 'getProcessList',
                    parameters: [
                        { name: 'includeSystem', type: 'boolean', description: 'Include system processes', optional: true, defaultValue: false }
                    ],
                    returnType: 'ProcessList',
                    description: 'Returns a list of running processes with resource usage information',
                    example: 'systemManager.getProcessList(true)',
                    since: '1.0.0',
                    deprecated: false
                },
                {
                    name: 'manageNetwork',
                    parameters: [
                        { name: 'operation', type: 'string', description: 'Network operation to perform' },
                        { name: 'config', type: 'object', description: 'Configuration parameters', optional: true }
                    ],
                    returnType: 'NetworkResult',
                    description: 'Manages network connections, WiFi settings, and network diagnostics',
                    example: 'systemManager.manageNetwork("connect", { ssid: "MyNetwork" })',
                    since: '1.5.0',
                    deprecated: false
                }
            ]
        },
        {
            class: 'DevelopmentManager',
            description: 'Development tools and programming utilities manager providing code editing, debugging, and build tools',
            methods: [
                {
                    name: 'createProject',
                    parameters: [
                        { name: 'projectData', type: 'object', description: 'Project configuration and metadata' }
                    ],
                    returnType: 'Project',
                    description: 'Creates a new development project with specified configuration',
                    example: 'devManager.createProject({ name: "MyApp", type: "web" })',
                    since: '2.0.0',
                    deprecated: false
                },
                {
                    name: 'updateCodeBuffer',
                    parameters: [
                        { name: 'filename', type: 'string', description: 'File name to update' },
                        { name: 'content', type: 'string', description: 'New file content' },
                        { name: 'language', type: 'string', description: 'Programming language', optional: true }
                    ],
                    returnType: 'CodeBuffer',
                    description: 'Updates the content of a code buffer and marks it as modified',
                    example: 'devManager.updateCodeBuffer("main.js", "console.log(\'Hello\');", "javascript")',
                    since: '2.0.0',
                    deprecated: false
                }
            ]
        },
        {
            class: 'PluginManager',
            description: 'Plugin system manager for loading, managing, and orchestrating plugin functionality',
            methods: [
                {
                    name: 'loadPlugin',
                    parameters: [
                        { name: 'pluginId', type: 'string', description: 'Unique plugin identifier' },
                        { name: 'config', type: 'object', description: 'Plugin configuration', optional: true }
                    ],
                    returnType: 'PluginInstance',
                    description: 'Loads and initializes a plugin with optional configuration',
                    example: 'pluginManager.loadPlugin("calculator", { theme: "dark" })',
                    since: '3.0.0',
                    deprecated: false
                }
            ]
        }
    ];

    const tabs = [
        { id: 'browser', label: 'Browser', icon: '🌐' },
        { id: 'search', label: 'Search', icon: '🔍' },
        { id: 'favorites', label: 'Favorites', icon: '⭐' },
        { id: 'examples', label: 'Examples', icon: '📋' }
    ];

    const handleSearch = () => {
        if (searchQuery.trim()) {
            onSearchAPI && onSearchAPI(searchQuery);
            setShowSearchDialog(false);
        }
    };

    const handleClassSelect = (className) => {
        const apiClass = onGetAPIClass ? onGetAPIClass(className) : 
            sampleAPI.find(api => api.class === className);
        setSelectedClass(apiClass);
        setSelectedMethod(null);
    };

    const handleMethodSelect = (method) => {
        setSelectedMethod(method);
    };

    const toggleFavorite = (item) => {
        const isFavorite = favorites.some(fav => fav.id === item.id);
        if (isFavorite) {
            setFavorites(favorites.filter(fav => fav.id !== item.id));
        } else {
            setFavorites([...favorites, { ...item, id: `${item.type}-${item.name}` }]);
        }
    };

    const formatDataType = (type) => {
        const typeColors = {
            'string': '#cc6600',
            'number': '#0066cc',
            'boolean': '#009900',
            'object': '#9933cc',
            'array': '#ff6600',
            'function': '#cc0000'
        };
        const color = typeColors[type.toLowerCase()] || '#666666';
        return <span style={{ color, fontSize: '7pt' }}>{type}</span>;
    };

    return (
        <div className="api-explorer" style={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#c0c0c0',
            fontFamily: 'Tahoma, sans-serif',
            fontSize: '8pt'
        }}>
            {/* Header */}
            <div className="api-header" style={{
                padding: '4px 8px',
                backgroundColor: '#c0c0c0',
                borderBottom: '2px outset #c0c0c0',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
            }}>
                <strong style={{ fontSize: '9pt' }}>API Explorer '97</strong>
                
                <div style={{ marginLeft: '16px', flex: 1 }}>
                    <input
                        type="text"
                        placeholder="Search API..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                            width: '200px',
                            fontSize: '8pt',
                            padding: '2px',
                            border: '1px inset #c0c0c0'
                        }}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    />
                </div>
                
                <button onClick={handleSearch} style={buttonStyle} title="Search API">
                    🔍 Search
                </button>
                
                <button style={buttonStyle} title="Refresh">
                    🔄 Refresh
                </button>
            </div>

            {/* Tab Interface */}
            <div className="api-tabs" style={{
                display: 'flex',
                backgroundColor: '#c0c0c0',
                borderBottom: '2px inset #c0c0c0'
            }}>
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        style={{
                            ...tabButtonStyle,
                            backgroundColor: activeTab === tab.id ? '#c0c0c0' : '#a0a0a0',
                            borderBottom: activeTab === tab.id ? 'none' : '2px outset #c0c0c0'
                        }}
                    >
                        {tab.icon} {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="api-content" style={{
                flex: 1,
                display: 'flex',
                backgroundColor: '#c0c0c0'
            }}>
                {/* Browser Tab */}
                {activeTab === 'browser' && (
                    <>
                        {/* Class List */}
                        <div style={{
                            width: '250px',
                            backgroundColor: '#ffffff',
                            border: '2px inset #c0c0c0',
                            overflow: 'auto'
                        }}>
                            <div style={{
                                padding: '4px 8px',
                                backgroundColor: '#c0c0c0',
                                borderBottom: '1px inset #c0c0c0',
                                fontWeight: 'bold'
                            }}>
                                API Classes
                            </div>
                            
                            <div className="class-list" style={{ padding: '4px' }}>
                                {sampleAPI.map((apiClass, index) => (
                                    <div
                                        key={index}
                                        style={{
                                            padding: '4px 8px',
                                            marginBottom: '2px',
                                            cursor: 'pointer',
                                            backgroundColor: selectedClass?.class === apiClass.class ? '#e6f3ff' : 'transparent',
                                            border: '1px solid transparent'
                                        }}
                                        onClick={() => handleClassSelect(apiClass.class)}
                                    >
                                        <div style={{ fontWeight: 'bold', fontSize: '8pt' }}>
                                            📦 {apiClass.class}
                                        </div>
                                        <div style={{ fontSize: '7pt', color: '#666666', marginTop: '2px' }}>
                                            {apiClass.description.substring(0, 60)}...
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Method List */}
                        <div style={{
                            width: '300px',
                            backgroundColor: '#ffffff',
                            border: '2px inset #c0c0c0',
                            borderLeft: 'none',
                            overflow: 'auto'
                        }}>
                            {selectedClass ? (
                                <>
                                    <div style={{
                                        padding: '4px 8px',
                                        backgroundColor: '#c0c0c0',
                                        borderBottom: '1px inset #c0c0c0',
                                        fontWeight: 'bold'
                                    }}>
                                        Methods - {selectedClass.class}
                                    </div>
                                    
                                    <div className="method-list" style={{ padding: '4px' }}>
                                        {selectedClass.methods.map((method, index) => (
                                            <div
                                                key={index}
                                                style={{
                                                    padding: '6px 8px',
                                                    marginBottom: '2px',
                                                    cursor: 'pointer',
                                                    backgroundColor: selectedMethod?.name === method.name ? '#f0f8ff' : 'transparent',
                                                    border: '1px solid transparent'
                                                }}
                                                onClick={() => handleMethodSelect(method)}
                                            >
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    <span style={{ fontSize: '8pt', fontWeight: 'bold' }}>
                                                        ⚙ {method.name}()
                                                    </span>
                                                    {method.deprecated && (
                                                        <span style={{ 
                                                            fontSize: '7pt', 
                                                            color: '#ff0000',
                                                            fontWeight: 'bold'
                                                        }}>
                                                            DEPRECATED
                                                        </span>
                                                    )}
                                                </div>
                                                <div style={{ fontSize: '7pt', color: '#666666', marginTop: '2px' }}>
                                                    {method.description.substring(0, 50)}...
                                                </div>
                                                <div style={{ fontSize: '7pt', color: '#0066cc', marginTop: '2px' }}>
                                                    Returns: {method.returnType}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            ) : (
                                <div style={{ 
                                    padding: '20px', 
                                    textAlign: 'center', 
                                    color: '#666666',
                                    fontSize: '8pt' 
                                }}>
                                    Select a class to view methods
                                </div>
                            )}
                        </div>

                        {/* Method Details */}
                        <div style={{
                            flex: 1,
                            backgroundColor: '#ffffff',
                            border: '2px inset #c0c0c0',
                            borderLeft: 'none',
                            overflow: 'auto'
                        }}>
                            {selectedMethod ? (
                                <div style={{ padding: '8px' }}>
                                    {/* Method Header */}
                                    <div style={{ marginBottom: '16px', borderBottom: '1px solid #e0e0e0', paddingBottom: '8px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <h3 style={{ margin: 0, fontSize: '10pt' }}>
                                                {selectedMethod.name}()
                                            </h3>
                                            <button
                                                onClick={() => toggleFavorite({ 
                                                    type: 'method', 
                                                    name: selectedMethod.name,
                                                    class: selectedClass.class 
                                                })}
                                                style={{
                                                    fontSize: '8pt',
                                                    padding: '2px 4px',
                                                    backgroundColor: '#c0c0c0',
                                                    border: '1px outset #c0c0c0',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                {favorites.some(fav => fav.name === selectedMethod.name) ? '⭐' : '☆'}
                                            </button>
                                        </div>
                                        <div style={{ fontSize: '8pt', color: '#666666', marginTop: '4px' }}>
                                            Class: <strong>{selectedClass.class}</strong>
                                        </div>
                                        <div style={{ fontSize: '8pt', color: '#0066cc', marginTop: '2px' }}>
                                            Returns: {selectedMethod.returnType}
                                        </div>
                                        {selectedMethod.deprecated && (
                                            <div style={{ 
                                                fontSize: '7pt', 
                                                color: '#ff0000', 
                                                fontWeight: 'bold',
                                                marginTop: '4px'
                                            }}>
                                                ⚠ This method is deprecated
                                            </div>
                                        )}
                                    </div>

                                    {/* Description */}
                                    <div style={{ marginBottom: '16px' }}>
                                        <strong style={{ fontSize: '8pt' }}>Description:</strong>
                                        <p style={{ fontSize: '8pt', margin: '4px 0' }}>
                                            {selectedMethod.description}
                                        </p>
                                        <div style={{ fontSize: '7pt', color: '#666666' }}>
                                            Available since version {selectedMethod.since}
                                        </div>
                                    </div>

                                    {/* Parameters */}
                                    <div style={{ marginBottom: '16px' }}>
                                        <strong style={{ fontSize: '8pt' }}>Parameters:</strong>
                                        <div style={{ marginTop: '8px' }}>
                                            {selectedMethod.parameters.map((param, index) => (
                                                <div key={index} style={{
                                                    marginBottom: '8px',
                                                    padding: '6px',
                                                    backgroundColor: '#f5f5f5',
                                                    border: '1px inset #c0c0c0'
                                                }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <span style={{ 
                                                            fontWeight: 'bold',
                                                            fontSize: '8pt'
                                                        }}>
                                                            {param.name}
                                                        </span>
                                                        {formatDataType(param.type)}
                                                        {param.optional && (
                                                            <span style={{ 
                                                                fontSize: '7pt', 
                                                                color: '#666666',
                                                                fontStyle: 'italic'
                                                            }}>
                                                                (optional)
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div style={{ fontSize: '7pt', color: '#666666', marginTop: '2px' }}>
                                                        {param.description}
                                                    </div>
                                                    {param.defaultValue && (
                                                        <div style={{ fontSize: '7pt', color: '#0066cc', marginTop: '2px' }}>
                                                            Default: {param.defaultValue}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Example */}
                                    <div style={{ marginBottom: '16px' }}>
                                        <strong style={{ fontSize: '8pt' }}>Example:</strong>
                                        <div style={{
                                            marginTop: '8px',
                                            padding: '8px',
                                            backgroundColor: '#f5f5f5',
                                            border: '1px inset #c0c0c0',
                                            fontFamily: 'Lucida Console, monospace',
                                            fontSize: '8pt'
                                        }}>
                                            {selectedMethod.example}
                                        </div>
                                        <button
                                            onClick={() => navigator.clipboard && navigator.clipboard.writeText(selectedMethod.example)}
                                            style={{
                                                marginTop: '4px',
                                                fontSize: '7pt',
                                                padding: '2px 8px',
                                                backgroundColor: '#c0c0c0',
                                                border: '1px outset #c0c0c0',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            Copy
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div style={{ 
                                    padding: '20px', 
                                    textAlign: 'center', 
                                    color: '#666666',
                                    fontSize: '8pt' 
                                }}>
                                    Select a method to view details
                                </div>
                            )}
                        </div>
                    </>
                )}

                {/* Search Tab */}
                {activeTab === 'search' && (
                    <div style={{ flex: 1, backgroundColor: '#ffffff', border: '2px inset #c0c0c0' }}>
                        <div style={{
                            padding: '4px 8px',
                            backgroundColor: '#c0c0c0',
                            borderBottom: '1px inset #c0c0c0',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}>
                            <span>API Search Results</span>
                            <button
                                onClick={() => setShowSearchDialog(true)}
                                style={smallButtonStyle}
                            >
                                New Search
                            </button>
                        </div>
                        
                        <div style={{ padding: '8px' }}>
                            {searchResults.length > 0 ? (
                                <div>
                                    {searchResults.map((result, index) => (
                                        <div
                                            key={index}
                                            style={{
                                                marginBottom: '8px',
                                                padding: '8px',
                                                backgroundColor: '#f5f5f5',
                                                border: '1px inset #c0c0c0',
                                                cursor: 'pointer'
                                            }}
                                            onClick={() => handleClassSelect(result.className)}
                                        >
                                            <div style={{ fontWeight: 'bold', fontSize: '8pt' }}>
                                                {result.method || result.className}
                                            </div>
                                            <div style={{ fontSize: '7pt', color: '#666666', marginTop: '2px' }}>
                                                {result.description}
                                            </div>
                                            <div style={{ fontSize: '7pt', color: '#0066cc', marginTop: '4px' }}>
                                                Class: {result.className}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div style={{ fontSize: '8pt', color: '#666666', textAlign: 'center', padding: '40px' }}>
                                    No search results. Use the search function to find API methods.
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Favorites Tab */}
                {activeTab === 'favorites' && (
                    <div style={{ flex: 1, backgroundColor: '#ffffff', border: '2px inset #c0c0c0' }}>
                        <div style={{
                            padding: '4px 8px',
                            backgroundColor: '#c0c0c0',
                            borderBottom: '1px inset #c0c0c0',
                            fontWeight: 'bold'
                        }}>
                            Favorite API Methods
                        </div>
                        
                        <div style={{ padding: '8px' }}>
                            {favorites.length > 0 ? (
                                <div>
                                    {favorites.map((favorite, index) => (
                                        <div
                                            key={index}
                                            style={{
                                                marginBottom: '8px',
                                                padding: '8px',
                                                backgroundColor: '#fffacd',
                                                border: '1px outset #c0c0c0'
                                            }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <span style={{ fontWeight: 'bold' }}>⭐</span>
                                                <span style={{ fontWeight: 'bold', fontSize: '8pt' }}>
                                                    {favorite.class}.{favorite.name}()
                                                </span>
                                                <button
                                                    onClick={() => toggleFavorite(favorite)}
                                                    style={{
                                                        marginLeft: 'auto',
                                                        fontSize: '7pt',
                                                        padding: '1px 4px',
                                                        backgroundColor: '#ffcccc',
                                                        border: '1px outset #c0c0c0',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div style={{ fontSize: '8pt', color: '#666666', textAlign: 'center', padding: '40px' }}>
                                    No favorite methods yet. Star methods to add them here.
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Examples Tab */}
                {activeTab === 'examples' && (
                    <div style={{ flex: 1, backgroundColor: '#ffffff', border: '2px inset #c0c0c0' }}>
                        <div style={{
                            padding: '4px 8px',
                            backgroundColor: '#c0c0c0',
                            borderBottom: '1px inset #c0c0c0',
                            fontWeight: 'bold'
                        }}>
                            Code Examples
                        </div>
                        
                        <div style={{ padding: '8px' }}>
                            <div style={{ marginBottom: '16px' }}>
                                <h4 style={{ fontSize: '8pt', margin: '8px 0' }}>Performance Monitoring</h4>
                                <div style={{
                                    padding: '8px',
                                    backgroundColor: '#f5f5f5',
                                    border: '1px inset #c0c0c0',
                                    fontFamily: 'Lucida Console, monospace',
                                    fontSize: '7pt'
                                }}>
                                    <div>// Monitor system performance</div>
                                    <div>const metrics = systemManager.getPerformanceMetrics(1000);</div>
                                    <div>console.log(`CPU: ${metrics.cpu.usage}%`);</div>
                                </div>
                            </div>
                            
                            <div style={{ marginBottom: '16px' }}>
                                <h4 style={{ fontSize: '8pt', margin: '8px 0' }}>Code Editing</h4>
                                <div style={{
                                    padding: '8px',
                                    backgroundColor: '#f5f5f5',
                                    border: '1px inset #c0c0c0',
                                    fontFamily: 'Lucida Console, monospace',
                                    fontSize: '7pt'
                                }}>
                                    <div>// Create and edit code files</div>
                                    <div>devManager.updateCodeBuffer("main.js", code, "javascript");</div>
                                    <div>devManager.saveCodeBuffer("main.js");</div>
                                </div>
                            </div>
                            
                            <div style={{ marginBottom: '16px' }}>
                                <h4 style={{ fontSize: '8pt', margin: '8px 0' }}>Plugin Management</h4>
                                <div style={{
                                    padding: '8px',
                                    backgroundColor: '#f5f5f5',
                                    border: '1px inset #c0c0c0',
                                    fontFamily: 'Lucida Console, monospace',
                                    fontSize: '7pt'
                                }}>
                                    <div>// Load and manage plugins</div>
                                    <div>const calculator = pluginManager.loadPlugin("calculator");</div>
                                    <div>pluginManager.unloadPlugin("calculator");</div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Search Dialog */}
            {showSearchDialog && (
                <div className="search-dialog" style={{
                    position: 'absolute',
                    top: '25%',
                    left: '25%',
                    width: '50%',
                    backgroundColor: '#c0c0c0',
                    border: '2px outset #c0c0c0',
                    zIndex: 1000,
                    padding: '16px'
                }}>
                    <div style={{ marginBottom: '16px', fontWeight: 'bold', fontSize: '9pt' }}>
                        API Search
                    </div>
                    
                    <div style={{ marginBottom: '12px' }}>
                        <input
                            type="text"
                            placeholder="Enter search terms..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{
                                width: '100%',
                                fontSize: '8pt',
                                padding: '4px',
                                border: '1px inset #c0c0c0'
                            }}
                            autoFocus
                        />
                    </div>
                    
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button onClick={() => setShowSearchDialog(false)} style={buttonStyle}>Cancel</button>
                        <button onClick={handleSearch} style={buttonStyle}>Search</button>
                    </div>
                </div>
            )}

            {/* Status Bar */}
            <div className="api-status" style={{
                height: '20px',
                backgroundColor: '#c0c0c0',
                borderTop: '2px inset #c0c0c0',
                display: 'flex',
                padding: '2px 4px',
                fontSize: '7pt',
                alignItems: 'center'
            }}>
                <span>
                    Classes: <strong>{sampleAPI.length}</strong> |
                    Methods: <strong>{sampleAPI.reduce((sum, api) => sum + api.methods.length, 0)}</strong>
                </span>
                <span style={{ marginLeft: '16px' }}>
                    Favorites: <strong>{favorites.length}</strong>
                </span>
            </div>
        </div>
    );
};

const buttonStyle = {
    fontSize: '8pt',
    padding: '2px 6px',
    backgroundColor: '#c0c0c0',
    border: '2px outset #c0c0c0',
    cursor: 'pointer'
};

const smallButtonStyle = {
    fontSize: '7pt',
    padding: '1px 4px',
    backgroundColor: '#c0c0c0',
    border: '1px outset #c0c0c0',
    cursor: 'pointer'
};

const tabButtonStyle = {
    fontSize: '8pt',
    padding: '4px 8px',
    border: '2px outset #c0c0c0',
    borderBottom: 'none',
    cursor: 'pointer',
    backgroundColor: '#a0a0a0'
};

export default APIExplorer;