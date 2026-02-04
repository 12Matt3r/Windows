import React, { useState } from 'react';

const ConfigurationManager = ({ 
    configurations = [],
    activeConfig = null,
    onUpdateConfiguration,
    onSaveConfiguration,
    onSelectConfiguration
}) => {
    const [activeTab, setActiveTab] = useState('general');
    const [tempConfig, setTempConfig] = useState(activeConfig || {});
    const [hasChanges, setHasChanges] = useState(false);
    const [showSaveDialog, setShowSaveDialog] = useState(false);
    const [newConfigName, setNewConfigName] = useState('');

    const tabs = [
        { id: 'general', label: 'General', icon: '⚙' },
        { id: 'editor', label: 'Editor', icon: '📝' },
        { id: 'debugger', label: 'Debugger', icon: '🐛' },
        { id: 'version-control', label: 'Version Control', icon: '🔄' },
        { id: 'themes', label: 'Themes', icon: '🎨' },
        { id: 'shortcuts', label: 'Shortcuts', icon: '⌨' }
    ];

    // Update temp config when active config changes
    React.useEffect(() => {
        if (activeConfig) {
            setTempConfig({...activeConfig});
            setHasChanges(false);
        }
    }, [activeConfig]);

    const handleConfigChange = (key, value) => {
        setTempConfig(prev => ({...prev, [key]: value}));
        setHasChanges(true);
    };

    const handleNestedConfigChange = (section, key, value) => {
        setTempConfig(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [key]: value
            }
        }));
        setHasChanges(true);
    };

    const handleSave = () => {
        if (activeConfig && hasChanges) {
            onUpdateConfiguration && onUpdateConfiguration(activeConfig.name, tempConfig);
            setHasChanges(false);
        }
    };

    const handleSaveAsNew = () => {
        if (newConfigName.trim()) {
            onSaveConfiguration && onSaveConfiguration(newConfigName.trim(), tempConfig);
            setShowSaveDialog(false);
            setNewConfigName('');
        }
    };

    const handleReset = () => {
        if (activeConfig) {
            setTempConfig({...activeConfig});
            setHasChanges(false);
        }
    };

    const keyboardShortcuts = [
        { action: 'Save File', shortcut: 'Ctrl+S', category: 'File' },
        { action: 'Find', shortcut: 'Ctrl+F', category: 'Edit' },
        { action: 'Replace', shortcut: 'Ctrl+H', category: 'Edit' },
        { action: 'Go to Line', shortcut: 'Ctrl+G', category: 'Edit' },
        { action: 'Run Build', shortcut: 'F5', category: 'Build' },
        { action: 'Step Into', shortcut: 'F11', category: 'Debug' },
        { action: 'Step Over', shortcut: 'F10', category: 'Debug' },
        { action: 'Toggle Breakpoint', shortcut: 'F9', category: 'Debug' },
        { action: 'Check In', shortcut: 'Ctrl+Shift+I', category: 'Version Control' },
        { action: 'Check Out', shortcut: 'Ctrl+Shift+O', category: 'Version Control' },
        { action: 'API Search', shortcut: 'Ctrl+Shift+A', category: 'Search' },
        { action: 'Command Palette', shortcut: 'Ctrl+Shift+P', category: 'General' }
    ];

    return (
        <div className="config-manager" style={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#c0c0c0',
            fontFamily: 'Tahoma, sans-serif',
            fontSize: '8pt'
        }}>
            {/* Header */}
            <div className="config-header" style={{
                padding: '4px 8px',
                backgroundColor: '#c0c0c0',
                borderBottom: '2px outset #c0c0c0',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
            }}>
                <strong style={{ fontSize: '9pt' }}>Visual Studio 97 - Options</strong>
                
                <div style={{ marginLeft: '16px' }}>
                    <label style={{ fontSize: '8pt', marginRight: '4px' }}>Profile:</label>
                    <select
                        value={activeConfig?.name || ''}
                        onChange={(e) => {
                            const config = configurations.find(c => c.name === e.target.value);
                            onSelectConfiguration && onSelectConfiguration(config?.name);
                        }}
                        style={{
                            fontSize: '8pt',
                            padding: '2px',
                            border: '1px inset #c0c0c0'
                        }}
                    >
                        <option value="">Select Configuration</option>
                        {configurations.map(config => (
                            <option key={config.name} value={config.name}>
                                {config.name}
                            </option>
                        ))}
                    </select>
                </div>
                
                <div style={{ marginLeft: 'auto', display: 'flex', gap: '4px' }}>
                    <button
                        onClick={handleSave}
                        disabled={!hasChanges || !activeConfig}
                        style={{
                            ...buttonStyle,
                            backgroundColor: (!hasChanges || !activeConfig) ? '#a0a0a0' : '#c0c0c0'
                        }}
                        title="Save Changes"
                    >
                        💾 Save
                    </button>
                    <button
                        onClick={() => setShowSaveDialog(true)}
                        style={buttonStyle}
                        title="Save As New Configuration"
                    >
                        📄 Save As
                    </button>
                    <button
                        onClick={handleReset}
                        disabled={!activeConfig || !hasChanges}
                        style={{
                            ...buttonStyle,
                            backgroundColor: (!activeConfig || !hasChanges) ? '#a0a0a0' : '#c0c0c0'
                        }}
                        title="Reset Changes"
                    >
                        🔄 Reset
                    </button>
                </div>
            </div>

            {/* Tab Interface */}
            <div className="config-tabs" style={{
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
            <div className="config-content" style={{
                flex: 1,
                backgroundColor: '#c0c0c0',
                display: 'flex'
            }}>
                {/* Configuration Options */}
                <div style={{
                    flex: 1,
                    backgroundColor: '#ffffff',
                    border: '2px inset #c0c0c0',
                    overflow: 'auto',
                    padding: '16px'
                }}>
                    {/* General Tab */}
                    {activeTab === 'general' && (
                        <div className="general-config">
                            <h3 style={{ fontSize: '9pt', marginBottom: '12px' }}>General Options</h3>
                            
                            <div style={{ marginBottom: '16px' }}>
                                <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>Workspace</div>
                                
                                <div style={{ marginBottom: '8px' }}>
                                    <label style={{ display: 'block', marginBottom: '4px' }}>
                                        <input
                                            type="checkbox"
                                            checked={tempConfig.autoSave || false}
                                            onChange={(e) => handleConfigChange('autoSave', e.target.checked)}
                                            style={{ marginRight: '8px' }}
                                        />
                                        Enable Auto Save
                                    </label>
                                </div>
                                
                                <div style={{ marginBottom: '8px' }}>
                                    <label style={{ display: 'block', marginBottom: '4px' }}>
                                        <input
                                            type="checkbox"
                                            checked={tempConfig.showWelcomePage || false}
                                            onChange={(e) => handleConfigChange('showWelcomePage', e.target.checked)}
                                            style={{ marginRight: '8px' }}
                                        />
                                        Show Welcome Page on Startup
                                    </label>
                                </div>
                                
                                <div style={{ marginBottom: '8px' }}>
                                    <label style={{ display: 'block', marginBottom: '4px' }}>
                                        <input
                                            type="checkbox"
                                            checked={tempConfig.enableTelemetry || false}
                                            onChange={(e) => handleConfigChange('enableTelemetry', e.target.checked)}
                                            style={{ marginRight: '8px' }}
                                        />
                                        Enable Telemetry and Error Reporting
                                    </label>
                                </div>
                            </div>
                            
                            <div style={{ marginBottom: '16px' }}>
                                <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>Interface</div>
                                
                                <div style={{ marginBottom: '8px' }}>
                                    <label style={{ display: 'block', marginBottom: '4px' }}>
                                        Window Title Pattern:
                                    </label>
                                    <input
                                        type="text"
                                        value={tempConfig.windowTitle || '${projectName} - ${fileName} - Visual Studio 97'}
                                        onChange={(e) => handleConfigChange('windowTitle', e.target.value)}
                                        style={{
                                            width: '300px',
                                            fontSize: '8pt',
                                            padding: '2px',
                                            border: '1px inset #c0c0c0'
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Editor Tab */}
                    {activeTab === 'editor' && (
                        <div className="editor-config">
                            <h3 style={{ fontSize: '9pt', marginBottom: '12px' }}>Code Editor Options</h3>
                            
                            <div style={{ marginBottom: '16px' }}>
                                <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>Appearance</div>
                                
                                <div style={{ marginBottom: '8px' }}>
                                    <label style={{ display: 'block', marginBottom: '4px' }}>
                                        Font Family:
                                    </label>
                                    <select
                                        value={tempConfig.fontFamily || 'Lucida Console'}
                                        onChange={(e) => handleConfigChange('fontFamily', e.target.value)}
                                        style={{
                                            fontSize: '8pt',
                                            padding: '2px',
                                            border: '1px inset #c0c0c0',
                                            marginRight: '8px'
                                        }}
                                    >
                                        <option value="Lucida Console">Lucida Console</option>
                                        <option value="Courier New">Courier New</option>
                                        <option value="Consolas">Consolas</option>
                                        <option value="Monaco">Monaco</option>
                                    </select>
                                </div>
                                
                                <div style={{ marginBottom: '8px' }}>
                                    <label style={{ display: 'block', marginBottom: '4px' }}>
                                        Font Size:
                                    </label>
                                    <input
                                        type="number"
                                        min="6"
                                        max="24"
                                        value={tempConfig.fontSize || 9}
                                        onChange={(e) => handleConfigChange('fontSize', parseInt(e.target.value))}
                                        style={{
                                            width: '60px',
                                            fontSize: '8pt',
                                            padding: '2px',
                                            border: '1px inset #c0c0c0'
                                        }}
                                    />
                                    <span style={{ marginLeft: '4px' }}>pt</span>
                                </div>
                                
                                <div style={{ marginBottom: '8px' }}>
                                    <label style={{ display: 'block', marginBottom: '4px' }}>
                                        <input
                                            type="checkbox"
                                            checked={tempConfig.lineNumbers || false}
                                            onChange={(e) => handleConfigChange('lineNumbers', e.target.checked)}
                                            style={{ marginRight: '8px' }}
                                        />
                                        Show Line Numbers
                                    </label>
                                </div>
                                
                                <div style={{ marginBottom: '8px' }}>
                                    <label style={{ display: 'block', marginBottom: '4px' }}>
                                        <input
                                            type="checkbox"
                                            checked={tempConfig.wordWrap || false}
                                            onChange={(e) => handleConfigChange('wordWrap', e.target.checked)}
                                            style={{ marginRight: '8px' }}
                                        />
                                        Enable Word Wrap
                                    </label>
                                </div>
                            </div>
                            
                            <div style={{ marginBottom: '16px' }}>
                                <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>Code Editing</div>
                                
                                <div style={{ marginBottom: '8px' }}>
                                    <label style={{ display: 'block', marginBottom: '4px' }}>
                                        <input
                                            type="checkbox"
                                            checked={tempConfig.autoComplete || false}
                                            onChange={(e) => handleConfigChange('autoComplete', e.target.checked)}
                                            style={{ marginRight: '8px' }}
                                        />
                                        Enable Auto Completion
                                    </label>
                                </div>
                                
                                <div style={{ marginBottom: '8px' }}>
                                    <label style={{ display: 'block', marginBottom: '4px' }}>
                                        <input
                                            type="checkbox"
                                            checked={tempConfig.syntaxHighlighting || false}
                                            onChange={(e) => handleConfigChange('syntaxHighlighting', e.target.checked)}
                                            style={{ marginRight: '8px' }}
                                        />
                                        Enable Syntax Highlighting
                                    </label>
                                </div>
                                
                                <div style={{ marginBottom: '8px' }}>
                                    <label style={{ display: 'block', marginBottom: '4px' }}>
                                        Tab Size:
                                    </label>
                                    <input
                                        type="number"
                                        min="2"
                                        max="8"
                                        value={tempConfig.tabSize || 4}
                                        onChange={(e) => handleConfigChange('tabSize', parseInt(e.target.value))}
                                        style={{
                                            width: '60px',
                                            fontSize: '8pt',
                                            padding: '2px',
                                            border: '1px inset #c0c0c0'
                                        }}
                                    />
                                    <span style={{ marginLeft: '4px' }}>spaces</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Debugger Tab */}
                    {activeTab === 'debugger' && (
                        <div className="debugger-config">
                            <h3 style={{ fontSize: '9pt', marginBottom: '12px' }}>Debugger Options</h3>
                            
                            <div style={{ marginBottom: '16px' }}>
                                <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>Debugging Behavior</div>
                                
                                <div style={{ marginBottom: '8px' }}>
                                    <label style={{ display: 'block', marginBottom: '4px' }}>
                                        <input
                                            type="checkbox"
                                            checked={tempConfig.debugger?.breakOnExceptions ?? true}
                                            onChange={(e) => handleNestedConfigChange('debugger', 'breakOnExceptions', e.target.checked)}
                                            style={{ marginRight: '8px' }}
                                        />
                                        Break on Exceptions
                                    </label>
                                </div>
                                
                                <div style={{ marginBottom: '8px' }}>
                                    <label style={{ display: 'block', marginBottom: '4px' }}>
                                        <input
                                            type="checkbox"
                                            checked={tempConfig.debugger?.showVariables ?? true}
                                            onChange={(e) => handleNestedConfigChange('debugger', 'showVariables', e.target.checked)}
                                            style={{ marginRight: '8px' }}
                                        />
                                        Show Variables Panel
                                    </label>
                                </div>
                                
                                <div style={{ marginBottom: '8px' }}>
                                    <label style={{ display: 'block', marginBottom: '4px' }}>
                                        <input
                                            type="checkbox"
                                            checked={tempConfig.debugger?.showCallStack ?? true}
                                            onChange={(e) => handleNestedConfigChange('debugger', 'showCallStack', e.target.checked)}
                                            style={{ marginRight: '8px' }}
                                        />
                                        Show Call Stack
                                    </label>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Version Control Tab */}
                    {activeTab === 'version-control' && (
                        <div className="vcs-config">
                            <h3 style={{ fontSize: '9pt', marginBottom: '12px' }}>Version Control Options</h3>
                            
                            <div style={{ marginBottom: '16px' }}>
                                <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>Source Control</div>
                                
                                <div style={{ marginBottom: '8px' }}>
                                    <label style={{ display: 'block', marginBottom: '4px' }}>
                                        <input
                                            type="checkbox"
                                            checked={tempConfig.versionControl?.autoCheckout ?? false}
                                            onChange={(e) => handleNestedConfigChange('versionControl', 'autoCheckout', e.target.checked)}
                                            style={{ marginRight: '8px' }}
                                        />
                                        Auto Check Out Files
                                    </label>
                                </div>
                                
                                <div style={{ marginBottom: '8px' }}>
                                    <label style={{ display: 'block', marginBottom: '4px' }}>
                                        <input
                                            type="checkbox"
                                            checked={tempConfig.versionControl?.showStatus ?? true}
                                            onChange={(e) => handleNestedConfigChange('versionControl', 'showStatus', e.target.checked)}
                                            style={{ marginRight: '8px' }}
                                        />
                                        Show File Status in Explorer
                                    </label>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Themes Tab */}
                    {activeTab === 'themes' && (
                        <div className="themes-config">
                            <h3 style={{ fontSize: '9pt', marginBottom: '12px' }}>Themes and Appearance</h3>
                            
                            <div style={{ marginBottom: '16px' }}>
                                <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>Color Scheme</div>
                                
                                <div style={{ display: 'flex', gap: '16px', marginTop: '8px' }}>
                                    <div style={{
                                        width: '80px',
                                        height: '60px',
                                        backgroundColor: '#c0c0c0',
                                        border: '2px inset #c0c0c0',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '7pt',
                                        fontWeight: 'bold'
                                    }}>
                                        Classic
                                    </div>
                                    <div style={{
                                        width: '80px',
                                        height: '60px',
                                        backgroundColor: '#2d2d2d',
                                        border: '2px outset #2d2d2d',
                                        color: '#ffffff',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '7pt',
                                        fontWeight: 'bold'
                                    }}>
                                        Dark
                                    </div>
                                    <div style={{
                                        width: '80px',
                                        height: '60px',
                                        backgroundColor: '#f8f8f8',
                                        border: '2px inset #c0c0c0',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '7pt',
                                        fontWeight: 'bold'
                                    }}>
                                        Light
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Shortcuts Tab */}
                    {activeTab === 'shortcuts' && (
                        <div className="shortcuts-config">
                            <h3 style={{ fontSize: '9pt', marginBottom: '12px' }}>Keyboard Shortcuts</h3>
                            
                            <div style={{ marginBottom: '16px' }}>
                                <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>Available Shortcuts</div>
                                
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: '2fr 1fr 1fr',
                                    gap: '4px',
                                    padding: '4px 8px',
                                    backgroundColor: '#c0c0c0',
                                    fontWeight: 'bold',
                                    fontSize: '8pt',
                                    border: '1px inset #c0c0c0'
                                }}>
                                    <div>Action</div>
                                    <div>Shortcut</div>
                                    <div>Category</div>
                                </div>
                                
                                <div style={{ maxHeight: '300px', overflow: 'auto' }}>
                                    {keyboardShortcuts.map((shortcut, index) => (
                                        <div
                                            key={index}
                                            style={{
                                                display: 'grid',
                                                gridTemplateColumns: '2fr 1fr 1fr',
                                                gap: '4px',
                                                padding: '4px 8px',
                                                borderBottom: '1px solid #f0f0f0',
                                                fontSize: '8pt'
                                            }}
                                        >
                                            <div>{shortcut.action}</div>
                                            <div style={{ fontFamily: 'Lucida Console, monospace' }}>
                                                {shortcut.shortcut}
                                            </div>
                                            <div>{shortcut.category}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Preview Panel */}
                {activeTab !== 'shortcuts' && (
                    <div style={{
                        width: '300px',
                        marginLeft: '8px',
                        backgroundColor: '#ffffff',
                        border: '2px inset #c0c0c0',
                        overflow: 'auto'
                    }}>
                        <div style={{
                            padding: '4px 8px',
                            backgroundColor: '#c0c0c0',
                            borderBottom: '1px inset #c0c0c0',
                            fontWeight: 'bold',
                            fontSize: '8pt'
                        }}>
                            Preview
                        </div>
                        
                        <div style={{ padding: '8px' }}>
                            {activeTab === 'editor' && (
                                <div>
                                    <div style={{ fontSize: '8pt', marginBottom: '8px' }}>
                                        <strong>Code Editor Preview:</strong>
                                    </div>
                                    <div style={{
                                        fontFamily: tempConfig.fontFamily || 'Lucida Console',
                                        fontSize: `${tempConfig.fontSize || 9}pt`,
                                        lineHeight: '1.2',
                                        backgroundColor: '#ffffff',
                                        border: '1px inset #c0c0c0',
                                        padding: '8px',
                                        fontFamily: 'monospace'
                                    }}>
                                        <div style={{ color: '#0000ff' }}>function</div>
                                        <div style={{ color: '#000000' }}>  <span style={{ color: '#0000ff' }}>hello</span>() {'{}'}</div>
                                        <div style={{ color: '#a31515' }}>    console.log(<span style={{ color: '#008000' }}>"Hello World"</span>);</div>
                                        <div style={{ color: '#000000' }}>{'}'}</div>
                                    </div>
                                </div>
                            )}
                            
                            {activeTab === 'general' && (
                                <div>
                                    <div style={{ fontSize: '8pt', marginBottom: '8px' }}>
                                        <strong>Current Settings:</strong>
                                    </div>
                                    <div style={{ fontSize: '7pt' }}>
                                        <div>Auto Save: {tempConfig.autoSave ? 'Enabled' : 'Disabled'}</div>
                                        <div>Welcome Page: {tempConfig.showWelcomePage ? 'Enabled' : 'Disabled'}</div>
                                        <div>Telemetry: {tempConfig.enableTelemetry ? 'Enabled' : 'Disabled'}</div>
                                        <div>Window Title: {tempConfig.windowTitle || 'Default'}</div>
                                    </div>
                                </div>
                            )}
                            
                            {(activeTab === 'debugger' || activeTab === 'version-control') && (
                                <div>
                                    <div style={{ fontSize: '8pt', marginBottom: '8px' }}>
                                        <strong>Settings Summary:</strong>
                                    </div>
                                    <div style={{ fontSize: '7pt' }}>
                                        {activeTab === 'debugger' && (
                                            <>
                                                <div>Break on Exceptions: {tempConfig.debugger?.breakOnExceptions ? 'Yes' : 'No'}</div>
                                                <div>Show Variables: {tempConfig.debugger?.showVariables ? 'Yes' : 'No'}</div>
                                                <div>Show Call Stack: {tempConfig.debugger?.showCallStack ? 'Yes' : 'No'}</div>
                                            </>
                                        )}
                                        {activeTab === 'version-control' && (
                                            <>
                                                <div>Auto Checkout: {tempConfig.versionControl?.autoCheckout ? 'Yes' : 'No'}</div>
                                                <div>Show Status: {tempConfig.versionControl?.showStatus ? 'Yes' : 'No'}</div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Status Bar */}
            <div className="config-status" style={{
                height: '20px',
                backgroundColor: '#c0c0c0',
                borderTop: '2px inset #c0c0c0',
                display: 'flex',
                padding: '2px 4px',
                fontSize: '7pt',
                alignItems: 'center'
            }}>
                <span>
                    Configuration: <strong>{activeConfig?.name || 'None'}</strong>
                </span>
                <span style={{ marginLeft: '16px', color: hasChanges ? '#ff8000' : '#666666' }}>
                    {hasChanges ? '⚠ Unsaved changes' : 'All changes saved'}
                </span>
                <span style={{ marginLeft: 'auto' }}>
                    Profiles: {configurations.length}
                </span>
            </div>

            {/* Save As Dialog */}
            {showSaveDialog && (
                <div className="save-dialog" style={{
                    position: 'absolute',
                    top: '30%',
                    left: '30%',
                    width: '40%',
                    backgroundColor: '#c0c0c0',
                    border: '2px outset #c0c0c0',
                    zIndex: 1000,
                    padding: '16px'
                }}>
                    <div style={{ marginBottom: '16px', fontWeight: 'bold', fontSize: '9pt' }}>
                        Save Configuration As
                    </div>
                    
                    <div style={{ marginBottom: '16px' }}>
                        <label style={{ fontSize: '8pt', marginBottom: '4px', display: 'block' }}>
                            Configuration Name:
                        </label>
                        <input
                            type="text"
                            value={newConfigName}
                            onChange={(e) => setNewConfigName(e.target.value)}
                            placeholder="Enter configuration name..."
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
                        <button onClick={() => setShowSaveDialog(false)} style={buttonStyle}>Cancel</button>
                        <button onClick={handleSaveAsNew} style={buttonStyle} disabled={!newConfigName.trim()}>
                            Save
                        </button>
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

const tabButtonStyle = {
    fontSize: '8pt',
    padding: '4px 8px',
    border: '2px outset #c0c0c0',
    borderBottom: 'none',
    cursor: 'pointer',
    backgroundColor: '#a0a0a0'
};

export default ConfigurationManager;