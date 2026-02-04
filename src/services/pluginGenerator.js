/**
 * Dynamic Plugin Generator Service
 * Automatically converts GitHub repositories and web applications into Windows 97 plugins
 */

class PluginGeneratorService {
    constructor() {
        this.githubAPI = 'https://api.github.com';
        this.maxFileSize = 1024 * 1024; // 1MB limit
        this.supportedFileTypes = ['.js', '.jsx', '.ts', '.tsx', '.html', '.css', '.json', '.md'];
    }

    /**
     * Main entry point for plugin generation
     */
    async generatePlugin(url, options = {}) {
        try {
            const analysis = await this.analyzeSource(url);
            const plugin = await this.createPluginFromAnalysis(analysis, options);
            return {
                success: true,
                plugin: plugin,
                message: `Successfully generated plugin from ${analysis.sourceType}: ${analysis.name}`
            };
        } catch (error) {
            console.error('Plugin generation failed:', error);
            return {
                success: false,
                error: error.message,
                message: `Failed to generate plugin: ${error.message}`
            };
        }
    }

    /**
     * Analyze the source URL and determine what type of content it is
     */
    async analyzeSource(url) {
        const analysis = {
            url: url,
            sourceType: null,
            name: '',
            description: '',
            structure: {},
            files: {},
            metadata: {}
        };

        // Determine source type
        if (this.isGitHubURL(url)) {
            analysis.sourceType = 'github';
            return await this.analyzeGitHubRepository(url, analysis);
        } else if (this.isWebApplication(url)) {
            analysis.sourceType = 'webapp';
            return await this.analyzeWebApplication(url, analysis);
        } else {
            throw new Error('Unsupported URL format. Only GitHub repositories and web applications are supported.');
        }
    }

    /**
     * Analyze GitHub repository structure and content
     */
    async analyzeGitHubRepository(url, analysis) {
        const repoInfo = this.parseGitHubURL(url);
        if (!repoInfo) {
            throw new Error('Invalid GitHub repository URL');
        }

        // Fetch repository information
        const repoResponse = await fetch(`${this.githubAPI}/repos/${repoInfo.owner}/${repoInfo.repo}`);
        if (!repoResponse.ok) {
            throw new Error('Repository not found or inaccessible');
        }

        const repoData = await repoResponse.json();
        analysis.name = repoData.name;
        analysis.description = repoData.description || 'Imported from GitHub';
        analysis.metadata = {
            stars: repoData.stargazers_count,
            forks: repoData.forks_count,
            language: repoData.language,
            lastUpdate: repoData.updated_at,
            author: repoData.owner.login
        };

        // Fetch file structure
        const filesResponse = await fetch(`${this.githubAPI}/repos/${repoInfo.owner}/${repoInfo.repo}/contents`);
        if (!filesResponse.ok) {
            throw new Error('Could not fetch repository contents');
        }

        const filesData = await filesResponse.json();
        analysis.structure = await this.processFileStructure(filesData, repoInfo);

        return analysis;
    }

