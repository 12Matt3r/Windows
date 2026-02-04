import React, { useState, useEffect } from 'react';

const DatabaseAdmin = ({ 
    connections = [],
    activeConnection = null,
    queryResults = null,
    onConnect,
    onDisconnect,
    onExecuteQuery,
    onSelectConnection
}) => {
    const [activeTab, setActiveTab] = useState('query');
    const [sqlQuery, setSqlQuery] = useState('SELECT * FROM applications LIMIT 10;');
    const [queryHistory, setQueryHistory] = useState([]);
    const [showConnectDialog, setShowConnectDialog] = useState(false);
    const [newConnectionConfig, setNewConnectionConfig] = useState({
        name: '',
        type: 'SQL Server',
        server: 'localhost',
        database: '',
        username: '',
        password: ''
    });

    const tabs = [
        { id: 'query', label: 'Query', icon: '📝' },
        { id: 'objects', label: 'Objects', icon: '🗃' },
        { id: 'history', label: 'History', icon: '📋' },
        { id: 'results', label: 'Results', icon: '📊' }
    ];

    // Sample database objects
    const databaseObjects = [
        {
            type: 'Database',
            name: 'windows97_ultimate_dev',
            children: [
                {
                    type: 'Table',
                    name: 'applications',
                    children: [
                        { type: 'Column', name: 'id', dataType: 'INT', nullable: false },
                        { type: 'Column', name: 'name', dataType: 'VARCHAR(255)', nullable: false },
                        { type: 'Column', name: 'type', dataType: 'VARCHAR(100)', nullable: true },
                        { type: 'Column', name: 'path', dataType: 'VARCHAR(500)', nullable: true },
                        { type: 'Column', name: 'created_at', dataType: 'DATETIME', nullable: false }
                    ]
                },
                {
                    type: 'Table',
                    name: 'users',
                    children: [
                        { type: 'Column', name: 'id', dataType: 'INT', nullable: false },
                        { type: 'Column', name: 'username', dataType: 'VARCHAR(100)', nullable: false },
                        { type: 'Column', name: 'email', dataType: 'VARCHAR(255)', nullable: true },
                        { type: 'Column', name: 'is_active', dataType: 'BOOLEAN', nullable: false }
                    ]
                },
                {
                    type: 'View',
                    name: 'application_summary'
                },
                {
                    type: 'StoredProcedure',
                    name: 'get_user_applications'
                }
            ]
        }
    ];

    // Sample query results
    const sampleResults = {
        columns: ['id', 'name', 'type', 'path'],
        rows: [
            [1, 'SystemMonitor', 'system', '/components/SystemMonitor.jsx'],
            [2, 'TaskManager', 'system', '/components/TaskManager.jsx'],
            [3, 'NetworkManager', 'system', '/components/NetworkManager.jsx'],
            [4, 'DeviceManager', 'system', '/components/DeviceManager.jsx'],
            [5, 'CodeEditor', 'development', '/components/CodeEditor.jsx']
        ],
        rowCount: 5,
        executionTime: '12ms'
    };

    const handleExecuteQuery = () => {
        if (!activeConnection || !sqlQuery.trim()) return;
        
        const result = onExecuteQuery ? 
            onExecuteQuery(activeConnection.id, sqlQuery) : 
            sampleResults;
        
        setQueryHistory([{
            query: sqlQuery,
            timestamp: new Date().toISOString(),
            success: true,
            rowCount: result.rowCount,
            executionTime: result.executionTime
        }, ...queryHistory]);
    };

    const handleConnect = () => {
        if (!newConnectionConfig.name.trim()) return;
        
        const connection = onConnect ? 
            onConnect(newConnectionConfig) :
            {
                id: `db-${Date.now()}`,
                ...newConnectionConfig,
                status: 'connecting'
            };
        
        setShowConnectDialog(false);
        setNewConnectionConfig({
            name: '',
            type: 'SQL Server',
            server: 'localhost',
            database: '',
            username: '',
            password: ''
        });
    };

    const handleDisconnect = (connectionId) => {
        onDisconnect && onDisconnect(connectionId);
    };

    const formatDataType = (dataType) => {
        const colors = {
            'INT': '#0066cc',
            'VARCHAR': '#ff6600',
            'DATETIME': '#9933cc',
            'BOOLEAN': '#009900',
            'TEXT': '#cc6600'
        };
        const color = colors[dataType.split('(')[0]] || '#666666';
        return <span style={{ color, fontSize: '7pt' }}>{dataType}</span>;
    };

    const TreeNode = ({ node, level = 0 }) => {
        const [expanded, setExpanded] = useState(level < 2);
        
        const hasChildren = node.children && node.children.length > 0;
        const iconMap = {
            'Database': '🗄',
            'Table': '📋',
            'Column': '📝',
            'View': '👁',
            'StoredProcedure': '⚙'
        };
        
        return (
            <div style={{ marginLeft: `${level * 16}px` }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '2px 4px',
                    cursor: hasChildren ? 'pointer' : 'default',
                    fontSize: '8pt'
                }}>
                    {hasChildren && (
                        <span style={{
                            width: '12px',
                            textAlign: 'center',
                            marginRight: '4px'
                        }}>
                            {expanded ? '−' : '+'}
                        </span>
                    )}
                    <span style={{ marginRight: '4px' }}>
                        {iconMap[node.type] || '📄'}
                    </span>
                    <span>{node.name}</span>
                    {node.dataType && (
                        <span style={{ marginLeft: '8px', fontSize: '7pt' }}>
                            {formatDataType(node.dataType)}
                        </span>
                    )}
                    {node.nullable !== undefined && (
                        <span style={{ 
                            marginLeft: '8px', 
                            fontSize: '7pt',
                            color: node.nullable ? '#cc6600' : '#cc0000'
                        }}>
                            {node.nullable ? 'NULL' : 'NOT NULL'}
                        </span>
                    )}
                </div>
                
                {hasChildren && expanded && (
                    <div>
                        {node.children.map((child, index) => (
                            <TreeNode key={index} node={child} level={level + 1} />
                        ))}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="database-admin" style={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#c0c0c0',
            fontFamily: 'Tahoma, sans-serif',
            fontSize: '8pt'
        }}>
            {/* Connection Bar */}
            <div className="db-connection-bar" style={{
                padding: '4px 8px',
                backgroundColor: '#c0c0c0',
                borderBottom: '2px outset #c0c0c0',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
            }}>
                <strong style={{ fontSize: '9pt' }}>SQL Query '97</strong>
                
                <div style={{ marginLeft: '16px' }}>
                    <label style={{ fontSize: '8pt', marginRight: '4px' }}>Connection:</label>
                    <select
                        value={activeConnection?.id || ''}
                        onChange={(e) => {
                            const connection = connections.find(c => c.id === e.target.value);
                            onSelectConnection && onSelectConnection(connection?.id);
                        }}
                        style={{
                            fontSize: '8pt',
                            padding: '2px',
                            border: '1px inset #c0c0c0'
                        }}
                    >
                        <option value="">Select Connection</option>
                        {connections.map(conn => (
                            <option key={conn.id} value={conn.id}>
                                {conn.name} ({conn.type})
                            </option>
                        ))}
                    </select>
                </div>
                
                {activeConnection && (
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        marginLeft: 'auto'
                    }}>
                        <div style={{
                            fontSize: '7pt',
                            color: activeConnection.status === 'connected' ? '#008000' : '#ff8000'
                        }}>
                            {activeConnection.status}
                        </div>
                        <button
                            onClick={() => handleDisconnect(activeConnection.id)}
                            style={buttonStyle}
                            title="Disconnect"
                        >
                            🔌 Disconnect
                        </button>
                    </div>
                )}
                
                <button
                    onClick={() => setShowConnectDialog(true)}
                    style={buttonStyle}
                    title="New Connection"
                >
                    ➕ Connect
                </button>
            </div>

            {/* Tab Interface */}
            <div className="db-tabs" style={{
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
            <div className="db-content" style={{
                flex: 1,
                display: 'flex',
                backgroundColor: '#c0c0c0'
            }}>
                {/* Query Tab */}
                {activeTab === 'query' && (
                    <>
                        {/* Query Editor */}
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                            <div style={{
                                padding: '4px 8px',
                                backgroundColor: '#c0c0c0',
                                borderBottom: '1px inset #c0c0c0',
                                display: 'flex',
                                gap: '4px',
                                alignItems: 'center'
                            }}>
                                <button
                                    onClick={handleExecuteQuery}
                                    disabled={!activeConnection || !sqlQuery.trim()}
                                    style={{
                                        ...buttonStyle,
                                        backgroundColor: (!activeConnection || !sqlQuery.trim()) ? '#a0a0a0' : '#c0c0c0'
                                    }}
                                    title="Execute Query (F5)"
                                >
                                    ▶ Execute
                                </button>
                                <button style={buttonStyle} title="Parse Query">
                                    ✓ Parse
                                </button>
                                <button style={buttonStyle} title="Clear Query">
                                    🗑 Clear
                                </button>
                                <div style={{ marginLeft: 'auto', fontSize: '7pt' }}>
                                    Query Editor
                                </div>
                            </div>
                            
                            <textarea
                                value={sqlQuery}
                                onChange={(e) => setSqlQuery(e.target.value)}
                                placeholder="Enter SQL query here..."
                                style={{
                                    flex: 1,
                                    width: '100%',
                                    border: 'none',
                                    outline: 'none',
                                    padding: '8px',
                                    fontFamily: 'Lucida Console, monospace',
                                    fontSize: '9pt',
                                    lineHeight: '1.2',
                                    backgroundColor: '#ffffff',
                                    color: '#000000',
                                    borderBottom: '2px inset #c0c0c0',
                                    resize: 'none'
                                }}
                                spellCheck={false}
                            />
                            
                            {/* Results */}
                            {queryResults && (
                                <div style={{
                                    backgroundColor: '#ffffff',
                                    border: '2px inset #c0c0c0',
                                    borderTop: 'none',
                                    flex: 1,
                                    overflow: 'auto'
                                }}>
                                    <div style={{
                                        padding: '4px 8px',
                                        backgroundColor: '#c0c0c0',
                                        borderBottom: '1px inset #c0c0c0',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '16px'
                                    }}>
                                        <span>Results: {queryResults.rowCount} rows</span>
                                        <span>Execution time: {queryResults.executionTime}</span>
                                    </div>
                                    
                                    {/* Results Grid */}
                                    <div style={{ overflow: 'auto' }}>
                                        <table style={{
                                            width: '100%',
                                            borderCollapse: 'collapse',
                                            fontSize: '8pt'
                                        }}>
                                            <thead>
                                                <tr style={{ backgroundColor: '#c0c0c0' }}>
                                                    {queryResults.columns.map((col, index) => (
                                                        <th
                                                            key={index}
                                                            style={{
                                                                padding: '4px 8px',
                                                                border: '1px solid #808080',
                                                                textAlign: 'left',
                                                                fontWeight: 'bold'
                                                            }}
                                                        >
                                                            {col}
                                                        </th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {queryResults.rows.map((row, rowIndex) => (
                                                    <tr
                                                        key={rowIndex}
                                                        style={{
                                                            backgroundColor: rowIndex % 2 === 0 ? '#ffffff' : '#f5f5f5'
                                                        }}
                                                    >
                                                        {row.map((cell, cellIndex) => (
                                                            <td
                                                                key={cellIndex}
                                                                style={{
                                                                    padding: '4px 8px',
                                                                    border: '1px solid #e0e0e0',
                                                                    fontFamily: 'Lucida Console, monospace'
                                                                }}
                                                            >
                                                                {cell === null ? 'NULL' : String(cell)}
                                                            </td>
                                                        ))}
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </div>
                    </>
                )}

                {/* Objects Tab */}
                {activeTab === 'objects' && (
                    <div style={{
                        width: '300px',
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
                            Database Objects
                        </div>
                        
                        <div style={{ padding: '4px' }}>
                            {databaseObjects.map((obj, index) => (
                                <TreeNode key={index} node={obj} />
                            ))}
                        </div>
                    </div>
                )}

                {/* History Tab */}
                {activeTab === 'history' && (
                    <div style={{ flex: 1, backgroundColor: '#ffffff', border: '2px inset #c0c0c0' }}>
                        <div style={{
                            padding: '4px 8px',
                            backgroundColor: '#c0c0c0',
                            borderBottom: '1px inset #c0c0c0',
                            fontWeight: 'bold'
                        }}>
                            Query History
                        </div>
                        
                        <div style={{ padding: '8px' }}>
                            {queryHistory.length > 0 ? (
                                <div>
                                    {queryHistory.map((item, index) => (
                                        <div
                                            key={index}
                                            style={{
                                                marginBottom: '8px',
                                                padding: '8px',
                                                backgroundColor: '#f5f5f5',
                                                border: '1px inset #c0c0c0',
                                                cursor: 'pointer'
                                            }}
                                            onClick={() => setSqlQuery(item.query)}
                                        >
                                            <div style={{ fontSize: '7pt', color: '#666666' }}>
                                                {new Date(item.timestamp).toLocaleString()}
                                            </div>
                                            <div style={{
                                                fontFamily: 'Lucida Console, monospace',
                                                fontSize: '8pt',
                                                margin: '4px 0'
                                            }}>
                                                {item.query}
                                            </div>
                                            <div style={{ fontSize: '7pt', color: item.success ? '#008000' : '#ff0000' }}>
                                                {item.success ? '✓ Success' : '✗ Failed'} - 
                                                {item.rowCount} rows - {item.executionTime}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div style={{ fontSize: '8pt', color: '#666666', textAlign: 'center', padding: '40px' }}>
                                    No query history
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Results Tab */}
                {activeTab === 'results' && (
                    <div style={{ flex: 1, backgroundColor: '#ffffff', border: '2px inset #c0c0c0' }}>
                        <div style={{
                            padding: '40px',
                            fontSize: '8pt',
                            color: '#666666',
                            textAlign: 'center'
                        }}>
                            Execute a query to see results here
                        </div>
                    </div>
                )}
            </div>

            {/* Connect Dialog */}
            {showConnectDialog && (
                <div className="connect-dialog" style={{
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
                        New Database Connection
                    </div>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '8px', marginBottom: '12px' }}>
                        <label style={{ fontSize: '8pt', alignSelf: 'center' }}>Connection Name:</label>
                        <input
                            type="text"
                            value={newConnectionConfig.name}
                            onChange={(e) => setNewConnectionConfig({...newConnectionConfig, name: e.target.value})}
                            style={{ fontSize: '8pt', padding: '2px', border: '1px inset #c0c0c0' }}
                        />
                        
                        <label style={{ fontSize: '8pt', alignSelf: 'center' }}>Database Type:</label>
                        <select
                            value={newConnectionConfig.type}
                            onChange={(e) => setNewConnectionConfig({...newConnectionConfig, type: e.target.value})}
                            style={{ fontSize: '8pt', padding: '2px', border: '1px inset #c0c0c0' }}
                        >
                            <option value="SQL Server">SQL Server</option>
                            <option value="MySQL">MySQL</option>
                            <option value="PostgreSQL">PostgreSQL</option>
                            <option value="Oracle">Oracle</option>
                            <option value="SQLite">SQLite</option>
                        </select>
                        
                        <label style={{ fontSize: '8pt', alignSelf: 'center' }}>Server:</label>
                        <input
                            type="text"
                            value={newConnectionConfig.server}
                            onChange={(e) => setNewConnectionConfig({...newConnectionConfig, server: e.target.value})}
                            style={{ fontSize: '8pt', padding: '2px', border: '1px inset #c0c0c0' }}
                        />
                        
                        <label style={{ fontSize: '8pt', alignSelf: 'center' }}>Database:</label>
                        <input
                            type="text"
                            value={newConnectionConfig.database}
                            onChange={(e) => setNewConnectionConfig({...newConnectionConfig, database: e.target.value})}
                            style={{ fontSize: '8pt', padding: '2px', border: '1px inset #c0c0c0' }}
                        />
                        
                        <label style={{ fontSize: '8pt', alignSelf: 'center' }}>Username:</label>
                        <input
                            type="text"
                            value={newConnectionConfig.username}
                            onChange={(e) => setNewConnectionConfig({...newConnectionConfig, username: e.target.value})}
                            style={{ fontSize: '8pt', padding: '2px', border: '1px inset #c0c0c0' }}
                        />
                        
                        <label style={{ fontSize: '8pt', alignSelf: 'center' }}>Password:</label>
                        <input
                            type="password"
                            value={newConnectionConfig.password}
                            onChange={(e) => setNewConnectionConfig({...newConnectionConfig, password: e.target.value})}
                            style={{ fontSize: '8pt', padding: '2px', border: '1px inset #c0c0c0' }}
                        />
                    </div>
                    
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button onClick={handleConnect} style={buttonStyle}>Connect</button>
                        <button onClick={() => setShowConnectDialog(false)} style={buttonStyle}>Cancel</button>
                    </div>
                </div>
            )}

            {/* Status Bar */}
            <div className="db-status" style={{
                height: '20px',
                backgroundColor: '#c0c0c0',
                borderTop: '2px inset #c0c0c0',
                display: 'flex',
                padding: '2px 4px',
                fontSize: '7pt',
                alignItems: 'center'
            }}>
                <span>
                    {activeConnection ? 
                        `Connected to ${activeConnection.database} on ${activeConnection.server}` : 
                        'Not connected'
                    }
                </span>
                <span style={{ marginLeft: '16px' }}>
                    Connections: {connections.filter(c => c.status === 'connected').length}
                </span>
            </div>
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

export default DatabaseAdmin;