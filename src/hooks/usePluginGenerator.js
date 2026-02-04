/**
 * React hook for dynamic plugin generation
 * Manages the state and operations for importing GitHub repositories and web applications as plugins
 */

import { useState, useCallback } from 'react';
import PluginGeneratorService from '../services/pluginGenerator';

export const usePluginGenerator = () => {
    const [isGenerating, setIsGenerating] = useState(false);
    const [generationProgress, setGenerationProgress] = useState(0);
    const [generationStatus, setGenerationStatus] = useState('');
    const [generatedPlugin, setGeneratedPlugin] = useState(null);
    const [error, setError] = useState(null);
    const [history, setHistory] = useState([]);

    const pluginGenerator = new PluginGeneratorService();

    /**
     * Generate a plugin from a URL
     */
    const generatePlugin = useCallback(async (url, options = {}) => {
        setIsGenerating(true);
        setError(null);
        setGeneratedPlugin(null);
        setGenerationProgress(0);
        setGenerationStatus('Analyzing source...');

        try {
            // Step 1: Analyze the source
            setGenerationProgress(10);
            const analysis = await pluginGenerator.analyzeSource(url);
            setGenerationStatus('Source analysis complete');

            // Step 2: Create the plugin
            setGenerationProgress(30);
            setGenerationStatus('Generating plugin structure...');
            const pluginResult = await pluginGenerator.createPluginFromAnalysis(analysis, options);
            setGenerationProgress(60);
            setGenerationStatus('Creating Windows 97 interface...');

            // Step 3: Generate components
            setGenerationProgress(80);
            await pluginGenerator.generatePluginComponent(pluginResult.plugin, analysis);
            setGenerationProgress(90);
            setGenerationStatus('Finalizing plugin...');

            // Step 4: Complete
            setGenerationProgress(100);
            setGenerationStatus('Plugin generation complete!');

            const finalPlugin = pluginResult.plugin;
            finalPlugin.source = {
                originalUrl: url,
                analysis: analysis,
                generatedAt: new Date().toISOString()
            };

            setGeneratedPlugin(finalPlugin);
            setGenerationStatus(`Successfully created ${finalPlugin.name} plugin!`);

            // Add to history
            setHistory(prev => [
                {
                    url: url,
                    plugin: finalPlugin,
                    timestamp: new Date().toISOString(),
                    success: true
                },
                ...prev.slice(0, 9) // Keep last 10 entries
            ]);

            return {
                success: true,
                plugin: finalPlugin,
                message: `Plugin "${finalPlugin.name}" has been successfully created!`
            };

        } catch (err) {
            const errorMessage = err.message || 'Unknown error occurred';
            setError(errorMessage);
            setGenerationStatus(`Error: ${errorMessage}`);

            // Add failed attempt to history
            setHistory(prev => [
                {
                    url: url,
                    error: errorMessage,
                    timestamp: new Date().toISOString(),
                    success: false
                },
                ...prev.slice(0, 9)
            ]);

            return {
                success: false,
                error: errorMessage,
                message: `Failed to generate plugin: ${errorMessage}`
            };
        } finally {
            setIsGenerating(false);
        }
    }, [pluginGenerator]);

    /**
     * Validate URL format
     */
    const validateUrl = useCallback((url) => {
        if (!url || typeof url !== 'string') {
            return { valid: false, message: 'Please enter a valid URL' };
        }

        try {
            new URL(url);
        } catch {
            return { valid: false, message: 'Please enter a valid URL format' };
        }

        if (url.includes('github.com') || pluginGenerator.isWebApplication(url)) {
            return { valid: true, message: 'Valid URL format' };
        }

        return { 
            valid: false, 
            message: 'Only GitHub repositories and web applications are supported' 
        };
    }, [pluginGenerator]);

    /**
     * Get source type from URL
     */
    const getSourceType = useCallback((url) => {
        if (pluginGenerator.isGitHubURL(url)) {
            return 'GitHub Repository';
        } else if (pluginGenerator.isWebApplication(url)) {
            return 'Web Application';
        }
        return 'Unknown';
    }, [pluginGenerator]);

    /**
     * Clear current generation state
     */
    const clearGeneration = useCallback(() => {
        setIsGenerating(false);
        setGenerationProgress(0);
        setGenerationStatus('');
        setGeneratedPlugin(null);
        setError(null);
    }, []);

    /**
     * Clear generation history
     */
    const clearHistory = useCallback(() => {
        setHistory([]);
    }, []);

    /**
     * Install the generated plugin
     */
    const installPlugin = useCallback((plugin) => {
        try {
            // Save plugin to local storage or send to plugin manager
            const plugins = JSON.parse(localStorage.getItem('windows97_custom_plugins') || '[]');
            
            // Check if plugin already exists
            const existingIndex = plugins.findIndex(p => p.id === plugin.id);
            if (existingIndex >= 0) {
                plugins[existingIndex] = plugin;
            } else {
                plugins.push(plugin);
            }
            
            localStorage.setItem('windows97_custom_plugins', JSON.stringify(plugins));
            
            return {
                success: true,
                message: `Plugin "${plugin.name}" has been installed successfully!`
            };
        } catch (err) {
            return {
                success: false,
                error: err.message,
                message: `Failed to install plugin: ${err.message}`
            };
        }
    }, []);

    /**
     * Uninstall a plugin
     */
    const uninstallPlugin = useCallback((pluginId) => {
        try {
            const plugins = JSON.parse(localStorage.getItem('windows97_custom_plugins') || '[]');
            const filteredPlugins = plugins.filter(p => p.id !== pluginId);
            
            localStorage.setItem('windows97_custom_plugins', JSON.stringify(filteredPlugins));
            
            return {
                success: true,
                message: 'Plugin has been uninstalled successfully!'
            };
        } catch (err) {
            return {
                success: false,
                error: err.message,
                message: `Failed to uninstall plugin: ${err.message}`
            };
        }
    }, []);

    /**
     * Get all installed custom plugins
     */
    const getInstalledPlugins = useCallback(() => {
        try {
            return JSON.parse(localStorage.getItem('windows97_custom_plugins') || '[]');
        } catch {
            return [];
        }
    }, []);

    /**
     * Get plugin by ID
     */
    const getPluginById = useCallback((pluginId) => {
        const plugins = getInstalledPlugins();
        return plugins.find(p => p.id === pluginId) || null;
    }, [getInstalledPlugins]);

    return {
        // State
        isGenerating,
        generationProgress,
        generationStatus,
        generatedPlugin,
        error,
        history,

        // Methods
        generatePlugin,
        validateUrl,
        getSourceType,
        clearGeneration,
        clearHistory,
        installPlugin,
        uninstallPlugin,
        getInstalledPlugins,
        getPluginById
    };
};