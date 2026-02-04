import React, { useState, useEffect } from 'react';

const DebuggerPanel = ({ 
    debugSession = null,
    breakpoints = {},
    watches = [],
    callStack = [],
    onToggleBreakpoint,
    onAddWatch,
    onRemoveWatch,
    onStep,
    onRun,
    onPause,
    onStop 
}) => {
    const [activeTab, setActiveTab] = useState('watches');
    const [newWatchExpression, setNewWatchExpression] = useState('');
    const [debugStatus, setDebugStatus] = useState('stopped');
    const [currentLine, setCurrentLine] = useState(1);
    const [exceptionInfo, setExceptionInfo] = useState(null);

    const tabs = [
        { id: 'watches', label: 'Watch', icon: '👁' },
        { id: 'callstack', label: 'Call Stack', icon: '📞' },
        { id: 'breakpoints', label: 'Breakpoints', icon: '⏸' },
        { id: 'locals', label: 'Locals', icon: '📁' },
        { id: 'memory', label: 'Memory', icon: '🧠' }
    ];

    // Simulate debug session updates
    useEffect(() => {
        if (debugSession) {
            setDebugStatus(debugSession.status || 'stopped');
            setCurrentLine(debugSession.currentLine || 1);
            
            if (debugSession.exception) {
                setExceptionInfo({
                    message: debugSession.exception.message,
                    line: debugSession.exception.line,
                    file: debugSession.exception.file
                });
            }
        }
    }, [debugSession]);

    const handleAddWatch = () => {
        if (newWatchExpression.trim()) {
            onAddWatch && onAddWatch(newWatchExpression.trim());
            setNewWatchExpression('');
        }
    };

    const handleStepInto = () => {
        onStep && onStep('into');
    };

    const handleStepOver = () => {
        onStep && onStep('over');
    };

    const handleStepOut = () => {
        onStep && onStep('out');
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'running': return '#008000';
            case 'paused': return '#ff8000';
            case 'stopped': return '#800000';
            case 'error': return '#ff0000';
            default: return '#808080';
        }
    };

    // Sample data for demonstration
    const sampleCallStack = [
        { function: 'App.render', file: 'App.jsx', line: 42 },
        { function: 'Desktop.updateState', file: 'Desktop.tsx', line: 156 },
        { function: 'SystemManager.getPerformanceMetrics', file: 'systemManager.js', line: 89 }
    ];

    const sampleLocals = [
        { name: 'isActive', value: 'true', type: 'boolean' },
        { name: 'applications', value: 'Array(29)', type: 'object' },
        { name: 'selectedApp', value: '"SystemMonitor"', type: 'string' },
        { name: 'performanceData', value: '{...}', type: 'object' }
    ];

    return (
        <div className="debugger-panel" style={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#c0c0c0',
            fontFamily: 'Tahoma, sans-serif',
            fontSize: '8pt'
        }}>
            {/* Debug Toolbar */}
            <div className="debug-toolbar" style={{
                padding: '4px',
                backgroundColor: '#c0c0c0',
                borderBottom: '2px outset #c0c0c0',
                display: 'flex',
                gap: '4px',
                alignItems: 'center'
            }}>
                {/* Control Buttons */}
                <button 
                    onClick={onRun}
                    disabled={debugStatus === 'running'}
                    style={{
                        ...buttonStyle,
                        backgroundColor: debugStatus === 'running' ? '#a0a0a0' : '#c0c0c0'
                    }}
                    title="Run (F5)"
                >
                    ▶ Run
                </button>
                <button 
                    onClick={onPause}
                    disabled={debugStatus !== 'running'}
                    style={{
                        ...buttonStyle,
                        backgroundColor: debugStatus === 'running' ? '#c0c0c0' : '#a0a0a0'
                    }}
                    title="Pause"
                >
                    ⏸ Pause
                </button>
                <button 
                    onClick={onStop}
                    style={buttonStyle}
                    title="Stop"
                >
                    ⏹ Stop
                </button>
                
                <div style={{ width: '1px', height: '20px', backgroundColor: '#808080', margin: '0 8px' }} />
                
                {/* Step Buttons */}
                <button onClick={handleStepInto} style={buttonStyle} title="Step Into (F11)">
                    ⬇ Into
                </button>
                <button onClick={handleStepOver} style={buttonStyle} title="Step Over (F10)">
                    ➡ Over
                </button>
                <button onClick={handleStepOut} style={buttonStyle} title="Step Out (Shift+F11)">
                    ⬆ Out
                </button>
                
                <div style={{ width: '1px', height: '20px', backgroundColor: '#808080', margin: '0 8px' }} />
                
                {/* Status */}
                <div style={{
                    fontSize: '8pt',
                    fontWeight: 'bold',
                    color: getStatusColor(debugStatus),
                    textTransform: 'uppercase'
                }}>
                    {debugStatus}
                </div>
                
                <div style={{ marginLeft: 'auto', fontSize: '8pt' }}>
                    Line: {currentLine}
                </div>
            </div>

            {/* Tab Interface */}
            <div className="debug-tabs" style={{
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
                        title={tab.label}
                    >
                        {tab.icon} {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="debug-content" style={{
                flex: 1,
                backgroundColor: '#ffffff',
                border: '2px inset #c0c0c0',
                overflow: 'auto',
                padding: '4px'
            }}>
                {/* Watch Tab */}
                {activeTab === 'watches' && (
                    <div className="watch-panel">
                        <div style={{ marginBottom: '8px', display: 'flex', gap: '4px' }}>
                            <input
                                type="text"
                                value={newWatchExpression}
                                onChange={(e) => setNewWatchExpression(e.target.value)}
                                placeholder="Expression to watch..."
                                style={{
                                    flex: 1,
                                    fontSize: '8pt',
                                    padding: '2px',
                                    border: '1px inset #c0c0c0',
                                    fontFamily: 'Lucida Console, monospace'
                                }}
                                onKeyDown={(e) => e.key === 'Enter' && handleAddWatch()}
                            />
                            <button onClick={handleAddWatch} style={buttonStyle}>Add</button>
                        </div>
                        
                        <div className="watch-list">
                            {(watches.length > 0 ? watches : [
                                { id: 'w1', expression: 'this.state.applications', value: 'Array(29)', type: 'object' },
                                { id: 'w2', expression: 'isActive', value: 'true', type: 'boolean' },
                                { id: 'w3', expression: 'selectedApp', value: '"SystemMonitor"', type: 'string' }
                            ]).map(watch => (
                                <div key={watch.id} className="watch-item" style={{
                                    display: 'grid',
                                    gridTemplateColumns: '2fr 3fr 1fr 40px',
                                    gap: '4px',
                                    padding: '2px',
                                    borderBottom: '1px solid #e0e0e0',
                                    alignItems: 'center'
                                }}>
                                    <div style={{ fontFamily: 'Lucida Console, monospace', fontSize: '8pt' }}>
                                        {watch.expression}
                                    </div>
                                    <div style={{ 
                                        fontFamily: 'Lucida Console, monospace', 
                                        fontSize: '8pt',
                                        color: '#006400',
                                        fontWeight: 'bold'
                                    }}>
                                        {watch.value}
                                    </div>
                                    <div style={{ fontSize: '7pt', color: '#666666' }}>
                                        {watch.type}
                                    </div>
                                    <button
                                        onClick={() => onRemoveWatch && onRemoveWatch(watch.id)}
                                        style={{
                                            fontSize: '7pt',
                                            padding: '1px 4px',
                                            backgroundColor: '#ffcccc',
                                            border: '1px outset #c0c0c0'
                                        }}
                                        title="Remove watch"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Call Stack Tab */}
                {activeTab === 'callstack' && (
                    <div className="callstack-panel">
                        <div className="callstack-list">
                            {(callStack.length > 0 ? callStack : sampleCallStack).map((frame, index) => (
                                <div key={index} style={{
                                    padding: '4px',
                                    borderBottom: '1px solid #e0e0e0',
                                    cursor: 'pointer',
                                    backgroundColor: index === 0 ? '#e6f3ff' : 'transparent'
                                }}>
                                    <div style={{ fontWeight: 'bold', fontSize: '8pt' }}>
                                        {frame.function || frame.name}
                                    </div>
                                    <div style={{ fontSize: '7pt', color: '#666666', fontFamily: 'Lucida Console, monospace' }}>
                                        {frame.file} : {frame.line}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Breakpoints Tab */}
                {activeTab === 'breakpoints' && (
                    <div className="breakpoints-panel">
                        <div className="breakpoint-list">
                            {Object.entries(breakpoints).map(([file, lines]) => (
                                <div key={file} style={{ marginBottom: '8px' }}>
                                    <div style={{ fontWeight: 'bold', fontSize: '8pt', marginBottom: '4px' }}>
                                        {file}
                                    </div>
                                    {lines.map(line => (
                                        <div key={line} style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            padding: '2px',
                                            fontSize: '8pt'
                                        }}>
                                            <span style={{
                                                width: '20px',
                                                height: '16px',
                                                backgroundColor: '#ffcccc',
                                                border: '1px solid #ff0000',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '7pt',
                                                marginRight: '8px'
                                            }}>
                                                ⏸
                                            </span>
                                            <span style={{ fontFamily: 'Lucida Console, monospace' }}>
                                                Line {line}
                                            </span>
                                            <button
                                                onClick={() => onToggleBreakpoint && onToggleBreakpoint(file, line)}
                                                style={{
                                                    marginLeft: 'auto',
                                                    fontSize: '7pt',
                                                    padding: '1px 4px',
                                                    backgroundColor: '#ffcccc',
                                                    border: '1px outset #c0c0c0'
                                                }}
                                                title="Remove breakpoint"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            ))}
                            {Object.keys(breakpoints).length === 0 && (
                                <div style={{ fontSize: '8pt', color: '#666666', textAlign: 'center', padding: '20px' }}>
                                    No breakpoints set
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Locals Tab */}
                {activeTab === 'locals' && (
                    <div className="locals-panel">
                        <div className="locals-list">
                            {sampleLocals.map((local, index) => (
                                <div key={index} style={{
                                    display: 'grid',
                                    gridTemplateColumns: '2fr 3fr 1fr',
                                    gap: '4px',
                                    padding: '2px',
                                    borderBottom: '1px solid #e0e0e0',
                                    alignItems: 'center'
                                }}>
                                    <div style={{ fontFamily: 'Lucida Console, monospace', fontSize: '8pt' }}>
                                        {local.name}
                                    </div>
                                    <div style={{ 
                                        fontFamily: 'Lucida Console, monospace', 
                                        fontSize: '8pt',
                                        color: '#006400'
                                    }}>
                                        {local.value}
                                    </div>
                                    <div style={{ fontSize: '7pt', color: '#666666' }}>
                                        {local.type}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Memory Tab */}
                {activeTab === 'memory' && (
                    <div className="memory-panel">
                        <div style={{ fontSize: '8pt', marginBottom: '8px' }}>
                            <strong>Memory Usage</strong>
                        </div>
                        <div className="memory-stats" style={{ fontFamily: 'Lucida Console, monospace', fontSize: '8pt' }}>
                            <div>Total Memory: 128.0 MB</div>
                            <div>Used Memory: 45.2 MB (35%)</div>
                            <div>Free Memory: 82.8 MB (65%)</div>
                            <div>Heap Size: 23.1 MB</div>
                            <div>Stack Size: 2.4 MB</div>
                        </div>
                        
                        <div style={{ marginTop: '16px', fontSize: '8pt' }}>
                            <strong>Memory Dump</strong>
                        </div>
                        <div style={{
                            fontFamily: 'Lucida Console, monospace',
                            fontSize: '7pt',
                            backgroundColor: '#f5f5f5',
                            padding: '4px',
                            border: '1px inset #c0c0c0',
                            maxHeight: '200px',
                            overflow: 'auto'
                        }}>
                            {[
                                '0x00123A40: 48 65 6C 6C 6F 20 57 6F 72 6C 64 00 00 00 00 00 00',
                                '0x00123A50: 00 00 00 00 00 00 00 00 FF FF FF FF 00 00 00 00',
                                '0x00123A60: 01 02 03 04 05 06 07 08 09 0A 0B 0C 0D 0E 0F 10',
                                '0x00123A70: 11 12 13 14 15 16 17 18 19 1A 1B 1C 1D 1E 1F 20'
                            ].map((line, index) => (
                                <div key={index}>{line}</div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Exception Display */}
            {exceptionInfo && (
                <div className="exception-display" style={{
                    backgroundColor: '#ffcccc',
                    borderTop: '2px solid #ff0000',
                    padding: '4px 8px',
                    fontSize: '8pt',
                    color: '#800000'
                }}>
                    <strong>Exception:</strong> {exceptionInfo.message} at {exceptionInfo.file}:{exceptionInfo.line}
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

export default DebuggerPanel;