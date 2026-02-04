import React, { useState } from 'react';

const VersionControl = ({ 
    project = null,
    vcsData = null,
    vcsStatus = {},
    onCheckoutFile,
    onCheckinFile,
    onGetLatestVersion,
    onRefresh
}) => {
    const [activeTab, setActiveTab] = useState('files');
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [commitMessage, setCommitMessage] = useState('');
    const [showHistoryDialog, setShowHistoryDialog] = useState(false);
    const [selectedFileHistory, setSelectedFileHistory] = useState(null);

    const tabs = [
        { id: 'files', label: 'Files', icon: '📁' },
        { id: 'history', label: 'History', icon: '📜' },
        { id: 'pending', label: 'Pending', icon: '⏳' },
        { id: 'labels', label: 'Labels', icon: '🏷' }
    ];

    // Sample data for demonstration
    const sampleFiles = vcsData?.files || [
        { name: 'SystemMonitor.jsx', status: 'modified', checkedOut: false, lastModified: '2025-12-02 05:00' },
        { name: 'TaskManager.jsx', status: 'clean', checkedOut: false, lastModified: '2025-12-01 15:30' },
        { name: 'NetworkManager.jsx', status: 'clean', checkedOut: true, checkedOutBy: 'Developer', lastModified: '2025-12-01 10:15' },
        { name: 'DeviceManager.jsx', status: 'modified', checkedOut: false, lastModified: '2025-12-02 04:45' },
        { name: 'RegistryEditor.jsx', status: 'clean', checkedOut: false, lastModified: '2025-11-30 16:20' },
        { name: 'ServicesManager.jsx', status: 'modified', checkedOut: true, checkedOutBy: 'Developer', lastModified: '2025-12-02 03:15' }
    ];

    const sampleCommits = vcsData?.commits || [
        { hash: '6a8b2c1', message: 'Stage 6: System Administration Tools Complete', date: '2025-12-02T05:00:00Z', author: 'Developer' },
        { hash: '5f7a9e0', message: 'Stage 5: Multimedia Center Implementation', date: '2025-12-01T15:30:00Z', author: 'Developer' },
        { hash: '4e6d8c9', message: 'Stage 4: Plugin Marketplace Integration', date: '2025-11-30T10:15:00Z', author: 'Developer' },
        { hash: '3c5b7a8', message: 'Stage 3: Plugin System Architecture', date: '2025-11-29T09:45:00Z', author: 'Developer' },
        { hash: '2a4b6c9', message: 'Stage 2: PWA Infrastructure Implementation', date: '2025-11-28T14:20:00Z', author: 'Developer' }
    ];

    const getFileStatusIcon = (file) => {
        if (file.checkedOut) {
            return <span style={{ color: '#ff0000', fontSize: '10pt' }}>🔒</span>;
        }
        switch (file.status) {
            case 'modified':
                return <span style={{ color: '#ff8000', fontSize: '10pt' }}>✏️</span>;
            case 'clean':
                return <span style={{ color: '#008000', fontSize: '10pt' }}>✓</span>;
            case 'new':
                return <span style={{ color: '#0000ff', fontSize: '10pt' }}>🆕</span>;
            case 'deleted':
                return <span style={{ color: '#800000', fontSize: '10pt' }}>🗑️</span>;
            default:
                return <span style={{ color: '#808080', fontSize: '10pt' }}>❓</span>;
        }
    };

    const getFileStatusText = (file) => {
        if (file.checkedOut && file.checkedOutBy) {
            return `Checked out by ${file.checkedOutBy}`;
        }
        switch (file.status) {
            case 'modified': return 'Modified';
            case 'clean': return 'Up to date';
            case 'new': return 'New file';
            case 'deleted': return 'Deleted';
            default: return 'Unknown';
        }
    };

    const handleFileSelection = (fileName, selected) => {
        if (selected) {
            setSelectedFiles([...selectedFiles, fileName]);
        } else {
            setSelectedFiles(selectedFiles.filter(f => f !== fileName));
        }
    };

    const handleSelectAll = () => {
        if (selectedFiles.length === sampleFiles.length) {
            setSelectedFiles([]);
        } else {
            setSelectedFiles(sampleFiles.map(f => f.name));
        }
    };

    const handleCheckout = () => {
        selectedFiles.forEach(filename => {
            onCheckoutFile && onCheckoutFile(project?.id || 'project1', filename);
        });
        setSelectedFiles([]);
    };

    const handleCheckin = () => {
        selectedFiles.forEach(filename => {
            onCheckinFile && onCheckinFile(project?.id || 'project1', filename, commitMessage);
        });
        setSelectedFiles([]);
        setCommitMessage('');
    };

    const handleGetLatest = () => {
        selectedFiles.forEach(filename => {
            onGetLatestVersion && onGetLatestVersion(project?.id || 'project1', filename);
        });
        setSelectedFiles([]);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString();
    };

    return (
        <div className="version-control" style={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#c0c0c0',
            fontFamily: 'Tahoma, sans-serif',
            fontSize: '8pt'
        }}>
            {/* Header */}
            <div className="vcs-header" style={{
                padding: '8px',
                backgroundColor: '#c0c0c0',
                borderBottom: '2px outset #c0c0c0'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <strong style={{ fontSize: '9pt' }}>SourceSafe 97</strong>
                    <div style={{ flex: 1 }} />
                    <div style={{ fontSize: '8pt' }}>
                        Repository: <strong>{vcsStatus.repository || 'Local'}</strong>
                    </div>
                    <div style={{ fontSize: '8pt' }}>
                        Branch: <strong>{vcsStatus.branch || 'main'}</strong>
                    </div>
                    <div style={{ fontSize: '8pt', color: vcsStatus.status === 'clean' ? '#008000' : '#ff8000' }}>
                        Status: <strong>{vcsStatus.status || 'clean'}</strong>
                    </div>
                    <button onClick={onRefresh} style={buttonStyle} title="Refresh">
                        🔄 Refresh
                    </button>
                </div>
            </div>

            {/* Tab Interface */}
            <div className="vcs-tabs" style={{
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

            {/* Action Buttons */}
            <div className="vcs-actions" style={{
                padding: '4px 8px',
                backgroundColor: '#c0c0c0',
                borderBottom: '1px inset #c0c0c0',
                display: 'flex',
                gap: '4px',
                alignItems: 'center'
            }}>
                <button 
                    onClick={handleCheckout}
                    disabled={selectedFiles.length === 0}
                    style={actionButtonStyle}
                    title="Check Out selected files"
                >
                    📤 Check Out
                </button>
                <button 
                    onClick={handleCheckin}
                    disabled={selectedFiles.length === 0 || !commitMessage.trim()}
                    style={actionButtonStyle}
                    title="Check In selected files"
                >
                    📥 Check In
                </button>
                <button 
                    onClick={handleGetLatest}
                    disabled={selectedFiles.length === 0}
                    style={actionButtonStyle}
                    title="Get Latest Version"
                >
                    ⬇ Get Latest
                </button>
                
                <div style={{ marginLeft: 'auto', fontSize: '7pt' }}>
                    {selectedFiles.length} file(s) selected
                </div>
            </div>

            {/* Tab Content */}
            <div className="vcs-content" style={{
                flex: 1,
                backgroundColor: '#ffffff',
                border: '2px inset #c0c0c0',
                overflow: 'auto'
            }}>
                {/* Files Tab */}
                {activeTab === 'files' && (
                    <div className="files-panel">
                        {/* File List Header */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: '20px 2fr 1fr 1fr 1fr',
                            gap: '4px',
                            padding: '4px 8px',
                            backgroundColor: '#c0c0c0',
                            borderBottom: '2px inset #c0c0c0',
                            fontWeight: 'bold',
                            position: 'sticky',
                            top: 0
                        }}>
                            <input
                                type="checkbox"
                                checked={selectedFiles.length === sampleFiles.length}
                                onChange={handleSelectAll}
                                style={{ width: '16px', height: '16px' }}
                            />
                            <div>File Name</div>
                            <div>Status</div>
                            <div>Last Modified</div>
                            <div>User</div>
                        </div>
                        
                        {/* File List */}
                        <div className="file-list">
                            {sampleFiles.map((file, index) => (
                                <div
                                    key={index}
                                    style={{
                                        display: 'grid',
                                        gridTemplateColumns: '20px 2fr 1fr 1fr 1fr',
                                        gap: '4px',
                                        padding: '4px 8px',
                                        borderBottom: '1px solid #e0e0e0',
                                        backgroundColor: selectedFiles.includes(file.name) ? '#e6f3ff' : 'transparent',
                                        cursor: 'pointer'
                                    }}
                                    onClick={() => handleFileSelection(file.name, !selectedFiles.includes(file.name))}
                                >
                                    <input
                                        type="checkbox"
                                        checked={selectedFiles.includes(file.name)}
                                        onChange={() => {}}
                                        style={{ width: '16px', height: '16px' }}
                                        onClick={(e) => e.stopPropagation()}
                                    />
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        {getFileStatusIcon(file)}
                                        <span style={{ fontFamily: 'Lucida Console, monospace' }}>{file.name}</span>
                                    </div>
                                    <div style={{ 
                                        fontSize: '7pt',
                                        color: file.status === 'clean' ? '#008000' : '#ff8000'
                                    }}>
                                        {getFileStatusText(file)}
                                    </div>
                                    <div style={{ fontSize: '7pt', fontFamily: 'Lucida Console, monospace' }}>
                                        {file.lastModified}
                                    </div>
                                    <div style={{ fontSize: '7pt' }}>
                                        {file.checkedOutBy || '-'}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* History Tab */}
                {activeTab === 'history' && (
                    <div className="history-panel">
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: '80px 1fr 120px 80px',
                            gap: '4px',
                            padding: '4px 8px',
                            backgroundColor: '#c0c0c0',
                            borderBottom: '2px inset #c0c0c0',
                            fontWeight: 'bold',
                            position: 'sticky',
                            top: 0
                        }}>
                            <div>Commit ID</div>
                            <div>Message</div>
                            <div>Date</div>
                            <div>Author</div>
                        </div>
                        
                        <div className="commit-list">
                            {sampleCommits.map((commit, index) => (
                                <div
                                    key={commit.hash}
                                    style={{
                                        display: 'grid',
                                        gridTemplateColumns: '80px 1fr 120px 80px',
                                        gap: '4px',
                                        padding: '4px 8px',
                                        borderBottom: '1px solid #e0e0e0',
                                        cursor: 'pointer'
                                    }}
                                    onClick={() => {
                                        setSelectedFileHistory(commit);
                                        setShowHistoryDialog(true);
                                    }}
                                >
                                    <div style={{ 
                                        fontFamily: 'Lucida Console, monospace',
                                        fontSize: '7pt',
                                        color: '#666666'
                                    }}>
                                        {commit.hash}
                                    </div>
                                    <div style={{ fontSize: '8pt' }}>{commit.message}</div>
                                    <div style={{ fontSize: '7pt', fontFamily: 'Lucida Console, monospace' }}>
                                        {formatDate(commit.date)}
                                    </div>
                                    <div style={{ fontSize: '7pt' }}>{commit.author}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Pending Tab */}
                {activeTab === 'pending' && (
                    <div className="pending-panel" style={{ padding: '8px' }}>
                        <div style={{ marginBottom: '16px' }}>
                            <strong>Commit Message:</strong>
                        </div>
                        <textarea
                            value={commitMessage}
                            onChange={(e) => setCommitMessage(e.target.value)}
                            placeholder="Enter commit message..."
                            style={{
                                width: '100%',
                                height: '80px',
                                fontSize: '8pt',
                                padding: '4px',
                                border: '1px inset #c0c0c0',
                                fontFamily: 'Lucida Console, monospace',
                                resize: 'vertical'
                            }}
                        />
                        
                        <div style={{ marginTop: '16px' }}>
                            <strong>Pending Changes:</strong>
                        </div>
                        <div style={{
                            backgroundColor: '#f5f5f5',
                            padding: '8px',
                            border: '1px inset #c0c0c0',
                            minHeight: '100px'
                        }}>
                            {selectedFiles.length > 0 ? (
                                <ul style={{ margin: 0, paddingLeft: '16px' }}>
                                    {selectedFiles.map(file => (
                                        <li key={file} style={{ fontSize: '8pt', marginBottom: '2px' }}>
                                            {file}
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div style={{ fontSize: '8pt', color: '#666666', textAlign: 'center' }}>
                                    No pending changes. Select files to check in.
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Labels Tab */}
                {activeTab === 'labels' && (
                    <div className="labels-panel" style={{ padding: '8px' }}>
                        <div style={{ fontSize: '8pt', color: '#666666', textAlign: 'center', padding: '40px' }}>
                            Labels feature not implemented in this version
                        </div>
                    </div>
                )}
            </div>

            {/* Status Bar */}
            <div className="vcs-status" style={{
                height: '20px',
                backgroundColor: '#c0c0c0',
                borderTop: '2px inset #c0c0c0',
                display: 'flex',
                padding: '2px 4px',
                fontSize: '7pt',
                alignItems: 'center'
            }}>
                <span>
                    Files: {sampleFiles.length} | 
                    Modified: {sampleFiles.filter(f => f.status === 'modified').length} | 
                    Checked Out: {sampleFiles.filter(f => f.checkedOut).length}
                </span>
            </div>

            {/* History Dialog */}
            {showHistoryDialog && selectedFileHistory && (
                <div className="history-dialog" style={{
                    position: 'absolute',
                    top: '20%',
                    left: '20%',
                    width: '60%',
                    height: '60%',
                    backgroundColor: '#c0c0c0',
                    border: '2px outset #c0c0c0',
                    zIndex: 1000
                }}>
                    <div style={{
                        padding: '8px',
                        backgroundColor: '#c0c0c0',
                        borderBottom: '2px inset #c0c0c0',
                        display: 'flex',
                        alignItems: 'center'
                    }}>
                        <strong>Commit Details</strong>
                        <button
                            onClick={() => setShowHistoryDialog(false)}
                            style={{
                                marginLeft: 'auto',
                                fontSize: '8pt',
                                padding: '2px 8px',
                                backgroundColor: '#c0c0c0',
                                border: '2px outset #c0c0c0',
                                cursor: 'pointer'
                            }}
                        >
                            Close
                        </button>
                    </div>
                    
                    <div style={{ padding: '8px', fontSize: '8pt' }}>
                        <div><strong>Commit ID:</strong> {selectedFileHistory.hash}</div>
                        <div><strong>Message:</strong> {selectedFileHistory.message}</div>
                        <div><strong>Author:</strong> {selectedFileHistory.author}</div>
                        <div><strong>Date:</strong> {formatDate(selectedFileHistory.date)}</div>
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

const actionButtonStyle = {
    fontSize: '8pt',
    padding: '2px 8px',
    backgroundColor: '#c0c0c0',
    border: '2px outset #c0c0c0',
    cursor: 'pointer'
};

export default VersionControl;