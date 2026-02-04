/**
 * Windows Calculator Pro - Main Process
 * Enhanced scientific calculator with advanced mathematical functions
 */

const { PluginAPI, PermissionManager } = require('../../../src/types/plugin');

class CalculatorProPlugin {
    constructor() {
        this.api = null;
        this.calculator = new CalculatorEngine();
        this.history = [];
        this.memory = 0;
        this.currentCalculation = '';
    }

    async onLoad(api) {
        this.api = api;
        
        // Request necessary permissions
        await api.permissions.request(['storage', 'memory', 'mathematical-computations']);
        
        // Initialize calculator engine
        this.calculator.initialize();
        
        // Set up event listeners
        api.events.on('calculate', this.handleCalculation.bind(this));
        api.events.on('memory-store', this.handleMemoryStore.bind(this));
        api.events.on('memory-recall', this.handleMemoryRecall.bind(this));
        api.events.on('history-clear', this.handleHistoryClear.bind(this));
        
        return true;
    }

    async onEnable() {
        // Register calculator service
        this.api.services.register('calculator', {
            basic: (a, b, operator) => this.calculator.basic(a, b, operator),
            scientific: (value, func) => this.calculator.scientific(value, func),
            convert: (value, from, to) => this.calculator.convert(value, from, to),
            history: () => this.history.slice(-50),
            memory: () => this.memory,
            calculate: (expression) => this.calculator.safeEvaluate(expression)
        });
        
        // Register configuration
        this.api.config.register('calculator-pro', {
            defaultMode: 'scientific',
            precision: 10,
            angleUnit: 'degrees',
            historyEnabled: true,
            memoryEnabled: true
        });
        
        return true;
    }

    async onDisable() {
        // Save calculator state
        await this.api.storage.set('calculator-history', this.history);
        await this.api.storage.set('calculator-memory', this.memory);
        await this.api.storage.set('calculator-config', this.calculator.getConfig());
        
        // Unregister services
        this.api.services.unregister('calculator');
        
        return true;
    }

    handleCalculation(event) {
        const { expression, result } = event.data;
        
        // Add to history
        this.history.push({
            expression,
            result,
            timestamp: Date.now(),
            id: this.history.length + 1
        });
        
        // Keep history within limits
        if (this.history.length > 50) {
            this.history = this.history.slice(-50);
        }
        
        // Emit history update
        this.api.events.emit('calculator-history-updated', { history: this.history });
    }

    handleMemoryStore(event) {
        this.memory = event.data.value;
        this.api.events.emit('calculator-memory-updated', { memory: this.memory });
    }

    handleMemoryRecall(event) {
        this.api.events.emit('calculator-memory-recalled', { memory: this.memory });
    }

    handleHistoryClear(event) {
        this.history = [];
        this.api.events.emit('calculator-history-updated', { history: this.history });
    }

    async onUninstall() {
        // Clean up all stored data
        await this.api.storage.clear('calculator-history');
        await this.api.storage.clear('calculator-memory');
        await this.api.storage.clear('calculator-config');
        await this.api.storage.clear('calculator-settings');
        
        return true;
    }
}

class CalculatorEngine {
    initialize() {
        this.currentInput = '';
        this.previousInput = '';
        this.operator = null;
        this.waitingForOperand = false;
        this.display = '0';
    }

    basic(a, b, operator) {
        switch (operator) {
            case '+': return a + b;
            case '-': return a - b;
            case '*': return a * b;
            case '/': return b !== 0 ? a / b : 'Error';
            case '^': return Math.pow(a, b);
            case '%': return a % b;
            default: return null;
        }
    }

    scientific(value, func) {
        switch (func) {
            case 'sin': return Math.sin(value);
            case 'cos': return Math.cos(value);
            case 'tan': return Math.tan(value);
            case 'log': return Math.log10(value);
            case 'ln': return Math.log(value);
            case 'sqrt': return Math.sqrt(value);
            case 'square': return value * value;
            case 'factorial': return this.factorial(value);
            case 'inverse': return 1 / value;
            case 'pi': return Math.PI;
            case 'e': return Math.E;
            case 'abs': return Math.abs(value);
            case 'ceil': return Math.ceil(value);
            case 'floor': return Math.floor(value);
            default: return value;
        }
    }

    factorial(n) {
        if (n < 0 || !Number.isInteger(n)) return 'Error';
        if (n > 170) return 'Error (Too Large)';
        return n <= 1 ? 1 : n * this.factorial(n - 1);
    }

    convert(value, from, to) {
        // Unit conversion system
        const conversions = {
            'temperature': {
                'celsius': {
                    'fahrenheit': (v) => (v * 9/5) + 32,
                    'kelvin': (v) => v + 273.15
                },
                'fahrenheit': {
                    'celsius': (v) => (v - 32) * 5/9,
                    'kelvin': (v) => (v - 32) * 5/9 + 273.15
                },
                'kelvin': {
                    'celsius': (v) => v - 273.15,
                    'fahrenheit': (v) => (v - 273.15) * 9/5 + 32
                }
            },
            'length': {
                'meters': {
                    'feet': (v) => v * 3.28084,
                    'inches': (v) => v * 39.3701,
                    'yards': (v) => v * 1.09361
                },
                'feet': {
                    'meters': (v) => v / 3.28084,
                    'inches': (v) => v * 12,
                    'yards': (v) => v / 3
                }
            }
        };
        
        if (conversions[from.category] && 
            conversions[from.category][from.unit] && 
            conversions[from.category][from.unit][to.unit]) {
            return conversions[from.category][from.unit][to.unit](value);
        }
        return 'Conversion Error';
    }

    safeEvaluate(expression) {
        try {
            // Basic mathematical expression evaluation
            // In production, this would use a proper mathematical parser
            const sanitized = expression.replace(/[^0-9+\-*/().\s]/g, '');
            return Function(`"use strict"; return (${sanitized})`)();
        } catch (error) {
            return 'Mathematical Error';
        }
    }

    getConfig() {
        return {
            currentInput: this.currentInput,
            previousInput: this.previousInput,
            operator: this.operator,
            waitingForOperand: this.waitingForOperand,
            display: this.display
        };
    }
}

// Export plugin
module.exports = CalculatorProPlugin;