    /**
     * Analyze web application for embedding
     */
    async analyzeWebApplication(url, analysis) {
        try {
            // Fetch the webpage
            const response = await fetch(url);
            const html = await response.text();

            // Parse basic information
            const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
            analysis.name = titleMatch ? titleMatch[1].trim() : 'Web Application';
            
            // Extract basic metadata
            const metaDesc = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i);
            analysis.description = metaDesc ? metaDesc[1] : 'Imported web application';

            // Determine if it's a single-page application
            analysis.structure = {
                type: 'webapp',
                url: url,
                embeddable: true,
                hasReact: html.includes('react') || html.includes('React'),
                hasVue: html.includes('vue') || html.includes('Vue'),
                hasAngular: html.includes('ng-') || html.includes('angular')
            };

            analysis.metadata = {
                source: url,
                type: 'web_application',
                embedMethod: 'iframe'
            };

            return analysis;
        } catch (error) {
            throw new Error(`Failed to analyze web application: ${error.message}`);
        }
    }

    /**
     * Process file structure from GitHub API response
     */
    async processFileStructure(filesData, repoInfo) {
        const structure = {
            type: 'github_repo',
            rootFiles: [],
            subdirectories: {},
            mainFiles: []
        };

        for (const item of filesData) {
            if (item.type === 'file') {
                const fileInfo = {
                    name: item.name,
                    path: item.path,
                    size: item.size,
                    download_url: item.download_url,
                    type: this.getFileType(item.name)
                };

                structure.rootFiles.push(fileInfo);

                // Identify main entry files
                if (this.isMainFile(item.name)) {
                    structure.mainFiles.push(fileInfo);
                }
            } else if (item.type === 'dir') {
                structure.subdirectories[item.name] = await this.fetchDirectoryContents(repoInfo, item.path);
            }
        }

        return structure;
    }

    /**
     * Fetch contents of a directory
     */
    async fetchDirectoryContents(repoInfo, path) {
        const response = await fetch(`${this.githubAPI}/repos/${repoInfo.owner}/${repoInfo.repo}/contents/${path}`);
        if (!response.ok) return [];

        return await response.json();
    }

    /**
     * Create a Windows 97 plugin from analysis
     */
    async createPluginFromAnalysis(analysis, options) {
        const plugin = {
            id: this.generatePluginId(analysis.name),
            name: analysis.name,
            description: analysis.description,
            version: '1.0.0',
            author: analysis.metadata.author || 'Unknown',
            category: this.determineCategory(analysis),
            type: analysis.sourceType,
            windows97Config: {
                icon: this.getDefaultIcon(analysis),
                windowTitle: `${analysis.name} 97`,
                width: 800,
                height: 600,
                resizable: true,
                systemMenu: true,
                statusBar: true
            },
            integration: {},
            assets: {}
        };

        if (analysis.sourceType === 'github') {
            await this.integrateGitHubPlugin(plugin, analysis);
        } else if (analysis.sourceType === 'webapp') {
            await this.integrateWebAppPlugin(plugin, analysis);
        }

        return plugin;
    }

    /**
     * Integrate GitHub repository as Windows 97 plugin
     */
    async integrateGitHubPlugin(plugin, analysis) {
        // Determine integration method based on project structure
        const integrationMethod = this.determineIntegrationMethod(analysis.structure);

        plugin.integration = {
            method: integrationMethod,
            entryPoint: analysis.structure.mainFiles[0]?.path || 'index.html',
            files: analysis.structure,
            githubInfo: analysis.metadata
        };

        // For React/Vue projects, create a wrapper component
        if (integrationMethod === 'react_wrapper') {
            plugin.integration.wrapperType = 'react';
            plugin.integration.componentPath = `components/${plugin.id}.jsx`;
        } else if (integrationMethod === 'iframe_embed') {
            plugin.integration.wrapperType = 'iframe';
            plugin.integration.embedUrl = this.createGitHubPagesUrl(analysis.metadata);
        }

        // Generate plugin component
        await this.generatePluginComponent(plugin, analysis);
    }

    /**
     * Integrate web application as Windows 97 plugin
     */
    async integrateWebAppPlugin(plugin, analysis) {
        plugin.integration = {
            method: 'iframe_embed',
            wrapperType: 'iframe',
            embedUrl: analysis.url,
            originalUrl: analysis.url
        };

        // Generate iframe-based plugin component
        await this.generateWebAppPluginComponent(plugin, analysis);
    }

    /**
     * Generate the actual plugin component
     */
    async generatePluginComponent(plugin, analysis) {
        if (plugin.integration.wrapperType === 'react') {
            plugin.assets.component = this.generateReactWrapper(plugin, analysis);
        } else if (plugin.integration.wrapperType === 'iframe') {
            plugin.assets.component = this.generateIframeWrapper(plugin, analysis);
        }

        // Generate plugin manifest
        plugin.assets.manifest = this.generatePluginManifest(plugin);
    }

    /**
     * Generate React wrapper component for GitHub projects
     */
    generateReactWrapper(plugin, analysis) {
        return `
import React, { useState, useEffect } from 'react';
import { Window, WindowHeader, WindowContent } from '../ui/Window97';

const ${this.capitalizeFirst(plugin.id)} = ({ isActive, onClose, onMinimize, onMaximize }) => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Simulate loading the imported application
        const timer = setTimeout(() => {
            setLoading(false);
        }, 1000);

        return () => clearTimeout(timer);
    }, []);

    if (loading) {
        return (
            <Window isActive={isActive} onClose={onClose} onMinimize={onMinimize} onMaximize={onMaximize}>
                <WindowHeader title="${plugin.windows97Config.windowTitle}" />
                <WindowContent>
                    <div style={{ 
                        display: 'flex', 
                        justifyContent: 'center', 
                        alignItems: 'center', 
                        height: '100%',
                        background: '#c0c0c0',
                        color: '#000000',
                        fontFamily: 'Tahoma, sans-serif',
                        fontSize: '8pt'
                    }}>
                        Loading ${plugin.name}...
                    </div>
                </WindowContent>
            </Window>
        );
    }

    if (error) {
        return (
            <Window isActive={isActive} onClose={onClose} onMinimize={onMinimize} onMaximize={onMaximize}>
                <WindowHeader title="${plugin.windows97Config.windowTitle}" />
                <WindowContent>
                    <div style={{ 
                        padding: '10px',
                        background: '#c0c0c0',
                        color: '#000000',
                        fontFamily: 'Tahoma, sans-serif',
                        fontSize: '8pt'
                    }}>
                        <h3>Error Loading Application</h3>
                        <p>${error}</p>
                        <button 
                            style={styles.button}
                            onClick={() => window.open('${analysis.url}', '_blank')}
                        >
                            Open in New Window
                        </button>
                    </div>
                </WindowContent>
            </Window>
        );
    }

    return (
        <Window isActive={isActive} onClose={onClose} onMinimize={onMinimize} onMaximize={onMaximize}>
            <WindowHeader title="${plugin.windows97Config.windowTitle}" />
            <WindowContent>
                <div style={styles.container}>
                    <div style={styles.menuBar}>
                        <button style={styles.menuButton}>File</button>
                        <button style={styles.menuButton}>Edit</button>
                        <button style={styles.menuButton}>View</button>
                        <button style={styles.menuButton}>Help</button>
                    </div>
                    <div style={styles.content}>
                        <div style={styles.placeholder}>
                            <h3>${plugin.name}</h3>
                            <p>${plugin.description}</p>
                            <div style={styles.buttonGroup}>
                                <button 
                                    style={styles.button}
                                    onClick={() => window.open('${analysis.url}', '_blank')}
                                >
                                    Launch Original
                                </button>
                                <button style={styles.button}>
                                    GitHub Repository
                                </button>
                            </div>
                        </div>
                    </div>
                    <div style={styles.statusBar}>
                        <span>Ready</span>
                        <span style={{ marginLeft: 'auto' }}>${plugin.name} v${plugin.version}</span>
                    </div>
                </div>
            </WindowContent>
        </Window>
    );
};

const styles = {
    container: {
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: '#c0c0c0',
        fontFamily: 'Tahoma, sans-serif',
        fontSize: '8pt',
        color: '#000000'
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
    content: {
        flex: 1,
        padding: '10px',
        overflow: 'auto'
    },
    placeholder: {
        textAlign: 'center',
        padding: '20px',
        background: '#ffffff',
        border: '2px inset #c0c0c0',
        height: '200px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center'
    },
    buttonGroup: {
        marginTop: '10px',
        display: 'flex',
        gap: '5px',
        justifyContent: 'center'
    },
    button: {
        background: '#c0c0c0',
        border: '2px outset #c0c0c0',
        padding: '5px 10px',
        fontSize: '8pt',
        cursor: 'pointer'
    },
    statusBar: {
        display: 'flex',
        padding: '2px 5px',
        background: '#c0c0c0',
        borderTop: '1px solid #808080',
        fontSize: '8pt'
    }
};

export default ${this.capitalizeFirst(plugin.id)};
        `;
    }

    /**
     * Generate iframe wrapper for web applications
     */
    generateIframeWrapper(plugin, analysis) {
        return `
import React, { useState } from 'react';
import { Window, WindowHeader, WindowContent } from '../ui/Window97';

const ${this.capitalizeFirst(plugin.id)} = ({ isActive, onClose, onMinimize, onMaximize }) => {
    const [iframeLoaded, setIframeLoaded] = useState(false);
    const [hasError, setHasError] = useState(false);

    const handleIframeLoad = () => {
        setIframeLoaded(true);
        setHasError(false);
    };

    const handleIframeError = () => {
        setHasError(true);
        setIframeLoaded(false);
    };

    return (
        <Window isActive={isActive} onClose={onClose} onMinimize={onMinimize} onMaximize={onMaximize}>
            <WindowHeader title="${plugin.windows97Config.windowTitle}" />
            <WindowContent>
                <div style={styles.container}>
                    <div style={styles.menuBar}>
                        <button style={styles.menuButton} onClick={() => window.open('${plugin.integration.embedUrl}', '_blank')}>
                            Open in New Window
                        </button>
                        <button style={styles.menuButton} onClick={() => window.location.reload()}>
                            Refresh
                        </button>
                        <button style={styles.menuButton} onClick={() => setHasError(false)}>
                            Reload
                        </button>
                    </div>
                    <div style={styles.content}>
                        {hasError ? (
                            <div style={styles.errorContainer}>
                                <h3>Unable to Load Application</h3>
                                <p>The application could not be loaded in the iframe.</p>
                                <p>This may be due to CORS restrictions or the application not allowing iframe embedding.</p>
                                <button 
                                    style={styles.button}
                                    onClick={() => window.open('${plugin.integration.embedUrl}', '_blank')}
                                >
                                    Open in New Window
                                </button>
                            </div>
                        ) : (
                            <iframe
                                src="${plugin.integration.embedUrl}"
                                style={styles.iframe}
                                onLoad={handleIframeLoad}
                                onError={handleIframeError}
                                title="${plugin.name}"
                                sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
                            />
                        )}
                    </div>
                    <div style={styles.statusBar}>
                        <span>{iframeLoaded ? 'Loaded' : 'Loading...'}</span>
                        <span style={{ marginLeft: 'auto' }}>${plugin.name} v${plugin.version}</span>
                    </div>
                </div>
            </WindowContent>
        </Window>
    );
};

const styles = {
    container: {
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: '#c0c0c0',
        fontFamily: 'Tahoma, sans-serif',
        fontSize: '8pt',
        color: '#000000'
    },
    menuBar: {
        display: 'flex',
        background: '#c0c0c0',
        borderBottom: '1px solid #808080',
        padding: '2px',
        gap: '2px'
    },
    menuButton: {
        background: '#c0c0c0',
        border: '1px outset #c0c0c0',
        padding: '4px 8px',
        fontSize: '8pt',
        cursor: 'pointer'
    },
    content: {
        flex: 1,
        background: '#ffffff',
        border: '2px inset #c0c0c0',
        margin: '5px'
    },
    iframe: {
        width: '100%',
        height: '100%',
        border: 'none',
        background: '#ffffff'
    },
    errorContainer: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        padding: '20px',
        textAlign: 'center'
    },
    button: {
        background: '#c0c0c0',
        border: '2px outset #c0c0c0',
        padding: '5px 10px',
        fontSize: '8pt',
        cursor: 'pointer',
        marginTop: '10px'
    },
    statusBar: {
        display: 'flex',
        padding: '2px 5px',
        background: '#c0c0c0',
        borderTop: '1px solid #808080',
        fontSize: '8pt'
    }
};

export default ${this.capitalizeFirst(plugin.id)};
        `;
    }

    /**
     * Generate plugin manifest
     */
    generatePluginManifest(plugin) {
        return {
            id: plugin.id,
            name: plugin.name,
            version: plugin.version,
            description: plugin.description,
            author: plugin.author,
            category: plugin.category,
            main: plugin.assets.component ? 'Component' : 'Manifest',
            windows97: plugin.windows97Config,
            integration: plugin.integration,
            created: new Date().toISOString(),
            source: plugin.sourceType,
            metadata: plugin.metadata
        };
    }

    // Utility methods
    isGitHubURL(url) {
        return url.includes('github.com') && (url.includes('/tree/') || url.includes('/blob/') || !url.includes('/issues/') && !url.includes('/pull/'));
    }

    isWebApplication(url) {
        try {
            const urlObj = new URL(url);
            return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
        } catch {
            return false;
        }
    }

    parseGitHubURL(url) {
        const match = url.match(/github\.com\/([^\/]+)\/([^\/]+)/);
        if (!match) return null;
        return {
            owner: match[1],
            repo: match[2].replace(/\.git$/, ''),
            url: url
        };
    }

    getFileType(filename) {
        const ext = filename.split('.').pop().toLowerCase();
        const typeMap = {
            'js': 'javascript',
            'jsx': 'javascript',
            'ts': 'typescript',
            'tsx': 'typescript',
            'html': 'html',
            'css': 'css',
            'json': 'json',
            'md': 'markdown'
        };
        return typeMap[ext] || 'unknown';
    }

    isMainFile(filename) {
        const mainFiles = ['index.html', 'index.js', 'index.jsx', 'main.js', 'app.js', 'App.jsx'];
        return mainFiles.includes(filename);
    }

    generatePluginId(name) {
        return name.toLowerCase().replace(/[^a-z0-9]/g, '_');
    }

    determineCategory(analysis) {
        if (analysis.sourceType === 'webapp') {
            if (analysis.name.toLowerCase().includes('game')) return 'Games';
            if (analysis.name.toLowerCase().includes('tool')) return 'Utilities';
            return 'Applications';
        }

        if (analysis.metadata.language) {
            const langMap = {
                'JavaScript': 'Development',
                'TypeScript': 'Development',
                'Python': 'Development',
                'Java': 'Development',
                'C#': 'Development'
            };
            return langMap[analysis.metadata.language] || 'Development';
        }

        return 'Applications';
    }

    getDefaultIcon(analysis) {
        const iconMap = {
            'Games': 'Gamepad2',
            'Development': 'Code',
            'Utilities': 'Settings',
            'Applications': 'Monitor'
        };
        return iconMap[analysis.category] || 'Monitor';
    }

    determineIntegrationMethod(structure) {
        const hasReact = structure.rootFiles.some(f => f.name.includes('react') || f.name === 'package.json');
        const hasMainFile = structure.mainFiles.length > 0;
        
        if (hasReact || hasMainFile) {
            return 'iframe_embed'; // For now, use iframe for GitHub repos
        }
        
        return 'iframe_embed';
    }

    createGitHubPagesUrl(metadata) {
        return `https://${metadata.author}.github.io/${metadata.name}`;
    }

    capitalizeFirst(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
}

export default PluginGeneratorService;