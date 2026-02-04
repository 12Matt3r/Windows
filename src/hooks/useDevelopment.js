/**
 * useDevelopment Hook for Windows 97 Ultimate
 * Provides React integration for development tools state management
 */

import { useState, useEffect, useCallback } from 'react';
import DevelopmentManager from '../services/developmentManager';

let developmentManager = null;

const useDevelopment = () => {
    const [developmentState, setDevelopmentState] = useState({
        // Projects
        projects: [],
        activeProject: null,
        
        // Code Editor
        codeBuffers: [],
        activeBuffer: null,
        searchResults: [],
        codeSnippets: [],
        
        // Debugging
        breakpoints: {},
        watches: [],
        debugSession: null,
        callStack: [],
        
        // Version Control
        versionControl: {},
        vcsStatus: {},
        
        // Database
        databaseConnections: [],
        activeConnection: null,
        queryResults: null,
        
        // Build Tools
        buildHistory: [],
        activeBuild: null,
        buildStatus: {},
        
        // API Explorer
        apiDocumentation: [],
        apiSearchResults: [],
        
        // Configuration
        configurations: [],
        activeConfig: null,
        
        // Statistics
        statistics: null,
        
        // UI State
        activeView: 'projects',
        sidebarCollapsed: false,
        isLoading: false,
        error: null
    });

    // Initialize development manager
    useEffect(() => {
        if (!developmentManager) {
            developmentManager = new DevelopmentManager();
        }
        
        // Load initial data
        loadInitialData();
        
        // Set up periodic updates
        const interval = setInterval(updateStatistics, 5000);
        
        return () => clearInterval(interval);
    }, []);

    const loadInitialData = useCallback(() => {
        setDevelopmentState(prev => ({ ...prev, isLoading: true }));
        
        try {
            const projects = developmentManager.getProjects();
            const codeBuffers = developmentManager.getAllBuffers();
            const databaseConnections = developmentManager.getDatabaseConnections();
            const buildHistory = developmentManager.getBuildHistory();
            const apiDocumentation = developmentManager.getAPIDocumentation();
            const configurations = developmentManager.getConfigurations();
            const statistics = developmentManager.getStatistics();
            
            setDevelopmentState(prev => ({
                ...prev,
                projects,
                codeBuffers,
                databaseConnections,
                buildHistory,
                apiDocumentation,
                configurations,
                statistics,
                isLoading: false
            }));
        } catch (error) {
            setDevelopmentState(prev => ({
                ...prev,
                error: error.message,
                isLoading: false
            }));
        }
    }, []);

    const updateStatistics = useCallback(() => {
        if (developmentManager) {
            const statistics = developmentManager.getStatistics();
            setDevelopmentState(prev => ({
                ...prev,
                statistics
            }));
        }
    }, []);

    // Project Management
    const createProject = useCallback((projectData) => {
        const project = developmentManager.createProject(projectData);
        setDevelopmentState(prev => ({
            ...prev,
            projects: [...prev.projects, project]
        }));
        return project;
    }, []);

    const updateProject = useCallback((id, updates) => {
        const project = developmentManager.updateProject(id, updates);
        if (project) {
            setDevelopmentState(prev => ({
                ...prev,
                projects: prev.projects.map(p => p.id === id ? project : p)
            }));
        }
        return project;
    }, []);

    const selectProject = useCallback((projectId) => {
        const project = developmentManager.getProject(projectId);
        const vcs = developmentManager.getVersionControl(projectId);
        const vcsStatus = developmentManager.getVersionControlStatus(projectId);
        
        setDevelopmentState(prev => ({
            ...prev,
            activeProject: project,
            versionControl: vcs || {},
            vcsStatus
        }));
    }, []);

    // Code Editor Management
    const openFile = useCallback((filename) => {
        let buffer = developmentManager.getCodeBuffer(filename);
        if (!buffer) {
            // Create new buffer
            buffer = developmentManager.updateCodeBuffer(filename, '', 'javascript');
        }
        
        setDevelopmentState(prev => ({
            ...prev,
            activeBuffer: { filename, ...buffer }
        }));
    }, []);

    const updateCodeBuffer = useCallback((filename, content) => {
        const buffer = developmentManager.updateCodeBuffer(filename, content);
        setDevelopmentState(prev => ({
            ...prev,
            codeBuffers: prev.codeBuffers.map(b => 
                b.filename === filename ? { filename, ...buffer } : b
            ),
            activeBuffer: prev.activeBuffer?.filename === filename 
                ? { filename, ...buffer } 
                : prev.activeBuffer
        }));
    }, []);

    const saveCodeBuffer = useCallback((filename) => {
        const buffer = developmentManager.saveCodeBuffer(filename);
        if (buffer) {
            setDevelopmentState(prev => ({
                ...prev,
                codeBuffers: prev.codeBuffers.map(b => 
                    b.filename === filename ? { filename, ...buffer } : b
                ),
                activeBuffer: prev.activeBuffer?.filename === filename 
                    ? { filename, ...buffer } 
                    : prev.activeBuffer
            }));
        }
        return buffer;
    }, []);

    const searchInCode = useCallback((query, files = null) => {
        const results = developmentManager.searchInCode(query, files);
        setDevelopmentState(prev => ({
            ...prev,
            searchResults: results
        }));
        return results;
    }, []);

    const findCodeSnippets = useCallback(() => {
        const snippets = developmentManager.findCodeSnippets();
        setDevelopmentState(prev => ({
            ...prev,
            codeSnippets: snippets
        }));
        return snippets;
    }, []);

    // Debugging Tools
    const getBreakpoints = useCallback((file) => {
        const breakpoints = developmentManager.getBreakpoints(file);
        setDevelopmentState(prev => ({
            ...prev,
            breakpoints: {
                ...prev.breakpoints,
                [file]: breakpoints
            }
        }));
        return breakpoints;
    }, []);

    const toggleBreakpoint = useCallback((file, line) => {
        const success = developmentManager.toggleBreakpoint(file, line);
        if (success) {
            const breakpoints = developmentManager.getBreakpoints(file);
            setDevelopmentState(prev => ({
                ...prev,
                breakpoints: {
                    ...prev.breakpoints,
                    [file]: breakpoints
                }
            }));
        }
        return success;
    }, []);

    // Watch Variables
    const getWatches = useCallback(() => {
        const watches = developmentManager.getWatches();
        setDevelopmentState(prev => ({
            ...prev,
            watches
        }));
        return watches;
    }, []);

    const addWatch = useCallback((expression, type = 'unknown', evaluation = '') => {
        const watch = developmentManager.addWatch(expression, type, evaluation);
        setDevelopmentState(prev => ({
            ...prev,
            watches: [...prev.watches, watch]
        }));
        return watch;
    }, []);

    const removeWatch = useCallback((watchId) => {
        const success = developmentManager.removeWatch(watchId);
        if (success) {
            setDevelopmentState(prev => ({
                ...prev,
                watches: prev.watches.filter(w => w.id !== watchId)
            }));
        }
        return success;
    }, []);

    // Version Control
    const getVCSStatus = useCallback((projectId) => {
        const status = developmentManager.getVersionControlStatus(projectId);
        setDevelopmentState(prev => ({
            ...prev,
            vcsStatus: status
        }));
        return status;
    }, []);

    const checkoutFile = useCallback((projectId, filename) => {
        const success = developmentManager.checkoutFile(projectId, filename);
        if (success) {
            const vcs = developmentManager.getVersionControl(projectId);
            setDevelopmentState(prev => ({
                ...prev,
                versionControl: vcs
            }));
        }
        return success;
    }, []);

    const checkinFile = useCallback((projectId, filename, comment = '') => {
        const success = developmentManager.checkinFile(projectId, filename, comment);
        if (success) {
            const vcs = developmentManager.getVersionControl(projectId);
            setDevelopmentState(prev => ({
                ...prev,
                versionControl: vcs
            }));
        }
        return success;
    }, []);

    const getLatestVersion = useCallback((projectId, filename) => {
        const success = developmentManager.getLatestVersion(projectId, filename);
        if (success) {
            const vcs = developmentManager.getVersionControl(projectId);
            setDevelopmentState(prev => ({
                ...prev,
                versionControl: vcs
            }));
        }
        return success;
    }, []);

    // Database Administration
    const connectToDatabase = useCallback((config) => {
        const connection = developmentManager.connectToDatabase(config);
        setDevelopmentState(prev => ({
            ...prev,
            databaseConnections: [...prev.databaseConnections, connection]
        }));
        return connection;
    }, []);

    const disconnectDatabase = useCallback((connectionId) => {
        const success = developmentManager.disconnectDatabase(connectionId);
        if (success) {
            setDevelopmentState(prev => ({
                ...prev,
                databaseConnections: prev.databaseConnections.filter(c => c.id !== connectionId),
                activeConnection: prev.activeConnection?.id === connectionId ? null : prev.activeConnection
            }));
        }
        return success;
    }, []);

    const selectDatabaseConnection = useCallback((connectionId) => {
        const connection = developmentManager.getDatabaseConnection(connectionId);
        setDevelopmentState(prev => ({
            ...prev,
            activeConnection: connection
        }));
    }, []);

    const executeQuery = useCallback((connectionId, query) => {
        const results = developmentManager.executeQuery(connectionId, query);
        if (results) {
            setDevelopmentState(prev => ({
                ...prev,
                queryResults: results
            }));
        }
        return results;
    }, []);

    // Build Tools
    const startBuild = useCallback((projectId, configuration = 'debug') => {
        const build = developmentManager.startBuild(projectId, configuration);
        if (build) {
            setDevelopmentState(prev => ({
                ...prev,
                activeBuild: build
            }));
            
            // Update build history periodically
            const historyInterval = setInterval(() => {
                const updatedHistory = developmentManager.getBuildHistory();
                setDevelopmentState(prev => ({
                    ...prev,
                    buildHistory: updatedHistory
                }));
                
                if (build.status !== 'building') {
                    clearInterval(historyInterval);
                }
            }, 1000);
        }
        return build;
    }, []);

    const getBuildStatus = useCallback((projectId) => {
        const status = developmentManager.getBuildStatus(projectId);
        setDevelopmentState(prev => ({
            ...prev,
            buildStatus: status
        }));
        return status;
    }, []);

    // API Explorer
    const searchAPI = useCallback((query) => {
        const results = developmentManager.searchAPI(query);
        setDevelopmentState(prev => ({
            ...prev,
            apiSearchResults: results
        }));
        return results;
    }, []);

    const getAPIClass = useCallback((className) => {
        return developmentManager.getAPIClass(className);
    }, []);

    // Configuration Management
    const updateConfiguration = useCallback((name, settings) => {
        const config = developmentManager.updateConfiguration(name, settings);
        if (config) {
            setDevelopmentState(prev => ({
                ...prev,
                configurations: prev.configurations.map(c => c.name === name ? config : c),
                activeConfig: prev.activeConfig?.name === name ? config : prev.activeConfig
            }));
        }
        return config;
    }, []);

    const saveConfiguration = useCallback((name, settings) => {
        const config = developmentManager.saveConfiguration(name, settings);
        setDevelopmentState(prev => ({
            ...prev,
            configurations: [...prev.configurations, config]
        }));
        return config;
    }, []);

    const selectConfiguration = useCallback((configName) => {
        const config = developmentManager.getConfiguration(configName);
        setDevelopmentState(prev => ({
            ...prev,
            activeConfig: config
        }));
    }, []);

    // UI State Management
    const setActiveView = useCallback((view) => {
        setDevelopmentState(prev => ({
            ...prev,
            activeView: view
        }));
    }, []);

    const toggleSidebar = useCallback(() => {
        setDevelopmentState(prev => ({
            ...prev,
            sidebarCollapsed: !prev.sidebarCollapsed
        }));
    }, []);

    // Error Handling
    const clearError = useCallback(() => {
        setDevelopmentState(prev => ({
            ...prev,
            error: null
        }));
    }, []);

    return {
        // State
        developmentState,
        
        // Project Management
        createProject,
        updateProject,
        selectProject,
        
        // Code Editor
        openFile,
        updateCodeBuffer,
        saveCodeBuffer,
        searchInCode,
        findCodeSnippets,
        
        // Debugging
        getBreakpoints,
        toggleBreakpoint,
        getWatches,
        addWatch,
        removeWatch,
        
        // Version Control
        getVCSStatus,
        checkoutFile,
        checkinFile,
        getLatestVersion,
        
        // Database
        connectToDatabase,
        disconnectDatabase,
        selectDatabaseConnection,
        executeQuery,
        
        // Build Tools
        startBuild,
        getBuildStatus,
        
        // API Explorer
        searchAPI,
        getAPIClass,
        
        // Configuration
        updateConfiguration,
        saveConfiguration,
        selectConfiguration,
        
        // UI State
        setActiveView,
        toggleSidebar,
        
        // Utilities
        clearError,
        refreshData: loadInitialData
    };
};

export default useDevelopment;