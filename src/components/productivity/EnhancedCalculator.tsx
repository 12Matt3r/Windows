import React, { useState, useEffect, useRef } from 'react';
import { useThemeStore } from '../../store/themeStore';
import { Calculator, History, Trash2, Download, Copy, RotateCcw, HardDrive, ClipboardCopy } from 'lucide-react';

interface CalculationHistory {
  id: string;
  expression: string;
  result: string;
  timestamp: string;
  isFavorite: boolean;
}

interface MemoryValue {
  value: string;
  isStored: boolean;
}

const EnhancedCalculator: React.FC = () => {
  const { theme } = useThemeStore();
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [isNewNumber, setIsNewNumber] = useState(true);
  const [operation, setOperation] = useState<string | null>(null);
  const [previousValue, setPreviousValue] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<CalculationHistory[]>([]);
  const [memory, setMemory] = useState<MemoryValue>({ value: '0', isStored: false });
  const [angleMode, setAngleMode] = useState<'DEG' | 'RAD'>('DEG');
  const [mode, setMode] = useState<'basic' | 'scientific'>('basic');
  const [lastAnswer, setLastAnswer] = useState<string>('0');
  const [showMemoryPanel, setShowMemoryPanel] = useState(false);
  const displayRef = useRef<HTMLInputElement>(null);

  // Scientific functions
  const scientificFunctions = {
    sin: (x: number) => angleMode === 'DEG' ? Math.sin(x * Math.PI / 180) : Math.sin(x),
    cos: (x: number) => angleMode === 'DEG' ? Math.cos(x * Math.PI / 180) : Math.cos(x),
    tan: (x: number) => angleMode === 'DEG' ? Math.tan(x * Math.PI / 180) : Math.tan(x),
    log: (x: number) => Math.log10(x),
    ln: (x: number) => Math.log(x),
    sqrt: (x: number) => Math.sqrt(x),
    cbrt: (x: number) => Math.cbrt(x),
    square: (x: number) => x * x,
    cube: (x: number) => x * x * x,
    factorial: (x: number) => {
      if (x < 0 || x !== Math.floor(x)) return NaN;
      if (x === 0 || x === 1) return 1;
      let result = 1;
      for (let i = 2; i <= x; i++) {
        result *= i;
      }
      return result;
    },
    reciprocal: (x: number) => 1 / x,
    percent: (x: number) => x / 100,
    exp: (x: number) => Math.exp(x),
    pow: (base: number, exponent: number) => Math.pow(base, exponent),
    mod: (a: number, b: number) => a % b
  };

  // Load history and memory from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('calculatorHistory');
    const savedMemory = localStorage.getItem('calculatorMemory');
    
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
    if (savedMemory) {
      setMemory(JSON.parse(savedMemory));
    }
  }, []);

  // Save history and memory to localStorage
  useEffect(() => {
    localStorage.setItem('calculatorHistory', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('calculatorMemory', JSON.stringify(memory));
  }, [memory]);

  const addToHistory = (expression: string, result: string) => {
    const newEntry: CalculationHistory = {
      id: Date.now().toString(),
      expression,
      result,
      timestamp: new Date().toLocaleString(),
      isFavorite: false
    };
    setHistory(prev => [newEntry, ...prev.slice(0, 49)]); // Keep last 50 entries
  };

  const evaluateExpression = (expr: string): number => {
    try {
      // Replace scientific functions with JavaScript equivalents
      let processedExpr = expr
        .replace(/sin\(/g, 'Math.sin(')
        .replace(/cos\(/g, 'Math.cos(')
        .replace(/tan\(/g, 'Math.tan(')
        .replace(/log\(/g, 'Math.log10(')
        .replace(/ln\(/g, 'Math.log(')
        .replace(/sqrt\(/g, 'Math.sqrt(')
        .replace(/π/g, 'Math.PI')
        .replace(/e/g, 'Math.E')
        .replace(/×/g, '*')
        .replace(/÷/g, '/');

      // Handle factorial
      processedExpr = processedExpr.replace(/(\d+)!/g, 'factorial($1)');
      
      // Evaluate the expression
      const result = Function('"use strict"; return (' + processedExpr + ')')();
      
      if (!isFinite(result)) {
        throw new Error('Invalid operation');
      }
      
      return result;
    } catch (error) {
      throw new Error('Invalid expression');
    }
  };

  const formatNumber = (num: number): string => {
    if (!isFinite(num)) return 'Error';
    if (Math.abs(num) < 1e-10) return '0';
    if (Math.abs(num) >= 1e15) return num.toExponential(6);
    if (Math.abs(num) >= 1e9) return num.toExponential(3);
    if (num === Math.floor(num)) return num.toString();
    return parseFloat(num.toFixed(10)).toString();
  };

  const handleNumber = (num: string) => {
    if (isNewNumber) {
      setDisplay(num);
      setIsNewNumber(false);
    } else {
      setDisplay(display === '0' ? num : display + num);
    }
  };

  const handleOperation = (op: string) => {
    if (operation && !isNewNumber) {
      calculateResult();
    }
    
    setOperation(op);
    setPreviousValue(display);
    setIsNewNumber(true);
    setExpression(`${display} ${op}`);
  };

  const handleScientificFunction = (func: string, value?: number) => {
    const currentValue = parseFloat(display);
    
    try {
      let result: number;
      
      if (func === 'pow') {
        result = Math.pow(currentValue, 2); // Default to square
      } else if (func === 'mod') {
        result = currentValue % 10; // Default mod 10
      } else {
        result = scientificFunctions[func as keyof typeof scientificFunctions](currentValue);
      }
      
      const formattedResult = formatNumber(result);
      setDisplay(formattedResult);
      setExpression(`${func}(${display})`);
      setLastAnswer(formattedResult);
      setIsNewNumber(true);
      addToHistory(`${func}(${display})`, formattedResult);
    } catch (error) {
      setDisplay('Error');
      setIsNewNumber(true);
    }
  };

  const calculateResult = () => {
    if (!operation || !previousValue) return;
    
    try {
      const prev = parseFloat(previousValue);
      const current = parseFloat(display);
      let result: number;
      
      switch (operation) {
        case '+':
          result = prev + current;
          break;
        case '-':
          result = prev - current;
          break;
        case '×':
          result = prev * current;
          break;
        case '÷':
          if (current === 0) {
            setDisplay('Error');
            return;
          }
          result = prev / current;
          break;
        case '^':
          result = Math.pow(prev, current);
          break;
        default:
          return;
      }
      
      const formattedResult = formatNumber(result);
      setDisplay(formattedResult);
      setLastAnswer(formattedResult);
      addToHistory(`${previousValue} ${operation} ${display}`, formattedResult);
      setOperation(null);
      setPreviousValue(null);
      setIsNewNumber(true);
      setExpression('');
    } catch (error) {
      setDisplay('Error');
      setOperation(null);
      setPreviousValue(null);
      setIsNewNumber(true);
    }
  };

  const handleEqual = () => {
    if (operation) {
      calculateResult();
    } else if (expression) {
      try {
        const result = evaluateExpression(expression);
        const formattedResult = formatNumber(result);
        setDisplay(formattedResult);
        setLastAnswer(formattedResult);
        addToHistory(expression, formattedResult);
        setExpression('');
        setIsNewNumber(true);
      } catch (error) {
        setDisplay('Error');
        setExpression('');
        setIsNewNumber(true);
      }
    }
  };

  const handleClear = () => {
    setDisplay('0');
    setExpression('');
    setOperation(null);
    setPreviousValue(null);
    setIsNewNumber(true);
  };

  const handleBackspace = () => {
    if (display.length > 1) {
      setDisplay(display.slice(0, -1));
    } else {
      setDisplay('0');
    }
  };

  const handleDecimal = () => {
    if (isNewNumber) {
      setDisplay('0.');
      setIsNewNumber(false);
    } else if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  const handleSign = () => {
    if (display !== '0' && display !== 'Error') {
      setDisplay(display.startsWith('-') ? display.slice(1) : '-' + display);
    }
  };

  const handleMemory = (action: 'MC' | 'MR' | 'MS' | 'M+') => {
    const currentValue = parseFloat(display);
    
    switch (action) {
      case 'MC':
        setMemory({ value: '0', isStored: false });
        break;
      case 'MR':
        setDisplay(memory.value);
        setIsNewNumber(true);
        break;
      case 'MS':
        setMemory({ value: display, isStored: true });
        break;
      case 'M+':
        const newValue = formatNumber(parseFloat(memory.value) + currentValue);
        setMemory({ value: newValue, isStored: true });
        break;
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const exportHistory = () => {
    const historyText = history.map(entry => 
      `${entry.timestamp}: ${entry.expression} = ${entry.result}`
    ).join('\n');
    
    const blob = new Blob([historyText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `calculator_history_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleHistoryFavorite = (id: string) => {
    setHistory(prev => prev.map(entry => 
      entry.id === id ? { ...entry, isFavorite: !entry.isFavorite } : entry
    ));
  };

  const clearHistory = () => {
    if (window.confirm('Are you sure you want to clear the calculation history?')) {
      setHistory([]);
    }
  };

  return (
    <div className={`fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4`}>
      <div className={`${theme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'} 
                      border rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden`}>
        
        {/* Header */}
        <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'} 
                        border-b p-4 flex items-center justify-between`}>
          <div className="flex items-center gap-2">
            <Calculator className="w-6 h-6 text-blue-500" />
            <h2 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Enhanced Calculator
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as any)}
              className={`px-3 py-1 border rounded text-sm ${
                theme === 'dark' 
                  ? 'bg-gray-800 border-gray-600 text-white' 
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            >
              <option value="basic">Basic</option>
              <option value="scientific">Scientific</option>
            </select>
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-sm"
            >
              <History className="w-4 h-4" />
              History
            </button>
            <button
              onClick={() => setShowMemoryPanel(!showMemoryPanel)}
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded text-sm"
            >
              <HardDrive className="w-4 h-4" />
              Memory
            </button>
            <button
              onClick={() => window.close()}
              className="p-1 hover:bg-gray-600 rounded"
            >
              ×
            </button>
          </div>
        </div>

        <div className="flex h-[calc(90vh-80px)]">
          {/* Calculator */}
          <div className="flex-1 p-6">
            {/* Display */}
            <div className={`mb-4 p-4 border rounded-lg ${
              theme === 'dark' ? 'bg-gray-800 border-gray-600' : 'bg-gray-100 border-gray-300'
            }`}>
              {expression && (
                <div className={`text-sm mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  {expression}
                </div>
              )}
              <div className="flex items-center justify-between">
                <input
                  ref={displayRef}
                  type="text"
                  value={display}
                  readOnly
                  className={`text-3xl font-mono text-right bg-transparent border-none outline-none flex-1 ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}
                />
                <div className="flex items-center gap-2 ml-4">
                  {memory.isStored && (
                    <div className="w-3 h-3 bg-green-500 rounded-full" title="Memory stored" />
                  )}
                  <button
                    onClick={() => copyToClipboard(display)}
                    className={`p-2 rounded ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}`}
                    title="Copy result"
                  >
                    <ClipboardCopy className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Mode Controls */}
            {mode === 'scientific' && (
              <div className={`mb-4 p-3 border rounded-lg ${
                theme === 'dark' ? 'bg-gray-800 border-gray-600' : 'bg-gray-50 border-gray-300'
              }`}>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      Angle:
                    </span>
                    <button
                      onClick={() => setAngleMode('DEG')}
                      className={`px-3 py-1 rounded text-sm ${
                        angleMode === 'DEG' 
                          ? 'bg-blue-600 text-white' 
                          : theme === 'dark' 
                            ? 'bg-gray-700 text-gray-300' 
                            : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      DEG
                    </button>
                    <button
                      onClick={() => setAngleMode('RAD')}
                      className={`px-3 py-1 rounded text-sm ${
                        angleMode === 'RAD' 
                          ? 'bg-blue-600 text-white' 
                          : theme === 'dark' 
                            ? 'bg-gray-700 text-gray-300' 
                            : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      RAD
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Memory Panel */}
            {showMemoryPanel && (
              <div className={`mb-4 p-3 border rounded-lg ${
                theme === 'dark' ? 'bg-gray-800 border-gray-600' : 'bg-gray-50 border-gray-300'
              }`}>
                <h3 className={`text-sm font-semibold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Memory
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleMemory('MC')}
                    className={`px-2 py-1 text-xs rounded ${theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'}`}
                  >
                    MC
                  </button>
                  <button
                    onClick={() => handleMemory('MR')}
                    className={`px-2 py-1 text-xs rounded ${theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'}`}
                  >
                    MR
                  </button>
                  <button
                    onClick={() => handleMemory('MS')}
                    className={`px-2 py-1 text-xs rounded ${theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'}`}
                  >
                    MS
                  </button>
                  <button
                    onClick={() => handleMemory('M+')}
                    className={`px-2 py-1 text-xs rounded ${theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'}`}
                  >
                    M+
                  </button>
                  <span className={`text-sm ml-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    {memory.value}
                  </span>
                </div>
              </div>
            )}

            {/* Scientific Functions */}
            {mode === 'scientific' && (
              <div className={`mb-4 grid grid-cols-6 gap-2 ${theme === 'dark' ? 'bg-gray-800 p-3 rounded-lg border border-gray-600' : 'bg-gray-50 p-3 rounded-lg border border-gray-300'}`}>
                {[
                  { label: 'sin', func: 'sin' },
                  { label: 'cos', func: 'cos' },
                  { label: 'tan', func: 'tan' },
                  { label: 'log', func: 'log' },
                  { label: 'ln', func: 'ln' },
                  { label: '√', func: 'sqrt' },
                  { label: 'x²', func: 'square' },
                  { label: 'x³', func: 'cube' },
                  { label: 'xʸ', func: 'pow' },
                  { label: 'π', value: 'π' },
                  { label: 'e', value: 'e' },
                  { label: '1/x', func: 'reciprocal' }
                ].map((btn) => (
                  <button
                    key={btn.label}
                    onClick={() => {
                      if (btn.value) {
                        handleNumber(btn.value);
                      } else {
                        handleScientificFunction(btn.func);
                      }
                    }}
                    className={`p-2 text-sm rounded transition-colors ${
                      theme === 'dark' 
                        ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' 
                        : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-300'
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            )}

            {/* Main Calculator Buttons */}
            <div className="grid grid-cols-4 gap-3">
              {/* Row 1 */}
              <button
                onClick={handleClear}
                className={`p-4 rounded font-semibold ${
                  theme === 'dark' 
                    ? 'bg-red-600 hover:bg-red-700 text-white' 
                    : 'bg-red-500 hover:bg-red-600 text-white'
                }`}
              >
                C
              </button>
              <button
                onClick={handleBackspace}
                className={`p-4 rounded font-semibold ${
                  theme === 'dark' 
                    ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                    : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }`}
              >
                ⌫
              </button>
              <button
                onClick={() => handleScientificFunction('percent')}
                className={`p-4 rounded font-semibold ${
                  theme === 'dark' 
                    ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                    : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }`}
              >
                %
              </button>
              <button
                onClick={() => handleOperation('÷')}
                className={`p-4 rounded font-semibold ${
                  operation === '÷' 
                    ? 'bg-blue-600 text-white' 
                    : theme === 'dark' 
                      ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }`}
              >
                ÷
              </button>

              {/* Row 2 */}
              <button
                onClick={() => handleNumber('7')}
                className={`p-4 rounded font-semibold ${
                  theme === 'dark' 
                    ? 'bg-gray-800 hover:bg-gray-700 text-white' 
                    : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-300'
                }`}
              >
                7
              </button>
              <button
                onClick={() => handleNumber('8')}
                className={`p-4 rounded font-semibold ${
                  theme === 'dark' 
                    ? 'bg-gray-800 hover:bg-gray-700 text-white' 
                    : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-300'
                }`}
              >
                8
              </button>
              <button
                onClick={() => handleNumber('9')}
                className={`p-4 rounded font-semibold ${
                  theme === 'dark' 
                    ? 'bg-gray-800 hover:bg-gray-700 text-white' 
                    : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-300'
                }`}
              >
                9
              </button>
              <button
                onClick={() => handleOperation('×')}
                className={`p-4 rounded font-semibold ${
                  operation === '×' 
                    ? 'bg-blue-600 text-white' 
                    : theme === 'dark' 
                      ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }`}
              >
                ×
              </button>

              {/* Row 3 */}
              <button
                onClick={() => handleNumber('4')}
                className={`p-4 rounded font-semibold ${
                  theme === 'dark' 
                    ? 'bg-gray-800 hover:bg-gray-700 text-white' 
                    : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-300'
                }`}
              >
                4
              </button>
              <button
                onClick={() => handleNumber('5')}
                className={`p-4 rounded font-semibold ${
                  theme === 'dark' 
                    ? 'bg-gray-800 hover:bg-gray-700 text-white' 
                    : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-300'
                }`}
              >
                5
              </button>
              <button
                onClick={() => handleNumber('6')}
                className={`p-4 rounded font-semibold ${
                  theme === 'dark' 
                    ? 'bg-gray-800 hover:bg-gray-700 text-white' 
                    : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-300'
                }`}
              >
                6
              </button>
              <button
                onClick={() => handleOperation('-')}
                className={`p-4 rounded font-semibold ${
                  operation === '-' 
                    ? 'bg-blue-600 text-white' 
                    : theme === 'dark' 
                      ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }`}
              >
                -
              </button>

              {/* Row 4 */}
              <button
                onClick={() => handleNumber('1')}
                className={`p-4 rounded font-semibold ${
                  theme === 'dark' 
                    ? 'bg-gray-800 hover:bg-gray-700 text-white' 
                    : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-300'
                }`}
              >
                1
              </button>
              <button
                onClick={() => handleNumber('2')}
                className={`p-4 rounded font-semibold ${
                  theme === 'dark' 
                    ? 'bg-gray-800 hover:bg-gray-700 text-white' 
                    : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-300'
                }`}
              >
                2
              </button>
              <button
                onClick={() => handleNumber('3')}
                className={`p-4 rounded font-semibold ${
                  theme === 'dark' 
                    ? 'bg-gray-800 hover:bg-gray-700 text-white' 
                    : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-300'
                }`}
              >
                3
              </button>
              <button
                onClick={() => handleOperation('+')}
                className={`p-4 rounded font-semibold ${
                  operation === '+' 
                    ? 'bg-blue-600 text-white' 
                    : theme === 'dark' 
                      ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }`}
              >
                +
              </button>

              {/* Row 5 */}
              <button
                onClick={handleSign}
                className={`p-4 rounded font-semibold ${
                  theme === 'dark' 
                    ? 'bg-gray-800 hover:bg-gray-700 text-white' 
                    : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-300'
                }`}
              >
                ±
              </button>
              <button
                onClick={() => handleNumber('0')}
                className={`p-4 rounded font-semibold ${
                  theme === 'dark' 
                    ? 'bg-gray-800 hover:bg-gray-700 text-white' 
                    : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-300'
                }`}
              >
                0
              </button>
              <button
                onClick={handleDecimal}
                className={`p-4 rounded font-semibold ${
                  theme === 'dark' 
                    ? 'bg-gray-800 hover:bg-gray-700 text-white' 
                    : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-300'
                }`}
              >
                .
              </button>
              <button
                onClick={handleEqual}
                className={`p-4 rounded font-semibold ${
                  theme === 'dark' 
                    ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                    : 'bg-blue-500 hover:bg-blue-600 text-white'
                }`}
              >
                =
              </button>
            </div>
          </div>

          {/* History Panel */}
          {showHistory && (
            <div className={`w-80 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'} 
                           border-l p-4 overflow-y-auto`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  History
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={exportHistory}
                    className={`p-2 rounded ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}`}
                    title="Export history"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={clearHistory}
                    className={`p-2 rounded text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20`}
                    title="Clear history"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {history.length === 0 ? (
                <div className="text-center py-8">
                  <History className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    No calculations yet
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {history.map(entry => (
                    <div
                      key={entry.id}
                      className={`p-3 rounded border cursor-pointer transition-colors ${
                        theme === 'dark' 
                          ? 'bg-gray-700 border-gray-600 hover:bg-gray-600' 
                          : 'bg-white border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-1">
                        <div className="flex-1">
                          <div className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                            {entry.expression}
                          </div>
                          <div className={`font-mono font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                            = {entry.result}
                          </div>
                        </div>
                        <button
                          onClick={() => toggleHistoryFavorite(entry.id)}
                          className={`p-1 rounded ${
                            entry.isFavorite 
                              ? 'text-yellow-500' 
                              : theme === 'dark' 
                                ? 'text-gray-400 hover:text-gray-300' 
                                : 'text-gray-500 hover:text-gray-700'
                          }`}
                        >
                          ★
                        </button>
                      </div>
                      <div className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        {entry.timestamp}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EnhancedCalculator;