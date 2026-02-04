/**
 * Dynamic Plugin Importer Component
 * Allows users to import GitHub repositories and web applications as Windows 97 plugins
 */

import React, { useState, useEffect } from 'react';
import { usePluginGenerator } from '../hooks/usePluginGenerator';

const DynamicPluginImporter = ({ isActive, onClose, onMinimize, onMaximize }) => {
    const {
        isGenerating,
        generationProgress,
        generationStatus,
        generatedPlugin,
        error,
        history,
        generatePlugin,
        validateUrl,
        getSourceType,
        clearGeneration,
        installPlugin,
        clearHistory
    } = usePluginGenerator();

    const [inputUrl, setInputUrl] = useState('');
    const [validationMessage, setValidationMessage] = useState('');
    const [activeTab, setActiveTab] = useState('import'); // 'import', 'installed', 'history'

    // Validate URL in real-time
    useEffect(() => {
        if (inputUrl.trim()) {
            const validation = validateUrl(inputUrl);
            setValidationMessage(validation.message);
        } else {
            setValidationMessage('');
        }
    }, [inputUrl, validateUrl]);

    const handleGeneratePlugin = async () => {
        const validation = validateUrl(inputUrl);
        if (!validation.valid) {
            return;
        }

        await generatePlugin(inputUrl, {
            name: '',
            description: '',
            category: 'Applications'
        });
    };

    const handleInstallPlugin = () => {
        if (generatedPlugin) {
            const result = installPlugin(generatedPlugin);
            if (result.success) {
                alert(result.message);
                clearGeneration();
            } else {
                alert(result.error);
            }
        }
    };

    const handleOpenInNewWindow = (url) => {
        window.open(url, '_blank');
    };

    const formatFileSize = (bytes) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB';
        return Math.round(bytes / (1024 * 1024)) + ' MB';
    };

    return (
        <div style={styles.windowContainer}>
            <div style={styles.titleBar}>
                <span style={styles.titleBarText}>Dynamic Plugin Importer 97</span>
                <div style={styles.titleBarButtons}>
                    <button style={styles.titleBarButton} onClick={onMinimize}>_</button>
                    <button style={styles.titleBarButton} onClick={onMaximize}>□</button>
                    <button style={styles.titleBarButton} onClick={onClose}>×</button>
                </div>
            </div>

            <div style={styles.menuBar}>
                <button 
                    style={{
                        ...styles.menuButton,
                        ...(activeTab === 'import' ? styles.menuButtonActive : {})
                    }}
                    onClick={() => setActiveTab('import')}
                >
                    Import
                </button>
                <button 
                    style={{
                        ...styles.menuButton,
                        ...(activeTab === 'installed' ? styles.menuButtonActive : {})
                    }}
                    onClick={() => setActiveTab('installed')}
                >
                    Installed
                </button>
                <button 
                    style={{
                        ...styles.menuButton,
                        ...(activeTab === 'history' ? styles.menuButtonActive : {})
                    }}
                    onClick={() => setActiveTab('history')}
                >
                    History
                </button>
            </div>

            <div style={styles.content}>
                {activeTab === 'import' && (
                    <div style={styles.tabContent}>
                        <div style={styles.section}>
                            <h3 style={styles.sectionTitle}>Import GitHub Repository or Web Application</h3>
                            <p style={styles.description}>
                                Enter a GitHub repository URL or web application URL to create a Windows 97 plugin.
                            </p>
                            
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Source URL:</label>
                                <input
                                    type="text"
                                    value={inputUrl}
                                    onChange={(e) => setInputUrl(e.target.value)}
                                    placeholder="https://github.com/user/repo or https://example.com/app"
                                    style={styles.input}
                                    disabled={isGenerating}
                                />
                            </div>
                            
                            {validationMessage && (
                                <div style={{
                                    ...styles.validationMessage,
                                    color: validationMessage.includes('valid') ? '#008000' : '#800000'
                                }}>
                                    {validationMessage}
                                </div>
                            )}

                            {inputUrl && (
                                <div style={styles.sourceInfo}>
                                    <strong>Source Type:</strong> {getSourceType(inputUrl)}
                                </div>
                            )}

                            <div style={styles.buttonGroup}>
                                <button
                                    style={styles.button}
                                    onClick={handleGeneratePlugin}
                                    disabled={isGenerating || !validationMessage.includes('valid')}
                                >
                                    {isGenerating ? 'Generating...' : 'Generate Plugin'}
                                </button>
                                <button
                                    style={styles.button}
                                    onClick={clearGeneration}
                                    disabled={isGenerating}
                                >
                                    Clear
                                </button>
                            </div>
                        </div>

                        {isGenerating && (
                            <div style={styles.section}>
                                <h3 style={styles.sectionTitle}>Generation Progress</h3>
                                <div style={styles.progressContainer}>
                                    <div style={styles.progressBar}>
                                        <div 
                                            style={{
                                                ...styles.progressFill,
                                                width: `${generationProgress}%`
                                            }}
                                        />
                                    </div>
                                    <div style={styles.progressText}>
                                        {generationProgress}% - {generationStatus}
                                    </div>
                                </div>
                            </div>
                        )}

                        {error && (
                            <div style={styles.section}>
                                <h3 style={styles.sectionTitle}>Error</h3>
                                <div style={styles.errorContainer}>
                                    {error}
                                </div>
                            </div>
                        )}

                        {generatedPlugin && (
                            <div style={styles.section}>
                                <h3 style={styles.sectionTitle}>Generated Plugin</h3>
                                <div style={styles.pluginPreview}>
                                    <div style={styles.pluginInfo}>
                                        <h4 style={styles.pluginName}>{generatedPlugin.name}</h4>
                                        <p style={styles.pluginDescription}>{generatedPlugin.description}</p>
                                        <div style={styles.pluginDetails}>
                                            <div><strong>Version:</strong> {generatedPlugin.version}</div>
                                            <div><strong>Author:</strong> {generatedPlugin.author}</div>
                                            <div><strong>Category:</strong> {generatedPlugin.category}</div>
                                            <div><strong>Type:</strong> {generatedPlugin.type}</div>
                                        </div>
                                    </div>
                                    <div style={styles.pluginActions}>
                                        <button style={styles.actionButton} onClick={handleInstallPlugin}>
                                            Install Plugin
                                        </button>
                                        <button 
                                            style={styles.actionButton} 
                                            onClick={() => handleOpenInNewWindow(generatedPlugin.source.originalUrl)}
                                        >
                                            Open Original
                                        </button>
                                        <button style={styles.actionButton} onClick={clearGeneration}>
                                            Dismiss
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'installed' && (
                    <InstalledPluginsTab />
                )}

                {activeTab === 'history' && (
                    <HistoryTab history={history} clearHistory={clearHistory} />
                )}
            </div>

            <div style={styles.statusBar}>
                <span>Ready</span>
                <span style={{ marginLeft: 'auto' }}>
                    {isGenerating ? 'Generating plugin...' : 'Dynamic Plugin Importer 97'}
                </span>
            </div>
        </div>
    );
};

// Installed Plugins Tab Component
const InstalledPluginsTab = () => {
    const { getInstalledPlugins, uninstallPlugin } = usePluginGenerator();
    const [plugins, setPlugins] = useState([]);

    useEffect(() => {
        setPlugins(getInstalledPlugins());
    }, [getInstalledPlugins]);

    const handleUninstall = (pluginId) => {
        if (confirm('Are you sure you want to uninstall this plugin?')) {
            const result = uninstallPlugin(pluginId);
            if (result.success) {
                setPlugins(getInstalledPlugins());
                alert(result.message);
            } else {
                alert(result.error);
            }
        }
    };

    if (plugins.length === 0) {
        return (
            <div style={styles.tabContent}>
                <div style={styles.emptyState}>
                    <h3>No Custom Plugins Installed</h3>
                    <p>Import a GitHub repository or web application to get started!</p>
                </div>
            </div>
        );
    }

    return (
        <div style={styles.tabContent}>
            <div style={styles.pluginsList}>
                {plugins.map(plugin => (
                    <div key={plugin.id} style={styles.pluginItem}>
                        <div style={styles.pluginInfo}>
                            <h4 style={styles.pluginName}>{plugin.name}</h4>
                            <p style={styles.pluginDescription}>{plugin.description}</p>
                            <div style={styles.pluginMeta}>
                                <span>v{plugin.version}</span>
                                <span>by {plugin.author}</span>
                                <span>{plugin.category}</span>
                            </div>
                        </div>
                        <div style={styles.pluginActions}>
                            <button 
                                style={styles.actionButton} 
                                onClick={() => handleOpenInNewWindow(plugin.source?.originalUrl || '#')}
                            >
                                Open
                            </button>
                            <button 
                                style={styles.actionButton} 
                                onClick={() => handleUninstall(plugin.id)}
                            >
                                Uninstall
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// History Tab Component
const HistoryTab = ({ history, clearHistory }) => {
    const handleOpenInNewWindow = (url) => {
        if (url) window.open(url, '_blank');
    };

    return (
        <div style={styles.tabContent}>
            <div style={styles.historyHeader}>
                <h3>Import History</h3>
                {history.length > 0 && (
                    <button style={styles.clearButton} onClick={clearHistory}>
                        Clear History
                    </button>
                )}
            </div>
            
            {history.length === 0 ? (
                <div style={styles.emptyState}>
                    <p>No import history yet.</p>
                </div>
            ) : (
                <div style={styles.historyList}>
                    {history.map((item, index) => (
                        <div key={index} style={{
                            ...styles.historyItem,
                            ...(item.success ? styles.historyItemSuccess : styles.historyItemError)
                        }}>
                            <div style={styles.historyInfo}>
                                <div style={styles.historyUrl}>{item.url}</div>
                                <div style={styles.historyMeta}>
                                    <span>{new Date(item.timestamp).toLocaleString()}</span>
                                    <span>{item.success ? 'Success' : 'Failed'}</span>
                                </div>
                                {item.plugin && (
                                    <div style={styles.historyPlugin}>
                                        Plugin: {item.plugin.name} (v{item.plugin.version})
                                    </div>
                                )}
                                {item.error && (
                                    <div style={styles.historyError}>
                                        Error: {item.error}
                                    </div>
                                )}
                            </div>
                            <div style={styles.historyActions}>
                                {item.success && item.url && (
                                    <button 
                                        style={styles.actionButton}
                                        onClick={() => handleOpenInNewWindow(item.url)}
                                    >
                                        Open Source
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const styles = {
    windowContainer: {
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: '#c0c0c0',
        border: '2px outset #c0c0c0',
        fontFamily: 'Tahoma, sans-serif',
        fontSize: '8pt',
        color: '#000000'
    },
    titleBar: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: '#000080',
        color: '#ffffff',
        padding: '2px 4px',
        fontSize: '8pt',
        fontWeight: 'bold'
    },
    titleBarText: {
        fontSize: '8pt'
    },
    titleBarButtons: {
        display: 'flex',
        gap: '2px'
    },
    titleBarButton: {
        width: '16px',
        height: '14px',
        background: '#c0c0c0',
        border: '1px outset #c0c0c0',
        fontSize: '6pt',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
    },
    menuBar: {
        display: 'flex',
        background: '#c0c0c0',
        borderBottom: '1px solid #808080',
        padding: '2px'
    },
    menuButton: {
        background: '#c0c0c0',
        border: '1px outset #c0c0c0',
        padding: '4px 8px',
        fontSize: '8pt',
        cursor: 'pointer',
        marginRight: '2px'
    },
    menuButtonActive: {
        background: '#ffffff',
        border: '1px inset #c0c0c0'
    },
    content: {
        flex: 1,
        padding: '10px',
        overflow: 'auto'
    },
    tabContent: {
        display: 'flex',
        flexDirection: 'column',
        gap: '15px'
    },
    section: {
        background: '#ffffff',
        border: '2px inset #c0c0c0',
        padding: '10px'
    },
    sectionTitle: {
        margin: '0 0 8px 0',
        fontSize: '9pt',
        fontWeight: 'bold'
    },
    description: {
        margin: '0 0 10px 0',
        fontSize: '8pt',
        color: '#666666'
    },
    inputGroup: {
        marginBottom: '10px'
    },
    label: {
        display: 'block',
        marginBottom: '4px',
        fontSize: '8pt',
        fontWeight: 'bold'
    },
    input: {
        width: '100%',
        padding: '4px',
        border: '2px inset #c0c0c0',
        fontSize: '8pt',
        fontFamily: 'inherit',
        boxSizing: 'border-box'
    },
    validationMessage: {
        marginTop: '4px',
        fontSize: '7pt',
        padding: '2px 4px'
    },
    sourceInfo: {
        marginTop: '8px',
        padding: '4px',
        background: '#f0f0f0',
        border: '1px solid #cccccc',
        fontSize: '8pt'
    },
    buttonGroup: {
        display: 'flex',
        gap: '8px',
        marginTop: '10px'
    },
    button: {
        background: '#c0c0c0',
        border: '2px outset #c0c0c0',
        padding: '4px 8px',
        fontSize: '8pt',
        cursor: 'pointer'
    },
    progressContainer: {
        marginTop: '8px'
    },
    progressBar: {
        width: '100%',
        height: '16px',
        background: '#c0c0c0',
        border: '2px inset #c0c0c0',
        position: 'relative'
    },
    progressFill: {
        height: '100%',
        background: '#0000ff',
        transition: 'width 0.3s ease'
    },
    progressText: {
        marginTop: '4px',
        fontSize: '7pt'
    },
    errorContainer: {
        color: '#800000',
        fontSize: '8pt',
        padding: '8px',
        background: '#ffeeee',
        border: '1px solid #ffcccc'
    },
    pluginPreview: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: '15px'
    },
    pluginInfo: {
        flex: 1
    },
    pluginName: {
        margin: '0 0 4px 0',
        fontSize: '10pt',
        fontWeight: 'bold'
    },
    pluginDescription: {
        margin: '0 0 8px 0',
        fontSize: '8pt',
        color: '#666666'
    },
    pluginDetails: {
        fontSize: '7pt',
        lineHeight: '1.4'
    },
    pluginActions: {
        display: 'flex',
        flexDirection: 'column',
        gap: '4px'
    },
    actionButton: {
        background: '#c0c0c0',
        border: '2px outset #c0c0c0',
        padding: '4px 8px',
        fontSize: '7pt',
        cursor: 'pointer',
        whiteSpace: 'nowrap'
    },
    statusBar: {
        display: 'flex',
        padding: '2px 5px',
        background: '#c0c0c0',
        borderTop: '1px solid #808080',
        fontSize: '7pt'
    },
    pluginsList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
    },
    pluginItem: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        padding: '8px',
        background: '#f8f8f8',
        border: '1px solid #cccccc',
        gap: '10px'
    },
    pluginMeta: {
        display: 'flex',
        gap: '10px',
        fontSize: '7pt',
        color: '#666666',
        marginTop: '4px'
    },
    historyHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '10px'
    },
    clearButton: {
        background: '#c0c0c0',
        border: '2px outset #c0c0c0',
        padding: '4px 8px',
        fontSize: '7pt',
        cursor: 'pointer'
    },
    historyList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
    },
    historyItem: {
        padding: '8px',
        border: '1px solid #cccccc'
    },
    historyItemSuccess: {
        background: '#f0fff0',
        borderColor: '#90ee90'
    },
    historyItemError: {
        background: '#fff0f0',
        borderColor: '#ffb6b6'
    },
    historyInfo: {
        flex: 1
    },
    historyUrl: {
        fontSize: '8pt',
        fontFamily: 'monospace',
        marginBottom: '4px'
    },
    historyMeta: {
        display: 'flex',
        gap: '10px',
        fontSize: '7pt',
        color: '#666666',
        marginBottom: '4px'
    },
    historyPlugin: {
        fontSize: '7pt',
        fontStyle: 'italic'
    },
    historyError: {
        fontSize: '7pt',
        color: '#800000',
        marginTop: '4px'
    },
    historyActions: {
        display: 'flex',
        flexDirection: 'column',
        gap: '4px'
    },
    emptyState: {
        textAlign: 'center',
        padding: '20px',
        color: '#666666',
        fontSize: '8pt'
    }
};

export default DynamicPluginImporter;