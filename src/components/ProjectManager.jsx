import React, { useState } from 'react';

const ProjectManager = ({ 
    projects = [],
    activeProject = null,
    codeBuffers = [],
    onSelectProject,
    onCreateProject,
    onUpdateProject,
    onOpenFile,
    onSaveFile
}) => {
    const [activeTab, setActiveTab] = useState('explorer');
    const [expandedFolders, setExpandedFolders] = useState(new Set(['src', 'components']));
    const [selectedFile, setSelectedFile] = useState(null);
    const [showNewProjectDialog, setShowNewProjectDialog] = useState(false);
    const [showPropertiesDialog, setShowPropertiesDialog] = useState(false);
    const [newProjectData, setNewProjectData] = useState({
        name: '',
        type: 'web-application',
        language: 'javascript',
        description: '',
        path: ''
    });

    const tabs = [
        { id: 'explorer', label: 'Explorer', icon: '📁' },
        { id: 'search', label: 'Search', icon: '🔍' },
        { id: 'tasks', label: 'Tasks', icon: '📋' },
        { id: 'output', label: 'Output', icon: '📤' },
        { id: 'debug', label: 'Debug Console', icon: '🐛' }
    ];

    // Sample project file structure
    const projectFileTree = {
        'Windows97 Ultimate': {
            type: 'folder',
            children: {
                'src': {
                    type: 'folder',
                    children: {
                        'components': {
                            type: 'folder',
                            children: {
                                'SystemMonitor.jsx': { type: 'file', language: 'javascript', size: '12.4 KB' },
                                'TaskManager.jsx': { type: 'file', language: 'javascript', size: '15.2 KB' },
                                'NetworkManager.jsx': { type: 'file', language: 'javascript', size: '18.7 KB' },
                                'CodeEditor.jsx': { type: 'file', language: 'javascript', size: '11.8 KB' },
                                'DebuggerPanel.jsx': { type: 'file', language: 'javascript', size: '14.1 KB' }
                            }
                        },
                        'services': {
                            type: 'folder',
                            children: {
                                'systemManager.js': { type: 'file', language: 'javascript', size: '24.5 KB' },
                                'developmentManager.js': { type: 'file', language: 'javascript', size: '19.3 KB' }
                            }
                        },
                        'hooks': {
                            type: 'folder',
                            children: {
                                'useSystemAdministration.js': { type: 'file', language: 'javascript', size: '16.1 KB' },
                                'useDevelopment.js': { type: 'file', language: 'javascript', size: '14.7 KB' }
                            }
                        }
                    }
                },
                'public': {
                    type: 'folder',
                    children: {
                        'index.html': { type: 'file', language: 'html', size: '2.1 KB' },
                        'favicon.ico': { type: 'file', language: 'binary', size: '1.2 KB' }
                    }
                },
                'package.json': { type: 'file', language: 'json', size: '3.4 KB' },
                'vite.config.js': { type: 'file', language: 'javascript', size: '0.8 KB' },
                'README.md': { type: 'file', language: 'markdown', size: '5.2 KB' }
            }
        }
    };

    const searchResults = [
        { file: 'SystemMonitor.jsx', line: 42, content: 'const performanceData = useSystemAdministration()', type: 'variable' },
        { file: 'developmentManager.js', line: 156, content: 'getProjects() {', type: 'function' },
        { file: 'useDevelopment.js', line: 23, content: 'import DevelopmentManager from', type: 'import' }
    ];

    const tasks = [
        { id: 1, description: 'Complete Stage 7 documentation', priority: 'high', status: 'pending', file: 'README.md', line: 45 },
        { id: 2, description: 'Add error handling to CodeEditor', priority: 'medium', status: 'in-progress', file: 'CodeEditor.jsx', line: 89 },
        { id: 3, description: 'Optimize developmentManager performance', priority: 'low', status: 'pending', file: 'developmentManager.js', line: 234 }
    ];

    const outputMessages = [
        { type: 'info', timestamp: '14:30:25', message: 'Project "Windows97 Ultimate" loaded successfully' },
        { type: 'success', timestamp: '14:30:30', message: 'Build completed - 156 files processed' },
        { type: 'warning', timestamp: '14:30:32', message: 'Warning: Unused import in SystemMonitor.jsx:23' },
        { type: 'error', timestamp: '14:30:35', message: 'Error: Syntax error in CodeEditor.jsx:156' },
        { type: 'info', timestamp: '14:30:40', message: 'File saved: developmentManager.js' }
    ];

    const debugMessages = [
        { type: 'log', timestamp: '14:25:10', message: 'SystemMonitor component mounted' },
        { type: 'debug', timestamp: '14:25:15', message: 'Performance metrics updated: CPU 45%, Memory 67%' },
        { type: 'warn', timestamp: '14:25:20', message: 'High memory usage detected' },
        { type: 'error', timestamp: '14:25:25', message: 'Failed to connect to database at localhost:5432' },
        { type: 'log', timestamp: '14:25:30', message: 'Development tools initialized' }
    ];

    const handleFolderToggle = (folderPath) => {
        const newExpanded = new Set(expandedFolders);
        if (newExpanded.has(folderPath)) {
            newExpanded.delete(folderPath);
        } else {
            newExpanded.add(folderPath);
        }
        setExpandedFolders(newExpanded);
    };

    const handleFileSelect = (fileName) => {
        setSelectedFile(fileName);
        onOpenFile && onOpenFile(fileName);
    };

    const handleNewProject = () => {
        if (newProjectData.name.trim()) {
            const project = onCreateProject ? onCreateProject(newProjectData) : {
                id: `project-${Date.now()}`,
                ...newProjectData
            };
            setShowNewProjectDialog(false);
            setNewProjectData({
                name: '',
                type: 'web-application',
                language: 'javascript',
                description: '',
                path: ''
            });
        }
    };

    const getFileIcon = (fileName, type) => {
        if (type === 'folder') return '📁';
        const ext = fileName.split('.').pop()?.toLowerCase();
        switch (ext) {
            case 'js':
            case 'jsx':
            case 'ts':
            case 'tsx':
                return '📄';
            case 'json':
                return '📋';
            case 'html':
                return '🌐';
            case 'css':
                return '🎨';
            case 'md':
                return '📝';
            default:
                return '📄';
        }
    };

    const getTaskPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return '#ff0000';
            case 'medium': return '#ff8000';
            case 'low': return '#008000';
            default: return '#666666';
        }
    };

    const getTaskStatusIcon = (status) => {
        switch (status) {
            case 'completed': return '✅';
            case 'in-progress': return '🔄';
            case 'pending': return '⏳';
            default: return '❌';
        }
    };

    const getOutputIcon = (type) => {
        switch (type) {
            case 'success': return '✅';
            case 'warning': return '⚠️';
            case 'error': return '❌';
            default: return 'ℹ️';
        }
    };

    const renderFileTree = (tree, path = '') => {
        return Object.entries(tree).map(([name, item]) => {
            const itemPath = path ? `${path}/${name}` : name;
            const isExpanded = expandedFolders.has(itemPath);
            
            if (item.type === 'folder') {
                return (
                    <div key={itemPath}>
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                padding: '2px 4px',
                                cursor: 'pointer',
                                fontSize: '8pt',
                                backgroundColor: selectedFile === itemPath ? '#e6f3ff' : 'transparent'
                            }}
                            onClick={() => handleFolderToggle(itemPath)}
                        >
                            <span style={{ width: '12px', textAlign: 'center', marginRight: '4px' }}>
                                {isExpanded ? '−' : '+'}
                            </span>
                            <span style={{ marginRight: '4px' }}>📁</span>
                            <span>{name}</span>
                        </div>
                        {isExpanded && (
                            <div style={{ marginLeft: '16px' }}>
                                {renderFileTree(item.children, itemPath)}
                            </div>
                        )}
                    </div>
                );
            } else {
                return (
                    <div
                        key={itemPath}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '2px 4px',
                            cursor: 'pointer',
                            fontSize: '8pt',
                            fontFamily: 'Lucida Console, monospace',
                            backgroundColor: selectedFile === itemPath ? '#e6f3ff' : 'transparent'
                        }}
                        onClick={() => handleFileSelect(itemPath)}
                    >
                        <span style={{ marginRight: '8px', width: '16px' }}></span>
                        <span style={{ marginRight: '4px' }}>
                            {getFileIcon(name, item.type)}
                        </span>
                        <span>{name}</span>
                        <span style={{ marginLeft: 'auto', fontSize: '7pt', color: '#666666' }}>
                            {item.size}
                        </span>
                    </div>
                );
            }
        });
    };

    return (
        <div className="project-manager" style={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#c0c0c0',
            fontFamily: 'Tahoma, sans-serif',
            fontSize: '8pt'
        }}>
            {/* Header */}
            <div className="project-header" style={{
                padding: '4px 8px',
                backgroundColor: '#c0c0c0',
                borderBottom: '2px outset #c0c0c0',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
            }}>
                <strong style={{ fontSize: '9pt' }}>Solution Explorer</strong>
                
                <div style={{ marginLeft: 'auto', display: 'flex', gap: '4px' }}>
                    <button onClick={() => setShowNewProjectDialog(true)} style={buttonStyle} title="New Project">
                        📁 New
                    </button>
                    <button 
                        onClick={() => setShowPropertiesDialog(true)}
                        style={buttonStyle}
                        title="Project Properties"
                        disabled={!activeProject}
                    >
                        ⚙ Properties
                    </button>
                    <button style={buttonStyle} title="Refresh">
                        🔄 Refresh
                    </button>
                </div>
            </div>

            {/* Active Project Info */}
            {activeProject && (
                <div style={{
                    padding: '4px 8px',
                    backgroundColor: '#c0c0c0',
                    borderBottom: '1px inset #c0c0c0',
                    fontSize: '7pt'
                }}>
                    <div><strong>Active Project:</strong> {activeProject.name}</div>
                    <div>Type: {activeProject.type} | Language: {activeProject.language}</div>
                    <div>Files: {activeProject.files} | Lines: {activeProject.lines}</div>
                </div>
            )}

            {/* Tab Interface */}
            <div className="project-tabs" style={{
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
            <div className="project-content" style={{
                flex: 1,
                backgroundColor: '#c0c0c0',
                display: 'flex'
            }}>
                {/* Explorer Tab */}
                {activeTab === 'explorer' && (
                    <div style={{
                        flex: 1,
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
                            {activeProject?.name || 'No project loaded'}
                        </div>
                        
                        <div style={{ padding: '4px' }}>
                            {activeProject ? renderFileTree(projectFileTree) : (
                                <div style={{ 
                                    fontSize: '8pt', 
                                    color: '#666666', 
                                    textAlign: 'center', 
                                    padding: '20px' 
                                }}>
                                    No project selected. Create or open a project to start.
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Search Tab */}
                {activeTab === 'search' && (
                    <div style={{ flex: 1, backgroundColor: '#ffffff', border: '2px inset #c0c0c0' }}>
                        <div style={{
                            padding: '4px 8px',
                            backgroundColor: '#c0c0c0',
                            borderBottom: '1px inset #c0c0c0',
                            display: 'flex',
                            gap: '4px',
                            alignItems: 'center'
                        }}>
                            <input
                                type="text"
                                placeholder="Search in files..."
                                style={{
                                    flex: 1,
                                    fontSize: '8pt',
                                    padding: '2px',
                                    border: '1px inset #c0c0c0'
                                }}
                            />
                            <button style={smallButtonStyle}>Search</button>
                        </div>
                        
                        <div style={{ padding: '8px' }}>
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: '2fr 1fr 1fr',
                                gap: '4px',
                                padding: '4px 8px',
                                backgroundColor: '#c0c0c0',
                                fontWeight: 'bold',
                                fontSize: '8pt'
                            }}>
                                <div>File</div>
                                <div>Line</div>
                                <div>Type</div>
                            </div>
                            
                            <div style={{ marginTop: '4px' }}>
                                {searchResults.map((result, index) => (
                                    <div
                                        key={index}
                                        style={{
                                            display: 'grid',
                                            gridTemplateColumns: '2fr 1fr 1fr',
                                            gap: '4px',
                                            padding: '4px 8px',
                                            borderBottom: '1px solid #f0f0f0',
                                            cursor: 'pointer',
                                            fontSize: '8pt'
                                        }}
                                        onClick={() => handleFileSelect(result.file)}
                                    >
                                        <div style={{ fontFamily: 'Lucida Console, monospace' }}>
                                            {result.file}
                                        </div>
                                        <div>{result.line}</div>
                                        <div style={{ fontSize: '7pt', color: '#666666' }}>
                                            {result.type}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Tasks Tab */}
                {activeTab === 'tasks' && (
                    <div style={{ flex: 1, backgroundColor: '#ffffff', border: '2px inset #c0c0c0' }}>
                        <div style={{
                            padding: '4px 8px',
                            backgroundColor: '#c0c0c0',
                            borderBottom: '1px inset #c0c0c0',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}>
                            <span>Task List</span>
                            <button style={smallButtonStyle}>Add Task</button>
                        </div>
                        
                        <div style={{ padding: '8px' }}>
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: '20px 1fr 60px 80px',
                                gap: '4px',
                                padding: '4px 8px',
                                backgroundColor: '#c0c0c0',
                                fontWeight: 'bold',
                                fontSize: '8pt'
                            }}>
                                <div>✓</div>
                                <div>Description</div>
                                <div>Priority</div>
                                <div>File</div>
                            </div>
                            
                            <div style={{ marginTop: '4px' }}>
                                {tasks.map((task, index) => (
                                    <div
                                        key={task.id}
                                        style={{
                                            display: 'grid',
                                            gridTemplateColumns: '20px 1fr 60px 80px',
                                            gap: '4px',
                                            padding: '4px 8px',
                                            borderBottom: '1px solid #f0f0f0',
                                            fontSize: '8pt'
                                        }}
                                    >
                                        <div>
                                            {getTaskStatusIcon(task.status)}
                                        </div>
                                        <div>
                                            <div>{task.description}</div>
                                            <div style={{ fontSize: '7pt', color: '#666666' }}>
                                                Line {task.line}
                                            </div>
                                        </div>
                                        <div style={{ color: getTaskPriorityColor(task.priority), fontWeight: 'bold' }}>
                                            {task.priority.toUpperCase()}
                                        </div>
                                        <div style={{ fontSize: '7pt', fontFamily: 'Lucida Console, monospace' }}>
                                            {task.file}
                                        </div>
                                    </div>
                                ))}
                            </div>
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
                            gap: '8px'
                        }}>
                            <span>Build Output</span>
                            <button style={smallButtonStyle}>Clear</button>
                        </div>
                        
                        <div style={{
                            flex: 1,
                            overflow: 'auto',
                            fontFamily: 'Lucida Console, monospace',
                            fontSize: '8pt',
                            padding: '8px'
                        }}>
                            {outputMessages.map((msg, index) => (
                                <div key={index} style={{ marginBottom: '2px' }}>
                                    <span style={{ color: '#666666', fontSize: '7pt' }}>
                                        [{msg.timestamp}]
                                    </span>
                                    <span style={{ marginLeft: '8px' }}>
                                        {getOutputIcon(msg.type)}
                                    </span>
                                    <span style={{ marginLeft: '4px' }}>
                                        {msg.message}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Debug Tab */}
                {activeTab === 'debug' && (
                    <div style={{ flex: 1, backgroundColor: '#ffffff', border: '2px inset #c0c0c0' }}>
                        <div style={{
                            padding: '4px 8px',
                            backgroundColor: '#c0c0c0',
                            borderBottom: '1px inset #c0c0c0',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}>
                            <span>Debug Console</span>
                            <button style={smallButtonStyle}>Clear</button>
                            <button style={smallButtonStyle}>Pause</button>
                        </div>
                        
                        <div style={{
                            flex: 1,
                            overflow: 'auto',
                            fontFamily: 'Lucida Console, monospace',
                            fontSize: '8pt',
                            padding: '8px'
                        }}>
                            {debugMessages.map((msg, index) => (
                                <div key={index} style={{ marginBottom: '2px' }}>
                                    <span style={{ color: '#666666', fontSize: '7pt' }}>
                                        [{msg.timestamp}]
                                    </span>
                                    <span style={{ marginLeft: '8px', color: getOutputIcon(msg.type) === 'ℹ️' ? '#0066cc' : '#000000' }}>
                                        {msg.type.toUpperCase()}
                                    </span>
                                    <span style={{ marginLeft: '4px' }}>
                                        {msg.message}
                                    </span>
                                </div>
                            ))}
                        </div>
                        
                        <div style={{
                            padding: '4px 8px',
                            backgroundColor: '#c0c0c0',
                            borderTop: '1px inset #c0c0c0'
                        }}>
                            <input
                                type="text"
                                placeholder="Type a command..."
                                style={{
                                    width: '100%',
                                    fontSize: '8pt',
                                    padding: '2px',
                                    border: '1px inset #c0c0c0',
                                    fontFamily: 'Lucida Console, monospace'
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        // Handle command execution
                                        e.target.value = '';
                                    }
                                }}
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* Status Bar */}
            <div className="project-status" style={{
                height: '20px',
                backgroundColor: '#c0c0c0',
                borderTop: '2px inset #c0c0c0',
                display: 'flex',
                padding: '2px 4px',
                fontSize: '7pt',
                alignItems: 'center'
            }}>
                <span>
                    Projects: <strong>{projects.length}</strong> |
                    Files: <strong>{activeProject?.files || 0}</strong>
                </span>
                <span style={{ marginLeft: '16px' }}>
                    Open Files: <strong>{codeBuffers.length}</strong>
                </span>
                <span style={{ marginLeft: 'auto' }}>
                    {selectedFile ? `Selected: ${selectedFile}` : 'No file selected'}
                </span>
            </div>

            {/* New Project Dialog */}
            {showNewProjectDialog && (
                <div className="new-project-dialog" style={{
                    position: 'absolute',
                    top: '20%',
                    left: '20%',
                    width: '60%',
                    backgroundColor: '#c0c0c0',
                    border: '2px outset #c0c0c0',
                    zIndex: 1000,
                    padding: '16px'
                }}>
                    <div style={{ marginBottom: '16px', fontWeight: 'bold', fontSize: '9pt' }}>
                        Create New Project
                    </div>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '8px', marginBottom: '16px' }}>
                        <label style={{ fontSize: '8pt', alignSelf: 'center' }}>Project Name:</label>
                        <input
                            type="text"
                            value={newProjectData.name}
                            onChange={(e) => setNewProjectData({...newProjectData, name: e.target.value})}
                            style={{ fontSize: '8pt', padding: '2px', border: '1px inset #c0c0c0' }}
                        />
                        
                        <label style={{ fontSize: '8pt', alignSelf: 'center' }}>Project Type:</label>
                        <select
                            value={newProjectData.type}
                            onChange={(e) => setNewProjectData({...newProjectData, type: e.target.value})}
                            style={{ fontSize: '8pt', padding: '2px', border: '1px inset #c0c0c0' }}
                        >
                            <option value="web-application">Web Application</option>
                            <option value="desktop-application">Desktop Application</option>
                            <option value="library">Library</option>
                            <option value="plugin">Plugin</option>
                        </select>
                        
                        <label style={{ fontSize: '8pt', alignSelf: 'center' }}>Language:</label>
                        <select
                            value={newProjectData.language}
                            onChange={(e) => setNewProjectData({...newProjectData, language: e.target.value})}
                            style={{ fontSize: '8pt', padding: '2px', border: '1px inset #c0c0c0' }}
                        >
                            <option value="javascript">JavaScript</option>
                            <option value="typescript">TypeScript</option>
                            <option value="python">Python</option>
                        </select>
                        
                        <label style={{ fontSize: '8pt', alignSelf: 'center' }}>Description:</label>
                        <textarea
                            value={newProjectData.description}
                            onChange={(e) => setNewProjectData({...newProjectData, description: e.target.value})}
                            style={{
                                fontSize: '8pt',
                                padding: '2px',
                                border: '1px inset #c0c0c0',
                                height: '60px',
                                resize: 'vertical'
                            }}
                        />
                    </div>
                    
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button onClick={() => setShowNewProjectDialog(false)} style={buttonStyle}>Cancel</button>
                        <button onClick={handleNewProject} style={buttonStyle} disabled={!newProjectData.name.trim()}>
                            Create
                        </button>
                    </div>
                </div>
            )}

            {/* Properties Dialog */}
            {showPropertiesDialog && activeProject && (
                <div className="properties-dialog" style={{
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
                        Project Properties - {activeProject.name}
                    </div>
                    
                    <div style={{ fontSize: '8pt', lineHeight: '1.5' }}>
                        <div><strong>Project Type:</strong> {activeProject.type}</div>
                        <div><strong>Language:</strong> {activeProject.language}</div>
                        <div><strong>Framework:</strong> {activeProject.framework}</div>
                        <div><strong>Version:</strong> {activeProject.version}</div>
                        <div><strong>Files:</strong> {activeProject.files}</div>
                        <div><strong>Lines of Code:</strong> {activeProject.lines}</div>
                        <div><strong>Last Modified:</strong> {new Date(activeProject.lastModified).toLocaleString()}</div>
                        <div><strong>Build Status:</strong> {activeProject.buildStatus}</div>
                    </div>
                    
                    <div style={{ marginTop: '16px' }}>
                        <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>Dependencies:</div>
                        <div style={{ fontSize: '7pt', fontFamily: 'Lucida Console, monospace' }}>
                            {activeProject.dependencies?.join(', ') || 'None'}
                        </div>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '16px' }}>
                        <button onClick={() => setShowPropertiesDialog(false)} style={buttonStyle}>Close</button>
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

export default ProjectManager;