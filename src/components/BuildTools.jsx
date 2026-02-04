import React, { useState, useEffect } from 'react';

const BuildTools = ({ 
    projects = [],
    activeProject = null,
    buildHistory = [],
    activeBuild = null,
    buildStatus = {},
    onStartBuild,
    onGetBuildStatus
}) => {
    const [activeTab, setActiveTab] = useState('build');
    const [selectedConfiguration, setSelectedConfiguration] = useState('debug');
    const [buildProgress, setBuildProgress] = useState(0);
    const [buildLogs, setBuildLogs] = useState([]);
    const [showNewProjectDialog, setShowNewProjectDialog] = useState(false);
    const [newProjectConfig, setNewProjectConfig] = useState({
        name: '',
        type: 'web-application',
        language: 'javascript',
        buildTool: 'vite'
    });

    const tabs = [
        { id: 'build', label: 'Build', icon: '🔨' },
        { id: 'config', label: 'Configuration', icon: '⚙' },
        { id: 'output', label: 'Output', icon: '📦' },
        { id: 'projects', label: 'Projects', icon: '📁' }
    ];

    const configurations = [
        { id: 'debug', name: 'Debug', description: 'Development build with debug symbols' },
        { id: 'release', name: 'Release', description: 'Optimized production build' },
        { id: 'production', name: 'Production', description: 'Full optimization and minification' }
    ];

    const buildTools = [
        { id: 'vite', name: 'Vite', description: 'Fast build tool for modern web development' },
        { id: 'webpack', name: 'Webpack', description: 'Module bundler for JavaScript applications' },
        { id: 'rollup', name: 'Rollup', description: 'Module bundler for JavaScript' },
        { id: 'esbuild', name: 'esbuild', description: 'Extremely fast JavaScript bundler' }
    ];

    // Sample build logs
    const sampleBuildLogs = [
        '[INFO] Starting build process...',
        '[INFO] Configuration: Debug',
        '[INFO] Target: Windows97 Ultimate',
        '[COMPILING] Processing TypeScript files...',
        '[INFO] Found 156 TypeScript files',
        '[INFO] Processing JavaScript files...',
        '[INFO] Found 89 JavaScript files',
        '[BUNDLING] Creating bundle...',
        '[INFO] Bundle size: 2.4 MB',
        '[OPTIMIZING] Optimizing assets...',
        '[WARNING] Unused CSS selectors detected: 12 warnings',
        '[SUCCESS] Build completed successfully',
        '[INFO] Build time: 2m 34s',
        '[INFO] Output: dist/windows97-ultimate.js'
    ];

    // Simulate build progress
    useEffect(() => {
        if (activeBuild && activeBuild.status === 'building') {
            const interval = setInterval(() => {
                setBuildProgress(prev => {
                    const newProgress = Math.min(prev + Math.random() * 5, 100);
                    if (newProgress >= 100) {
                        clearInterval(interval);
                    }
                    return newProgress;
                });
            }, 500);
            
            return () => clearInterval(interval);
        }
    }, [activeBuild]);

    useEffect(() => {
        if (activeBuild && activeBuild.status === 'building') {
            setBuildLogs(sampleBuildLogs.slice(0, Math.floor(buildProgress / 100 * sampleBuildLogs.length)));
        } else if (activeBuild && activeBuild.status === 'success') {
            setBuildLogs(sampleBuildLogs);
        }
    }, [activeBuild, buildProgress]);

    const handleStartBuild = () => {
        if (!activeProject) return;
        
        const build = onStartBuild ? 
            onStartBuild(activeProject.id, selectedConfiguration) :
            {
                id: `build-${Date.now()}`,
                status: 'building',
                progress: 0,
                logs: []
            };
        
        setBuildProgress(0);
        setBuildLogs([]);
    };

    const getBuildStatusIcon = (status) => {
        switch (status) {
            case 'success': return '✅';
            case 'warning': return '⚠️';
            case 'error': return '❌';
            case 'building': return '🔄';
            case 'queued': return '⏳';
            default: return '⏹';
        }
    };

    const getBuildStatusColor = (status) => {
        switch (status) {
            case 'success': return '#008000';
            case 'warning': return '#ff8000';
            case 'error': return '#ff0000';
            case 'building': return '#0066cc';
            default: return '#808080';
        }
    };

    const formatDuration = (duration) => {
        if (!duration) return 'N/A';
        return duration;
    };

    return (
        <div className="build-tools" style={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#c0c0c0',
            fontFamily: 'Tahoma, sans-serif',
            fontSize: '8pt'
        }}>
            {/* Build Toolbar */}
            <div className="build-toolbar" style={{
                padding: '4px 8px',
                backgroundColor: '#c0c0c0',
                borderBottom: '2px outset #c0c0c0',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
            }}>
                <strong style={{ fontSize: '9pt' }}>Build Manager '97</strong>
                
                <div style={{ marginLeft: '16px' }}>
                    <label style={{ fontSize: '8pt', marginRight: '4px' }}>Project:</label>
                    <select
                        value={activeProject?.id || ''}
                        onChange={() => {}}
                        style={{
                            fontSize: '8pt',
                            padding: '2px',
                            border: '1px inset #c0c0c0'
                        }}
                    >
                        <option value="">Select Project</option>
                        {projects.map(project => (
                            <option key={project.id} value={project.id}>
                                {project.name}
                            </option>
                        ))}
                    </select>
                </div>
                
                <div style={{ marginLeft: '8px' }}>
                    <label style={{ fontSize: '8pt', marginRight: '4px' }}>Configuration:</label>
                    <select
                        value={selectedConfiguration}
                        onChange={(e) => setSelectedConfiguration(e.target.value)}
                        style={{
                            fontSize: '8pt',
                            padding: '2px',
                            border: '1px inset #c0c0c0'
                        }}
                    >
                        {configurations.map(config => (
                            <option key={config.id} value={config.id}>
                                {config.name}
                            </option>
                        ))}
                    </select>
                </div>
                
                <button
                    onClick={handleStartBuild}
                    disabled={!activeProject || (activeBuild && activeBuild.status === 'building')}
                    style={{
                        ...buttonStyle,
                        backgroundColor: (!activeProject || (activeBuild && activeBuild.status === 'building')) ? '#a0a0a0' : '#c0c0c0'
                    }}
                    title="Start Build"
                >
                    ▶ Start Build
                </button>
                
                <button style={buttonStyle} title="Clean Build">
                    🧹 Clean
                </button>
                
                <div style={{ marginLeft: 'auto', display: 'flex', gap: '16px', fontSize: '7pt' }}>
                    <span>
                        Queue: <strong>{buildStatus.queueSize || 0}</strong>
                    </span>
                    <span style={{ color: getBuildStatusColor(buildStatus.buildStatus || 'idle') }}>
                        Status: <strong>{buildStatus.buildStatus || 'idle'}</strong>
                    </span>
                </div>
            </div>

            {/* Tab Interface */}
            <div className="build-tabs" style={{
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
            <div className="build-content" style={{
                flex: 1,
                display: 'flex',
                backgroundColor: '#c0c0c0'
            }}>
                {/* Build Tab */}
                {activeTab === 'build' && (
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        {/* Build Progress */}
                        {activeBuild && (
                            <div style={{
                                padding: '8px',
                                backgroundColor: '#c0c0c0',
                                borderBottom: '1px inset #c0c0c0'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                    <span style={{ fontSize: '8pt', fontWeight: 'bold' }}>
                                        {getBuildStatusIcon(activeBuild.status)} 
                                        Build {activeBuild.id}
                                    </span>
                                    <span style={{ fontSize: '7pt', color: '#666666' }}>
                                        {activeBuild.configuration} | {activeBuild.project}
                                    </span>
                                    <span style={{ marginLeft: 'auto', fontSize: '7pt' }}>
                                        {formatDuration(activeBuild.duration)} | {activeBuild.progress}%
                                    </span>
                                </div>
                                
                                <div style={{
                                    height: '16px',
                                    backgroundColor: '#ffffff',
                                    border: '1px inset #c0c0c0',
                                    position: 'relative'
                                }}>
                                    <div style={{
                                        height: '100%',
                                        width: `${buildProgress}%`,
                                        backgroundColor: getBuildStatusColor(activeBuild.status),
                                        transition: 'none'
                                    }} />
                                    <div style={{
                                        position: 'absolute',
                                        top: '50%',
                                        left: '50%',
                                        transform: 'translate(-50%, -50%)',
                                        fontSize: '7pt',
                                        fontWeight: 'bold'
                                    }}>
                                        {buildProgress}%
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        {/* Build Output */}
                        <div style={{
                            flex: 1,
                            backgroundColor: '#ffffff',
                            border: '2px inset #c0c0c0',
                            overflow: 'auto',
                            fontFamily: 'Lucida Console, monospace',
                            fontSize: '8pt'
                        }}>
                            <div style={{
                                padding: '4px 8px',
                                backgroundColor: '#c0c0c0',
                                borderBottom: '1px inset #c0c0c0',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '16px'
                            }}>
                                <span>Build Output</span>
                                <button
                                    onClick={() => setBuildLogs([])}
                                    style={smallButtonStyle}
                                    title="Clear Output"
                                >
                                    Clear
                                </button>
                            </div>
                            
                            <div style={{ padding: '8px' }}>
                                {buildLogs.length > 0 ? (
                                    buildLogs.map((log, index) => (
                                        <div
                                            key={index}
                                            style={{
                                                padding: '1px 0',
                                                fontFamily: 'Lucida Console, monospace'
                                            }}
                                        >
                                            {log}
                                        </div>
                                    ))
                                ) : (
                                    <div style={{ color: '#666666', fontStyle: 'italic' }}>
                                        {activeBuild ? 'Building...' : 'No build output'}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Configuration Tab */}
                {activeTab === 'config' && (
                    <div style={{ flex: 1, backgroundColor: '#ffffff', border: '2px inset #c0c0c0', padding: '8px' }}>
                        <div style={{ marginBottom: '16px' }}>
                            <strong>Build Configuration</strong>
                        </div>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: '8px', marginBottom: '12px' }}>
                            <label style={{ fontSize: '8pt', alignSelf: 'center' }}>Output Directory:</label>
                            <div style={{ fontSize: '8pt', padding: '2px' }}>dist/</div>
                            
                            <label style={{ fontSize: '8pt', alignSelf: 'center' }}>Source Maps:</label>
                            <input type="checkbox" defaultChecked style={{ marginLeft: '8px' }} />
                            
                            <label style={{ fontSize: '8pt', alignSelf: 'center' }}>Minification:</label>
                            <input type="checkbox" defaultChecked style={{ marginLeft: '8px' }} />
                            
                            <label style={{ fontSize: '8pt', alignSelf: 'center' }}>Tree Shaking:</label>
                            <input type="checkbox" defaultChecked style={{ marginLeft: '8px' }} />
                            
                            <label style={{ fontSize: '8pt', alignSelf: 'center' }}>Bundle Analyzer:</label>
                            <input type="checkbox" style={{ marginLeft: '8px' }} />
                            
                            <label style={{ fontSize: '8pt', alignSelf: 'center' }}>Source Maps:</label>
                            <select style={{ fontSize: '8pt', padding: '2px', border: '1px inset #c0c0c0' }}>
                                <option>Inline</option>
                                <option>Separate</option>
                                <option>None</option>
                            </select>
                        </div>
                        
                        <div style={{ marginTop: '16px' }}>
                            <strong>Build Tools</strong>
                        </div>
                        <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                            {buildTools.map(tool => (
                                <div
                                    key={tool.id}
                                    style={{
                                        padding: '8px',
                                        border: '1px inset #c0c0c0',
                                        backgroundColor: tool.id === 'vite' ? '#e6f3ff' : '#f5f5f5',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <div style={{ fontWeight: 'bold', fontSize: '8pt' }}>{tool.name}</div>
                                    <div style={{ fontSize: '7pt', color: '#666666' }}>{tool.description}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Output Tab */}
                {activeTab === 'output' && (
                    <div style={{ flex: 1, backgroundColor: '#ffffff', border: '2px inset #c0c0c0' }}>
                        <div style={{
                            padding: '4px 8px',
                            backgroundColor: '#c0c0c0',
                            borderBottom: '1px inset #c0c0c0',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '16px'
                        }}>
                            <span>Build Output Files</span>
                            <button style={smallButtonStyle}>Refresh</button>
                        </div>
                        
                        <div style={{ padding: '8px' }}>
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr 100px 80px',
                                gap: '4px',
                                padding: '4px 8px',
                                backgroundColor: '#c0c0c0',
                                fontWeight: 'bold',
                                fontSize: '8pt'
                            }}>
                                <div>File Name</div>
                                <div>Size</div>
                                <div>Date</div>
                            </div>
                            
                            <div style={{ marginTop: '4px' }}>
                                {[
                                    { name: 'windows97-ultimate.js', size: '2.4 MB', date: '2025-12-02 05:00' },
                                    { name: 'windows97-ultimate.css', size: '156 KB', date: '2025-12-02 05:00' },
                                    { name: 'index.html', size: '12 KB', date: '2025-12-02 05:00' },
                                    { name: 'assets/', size: '<DIR>', date: '2025-12-02 05:00' },
                                    { name: 'manifest.json', size: '2 KB', date: '2025-12-02 05:00' }
                                ].map((file, index) => (
                                    <div
                                        key={index}
                                        style={{
                                            display: 'grid',
                                            gridTemplateColumns: '1fr 100px 80px',
                                            gap: '4px',
                                            padding: '2px 8px',
                                            borderBottom: '1px solid #f0f0f0',
                                            fontSize: '8pt',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            {file.size === '<DIR>' ? '📁' : '📄'}
                                            <span>{file.name}</span>
                                        </div>
                                        <div style={{ fontFamily: 'Lucida Console, monospace' }}>{file.size}</div>
                                        <div style={{ fontFamily: 'Lucida Console, monospace' }}>{file.date}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Projects Tab */}
                {activeTab === 'projects' && (
                    <div style={{ flex: 1, backgroundColor: '#ffffff', border: '2px inset #c0c0c0' }}>
                        <div style={{
                            padding: '4px 8px',
                            backgroundColor: '#c0c0c0',
                            borderBottom: '1px inset #c0c0c0',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}>
                            <span>Project Management</span>
                            <button
                                onClick={() => setShowNewProjectDialog(true)}
                                style={smallButtonStyle}
                            >
                                New Project
                            </button>
                        </div>
                        
                        <div style={{ padding: '8px' }}>
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: '2fr 1fr 1fr 80px',
                                gap: '4px',
                                padding: '4px 8px',
                                backgroundColor: '#c0c0c0',
                                fontWeight: 'bold',
                                fontSize: '8pt'
                            }}>
                                <div>Project Name</div>
                                <div>Type</div>
                                <div>Language</div>
                                <div>Status</div>
                            </div>
                            
                            <div style={{ marginTop: '4px' }}>
                                {projects.map((project, index) => (
                                    <div
                                        key={project.id}
                                        style={{
                                            display: 'grid',
                                            gridTemplateColumns: '2fr 1fr 1fr 80px',
                                            gap: '4px',
                                            padding: '4px 8px',
                                            borderBottom: '1px solid #f0f0f0',
                                            fontSize: '8pt',
                                            backgroundColor: activeProject?.id === project.id ? '#e6f3ff' : 'transparent',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <div style={{ fontWeight: 'bold' }}>{project.name}</div>
                                        <div>{project.type}</div>
                                        <div>{project.language}</div>
                                        <div style={{ color: getBuildStatusColor(project.buildStatus) }}>
                                            {getBuildStatusIcon(project.buildStatus)} {project.buildStatus}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Status Bar */}
            <div className="build-status" style={{
                height: '20px',
                backgroundColor: '#c0c0c0',
                borderTop: '2px inset #c0c0c0',
                display: 'flex',
                padding: '2px 4px',
                fontSize: '7pt',
                alignItems: 'center'
            }}>
                <span>
                    Active Project: <strong>{activeProject?.name || 'None'}</strong> |
                    Configuration: <strong>{selectedConfiguration}</strong>
                </span>
                <span style={{ marginLeft: '16px' }}>
                    Last Build: {formatDuration(buildHistory[0]?.duration) || 'Never'}
                </span>
                <span style={{ marginLeft: 'auto' }}>
                    Queue Size: {buildStatus.queueSize || 0}
                </span>
            </div>

            {/* New Project Dialog */}
            {showNewProjectDialog && (
                <div className="new-project-dialog" style={{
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
                        Create New Project
                    </div>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '8px', marginBottom: '12px' }}>
                        <label style={{ fontSize: '8pt', alignSelf: 'center' }}>Project Name:</label>
                        <input
                            type="text"
                            value={newProjectConfig.name}
                            onChange={(e) => setNewProjectConfig({...newProjectConfig, name: e.target.value})}
                            style={{ fontSize: '8pt', padding: '2px', border: '1px inset #c0c0c0' }}
                        />
                        
                        <label style={{ fontSize: '8pt', alignSelf: 'center' }}>Project Type:</label>
                        <select
                            value={newProjectConfig.type}
                            onChange={(e) => setNewProjectConfig({...newProjectConfig, type: e.target.value})}
                            style={{ fontSize: '8pt', padding: '2px', border: '1px inset #c0c0c0' }}
                        >
                            <option value="web-application">Web Application</option>
                            <option value="desktop-application">Desktop Application</option>
                            <option value="library">Library</option>
                            <option value="plugin">Plugin</option>
                        </select>
                        
                        <label style={{ fontSize: '8pt', alignSelf: 'center' }}>Language:</label>
                        <select
                            value={newProjectConfig.language}
                            onChange={(e) => setNewProjectConfig({...newProjectConfig, language: e.target.value})}
                            style={{ fontSize: '8pt', padding: '2px', border: '1px inset #c0c0c0' }}
                        >
                            <option value="javascript">JavaScript</option>
                            <option value="typescript">TypeScript</option>
                            <option value="python">Python</option>
                        </select>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button onClick={() => setShowNewProjectDialog(false)} style={buttonStyle}>Cancel</button>
                        <button onClick={() => {}} style={buttonStyle}>Create</button>
                    </div>
                </div>
            )}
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

export default BuildTools;