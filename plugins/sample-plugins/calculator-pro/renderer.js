/**
 * Windows Calculator Pro - Renderer Process
 * User interface for the enhanced scientific calculator
 */

const React = require('react');
const { useEffect, useState } = React;
const { PluginRenderer } = require('../../../src/types/plugin');

const CalculatorPro = () => {
    const [calculator, setCalculator] = useState(null);
    const [display, setDisplay] = useState('0');
    const [history, setHistory] = useState([]);
    const [memory, setMemory] = useState(0);
    const [mode, setMode] = useState('scientific');
    const [angleUnit, setAngleUnit] = useState('degrees');
    const [input, setInput] = useState('');
    const [previousInput, setPreviousInput] = useState('');
    const [operator, setOperator] = useState(null);
    const [waitingForOperand, setWaitingForOperand] = useState(false);

    const { PluginAPI } = require('../../../src/types/plugin');

    useEffect(() => {
        // Initialize calculator service
        const initCalculator = async () => {
            try {
                const api = await PluginAPI.getInstance();
                
                // Get calculator service
                const calculatorService = api.services.get('calculator');
                if (calculatorService) {
                    setCalculator(calculatorService);
                }
                
                // Set up event listeners
                api.events.on('calculator-history-updated', (event) => {
                    setHistory(event.data.history);
                });
                
                api.events.on('calculator-memory-updated', (event) => {
                    setMemory(event.data.memory);
                });
                
                // Load saved state
                const savedHistory = await api.storage.get('calculator-history');
                if (savedHistory) {
                    setHistory(savedHistory);
                }
                
                const savedMemory = await api.storage.get('calculator-memory');
                if (savedMemory !== null) {
                    setMemory(savedMemory);
                }
                
            } catch (error) {
                console.error('Failed to initialize calculator:', error);
            }
        };
        
        initCalculator();
        
        return () => {
            // Cleanup
        };
    }, []);

    const handleNumber = (num) => {
        if (waitingForOperand) {
            setDisplay(String(num));
            setWaitingForOperand(false);
        } else {
            setDisplay(display === '0' ? String(num) : display + num);
        }
    };

    const handleOperator = (nextOperator) => {
        const inputValue = parseFloat(display);

        if (previousInput === '') {
            setPreviousInput(display);
        } else if (operator) {
            const currentValue = previousInput || '0';
            const newValue = calculator.basic(parseFloat(currentValue), inputValue, operator);
            
            setDisplay(String(newValue));
            setPreviousInput(String(newValue));
        }

        setWaitingForOperand(true);
        setOperator(nextOperator);
    };

    const handleEquals = () => {
        const inputValue = parseFloat(display);

        if (previousInput !== '' && operator) {
            const newValue = calculator.basic(parseFloat(previousInput), inputValue, operator);
            
            // Add to history
            calculator.calculate(`${previousInput} ${operator} ${inputValue} = ${newValue}`);
            
            setDisplay(String(newValue));
            setPreviousInput('');
            setOperator(null);
            setWaitingForOperand(true);
        }
    };

    const handleClear = () => {
        setDisplay('0');
        setPreviousInput('');
        setOperator(null);
        setWaitingForOperand(false);
    };

    const handleClearAll = () => {
        setDisplay('0');
        setPreviousInput('');
        setOperator(null);
        setWaitingForOperand(false);
        if (calculator) {
            calculator.handleHistoryClear();
        }
    };

    const handleScientific = (func) => {
        const inputValue = parseFloat(display);
        const result = calculator.scientific(inputValue, func);
        
        if (func === 'pi') {
            setDisplay(Math.PI.toString());
        } else if (func === 'e') {
            setDisplay(Math.E.toString());
        } else {
            setDisplay(String(result));
        }
        
        setWaitingForOperand(true);
    };

    const handleMemory = (action) => {
        switch (action) {
            case 'store':
                calculator.memoryStore(parseFloat(display));
                break;
            case 'recall':
                calculator.memoryRecall();
                setDisplay(memory.toString());
                break;
            case 'add':
                calculator.memoryStore(parseFloat(display) + memory);
                break;
            case 'subtract':
                calculator.memoryStore(memory - parseFloat(display));
                break;
            case 'clear':
                calculator.memoryStore(0);
                break;
        }
    };

    const convertUnit = (value, from, to) => {
        const result = calculator.convert(value, from, to);
        setDisplay(String(result));
    };

    return (
        <div className="calculator-pro bg-gray-300 p-4 font-mono text-sm" style={{ fontFamily: 'MS Sans Serif, sans-serif' }}>
            {/* Display */}
            <div className="bg-black text-green-400 p-3 mb-4 font-mono text-right text-xl">
                {display}
            </div>
            
            {/* Mode Selector */}
            <div className="flex mb-4">
                <button 
                    className={`px-3 py-1 text-xs ${mode === 'basic' ? 'bg-blue-600 text-white' : 'bg-gray-400'}`}
                    onClick={() => setMode('basic')}
                >
                    Basic
                </button>
                <button 
                    className={`px-3 py-1 text-xs ${mode === 'scientific' ? 'bg-blue-600 text-white' : 'bg-gray-400'} ml-1`}
                    onClick={() => setMode('scientific')}
                >
                    Scientific
                </button>
                <button 
                    className={`px-3 py-1 text-xs ${mode === 'converter' ? 'bg-blue-600 text-white' : 'bg-gray-400'} ml-1`}
                    onClick={() => setMode('converter')}
                >
                    Converter
                </button>
            </div>
            
            {/* Memory and History Panel */}
            <div className="flex gap-2 mb-4">
                <div className="bg-gray-400 p-2 border-2 border-inset text-xs flex-1">
                    <div className="font-bold">Memory: {memory.toFixed(4)}</div>
                    <div className="flex gap-1 mt-1">
                        <button className="px-2 py-1 bg-gray-300 border-2 border-outset text-xs" onClick={() => handleMemory('recall')}>MR</button>
                        <button className="px-2 py-1 bg-gray-300 border-2 border-outset text-xs" onClick={() => handleMemory('store')}>MS</button>
                        <button className="px-2 py-1 bg-gray-300 border-2 border-outset text-xs" onClick={() => handleMemory('add')}>M+</button>
                        <button className="px-2 py-1 bg-gray-300 border-2 border-outset text-xs" onClick={() => handleMemory('clear')}>MC</button>
                    </div>
                </div>
            </div>
            
            {/* History Panel */}
            {history.length > 0 && (
                <div className="bg-gray-200 p-2 border-2 border-inset mb-4 h-20 overflow-y-auto">
                    <div className="text-xs font-bold">History:</div>
                    {history.slice(-5).map((item, index) => (
                        <div key={index} className="text-xs">{item.expression} = {item.result}</div>
                    ))}
                </div>
            )}
            
            {/* Calculator Buttons */}
            <div className="grid grid-cols-5 gap-1">
                {/* Scientific Functions */}
                {mode === 'scientific' && (
                    <>
                        <button className="bg-gray-400 p-2 border-2 border-outset text-xs" onClick={() => handleScientific('sin')}>sin</button>
                        <button className="bg-gray-400 p-2 border-2 border-outset text-xs" onClick={() => handleScientific('cos')}>cos</button>
                        <button className="bg-gray-400 p-2 border-2 border-outset text-xs" onClick={() => handleScientific('tan')}>tan</button>
                        <button className="bg-gray-400 p-2 border-2 border-outset text-xs" onClick={() => handleScientific('log')}>log</button>
                        <button className="bg-gray-400 p-2 border-2 border-outset text-xs" onClick={() => handleScientific('ln')}>ln</button>
                        <button className="bg-gray-400 p-2 border-2 border-outset text-xs" onClick={() => handleScientific('sqrt')}>√</button>
                        <button className="bg-gray-400 p-2 border-2 border-outset text-xs" onClick={() => handleScientific('square')}>x²</button>
                        <button className="bg-gray-400 p-2 border-2 border-outset text-xs" onClick={() => handleScientific('inverse')}>1/x</button>
                        <button className="bg-gray-400 p-2 border-2 border-outset text-xs" onClick={() => handleScientific('pi')}>π</button>
                        <button className="bg-gray-400 p-2 border-2 border-outset text-xs" onClick={() => handleScientific('e')}>e</button>
                    </>
                )}
                
                {/* Basic Functions Row 1 */}
                <button className="bg-red-600 text-white p-2 border-2 border-outset" onClick={handleClear}>C</button>
                <button className="bg-orange-500 text-white p-2 border-2 border-outset" onClick={handleClearAll}>CE</button>
                <button className="bg-orange-500 text-white p-2 border-2 border-outset" onClick={() => handleOperator('^')}>x^y</button>
                <button className="bg-orange-500 text-white p-2 border-2 border-outset" onClick={() => handleOperator('/')}>/</button>
                <button className="bg-orange-500 text-white p-2 border-2 border-outset" onClick={() => handleOperator('*')}>×</button>
                
                {/* Numbers Row 1 */}
                <button className="bg-gray-300 p-2 border-2 border-outset" onClick={() => handleNumber(7)}>7</button>
                <button className="bg-gray-300 p-2 border-2 border-outset" onClick={() => handleNumber(8)}>8</button>
                <button className="bg-gray-300 p-2 border-2 border-outset" onClick={() => handleNumber(9)}>9</button>
                <button className="bg-orange-500 text-white p-2 border-2 border-outset" onClick={() => handleOperator('-')}>-</button>
                <button className="bg-orange-500 text-white p-2 border-2 border-outset" onClick={() => handleOperator('+')} disabled>+</button>
                
                {/* Numbers Row 2 */}
                <button className="bg-gray-300 p-2 border-2 border-outset" onClick={() => handleNumber(4)}>4</button>
                <button className="bg-gray-300 p-2 border-2 border-outset" onClick={() => handleNumber(5)}>5</button>
                <button className="bg-gray-300 p-2 border-2 border-outset" onClick={() => handleNumber(6)}>6</button>
                <button className="bg-orange-500 text-white p-2 border-2 border-outset" onClick={handleEquals}>=</button>
                <button className="bg-gray-400 p-2 border-2 border-outset text-xs" onClick={() => handleScientific('factorial')}>n!</button>
                
                {/* Numbers Row 3 */}
                <button className="bg-gray-300 p-2 border-2 border-outset" onClick={() => handleNumber(1)}>1</button>
                <button className="bg-gray-300 p-2 border-2 border-outset" onClick={() => handleNumber(2)}>2</button>
                <button className="bg-gray-300 p-2 border-2 border-outset" onClick={() => handleNumber(3)}>3</button>
                <button className="bg-gray-400 p-2 border-2 border-outset text-xs" onClick={() => handleScientific('abs')}>|x|</button>
                <button className="bg-gray-400 p-2 border-2 border-outset text-xs" onClick={() => handleScientific('floor')}>⌊x⌋</button>
                
                {/* Bottom Row */}
                <button className="bg-gray-300 p-2 border-2 border-outset col-span-2" onClick={() => handleNumber(0)}>0</button>
                <button className="bg-gray-300 p-2 border-2 border-outset" onClick={() => setDisplay(display + '.')}>.</button>
                <button className="bg-orange-500 text-white p-2 border-2 border-outset" onClick={() => handleOperator('+')}>+</button>
                <button className="bg-gray-400 p-2 border-2 border-outset text-xs" onClick={() => handleScientific('ceil')}>⌈x⌉</button>
            </div>
        </div>
    );
};

module.exports = CalculatorPro;