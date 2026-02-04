import React, { useState, useEffect } from 'react';
import systemManager from '../services/systemManager';

/**
 * Backup & Restore - System backup and file recovery tools
 * Authentic Windows 97 design with backup operations
 */
export default function BackupRestore() {
  const [activeTab, setActiveTab] = useState('backup');
  const [backupJobs, setBackupJobs] = useState(systemManager.getBackupJobs());
  const [selectedJob, setSelectedJob] = useState(null);
  const [showBackupDialog, setShowBackupDialog] = useState(false);
  const [showRestoreDialog, setShowRestoreDialog] = useState(false);
  const [backupData, setBackupData] = useState({
    type: 'System Backup',
    source: 'C:\\Windows',
    destination: 'D:\\Backup',
    description: ''
  });

  useEffect(() => {
    const observer = (event, data) => {
      switch (event) {
        case 'backupProgress':
          setBackupJobs(systemManager.getBackupJobs());
          break;
        case 'backupCompleted':
          setBackupJobs(systemManager.getBackupJobs());
          break;
      }
    };

    systemManager.addObserver(observer);
    return () => systemManager.removeObserver(observer);
  }, []);

  const createBackup = () => {
    try {
      const job = systemManager.createBackup(backupData.type, backupData.source, backupData.destination);
      setShowBackupDialog(false);
    } catch (error) {
      alert(`Backup failed: ${error.message}`);
    }
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getJobIcon = (type) => {
    switch (type) {
      case 'System Backup':
        return '💾';
      case 'File Backup':
        return '📁';
      case 'Registry Backup':
        return '⚙️';
      default:
        return '💿';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed':
        return '#00aa00';
      case 'Running':
        return '#0088ff';
      case 'Failed':
        return '#ff0000';
      case 'Paused':
        return '#ff8800';
      default:
        return '#666666';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Completed':
        return '✅';
      case 'Running':
        return '🔄';
      case 'Failed':
        return '❌';
      case 'Paused':
        return '⏸️';
      default:
        return '⏹️';
    }
  };

  const renderProgressBar = (progress) => (
    <div style={{
      width: '100%',
      height: '16px',
      backgroundColor: '#f0f0f0',
      border: '1px inset #808080',
      position: 'relative'
    }}>
      <div style={{
        width: `${progress}%`,
        height: '100%',
        backgroundColor: '#0088ff',
        transition: 'width 0.3s ease'
      }} />
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        fontSize: '10px',
        fontFamily: 'Tahoma, sans-serif',
        color: '#000000',
        fontWeight: 'bold'
      }}>
        {progress.toFixed(1)}%
      </div>
    </div>
  );

  const renderBackupJobs = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        marginBottom: '8px'
      }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setShowBackupDialog(true)}
            style={{
              padding: '4px 8px',
              backgroundColor: '#c0c0c0',
              border: '2px outset #808080',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif',
              cursor: 'pointer'
            }}
          >
            New Backup
          </button>
          <button
            onClick={() => setShowRestoreDialog(true)}
            style={{
              padding: '4px 8px',
              backgroundColor: '#c0c0c0',
              border: '2px outset #808080',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif',
              cursor: 'pointer'
            }}
          >
            Restore
          </button>
        </div>
        <button
          onClick={() => setBackupJobs(systemManager.getBackupJobs())}
          style={{
            padding: '4px 8px',
            backgroundColor: '#c0c0c0',
            border: '2px outset #808080',
            fontSize: '11px',
            fontFamily: 'Tahoma, sans-serif',
            cursor: 'pointer',
            width: '60px'
          }}
        >
          Refresh
        </button>
      </div>

      <div style={{ 
        flex: 1,
        backgroundColor: '#ffffff',
        border: '2px inset #c0c0c0',
        overflow: 'auto'
      }}>
        <table style={{ 
          width: '100%',
          borderCollapse: 'collapse',
          fontFamily: 'Tahoma, sans-serif',
          fontSize: '11px'
        }}>
          <thead>
            <tr style={{ backgroundColor: '#c0c0c0' }}>
              <th style={{ padding: '4px', textAlign: 'left', border: '1px inset #808080', width: '5%' }}>Status</th>
              <th style={{ padding: '4px', textAlign: 'left', border: '1px inset #808080', width: '15%' }}>Backup Set</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '10%' }}>Type</th>
              <th style={{ padding: '4px', textAlign: 'left', border: '1px inset #808080', width: '25%' }}>Source</th>
              <th style={{ padding: '4px', textAlign: 'left', border: '1px inset #808080', width: '25%' }}>Destination</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '10%' }}>Progress</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '10%' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {backupJobs.map((job, index) => (
              <tr 
                key={job.id}
                style={{ 
                  backgroundColor: selectedJob?.id === job.id ? '#000080' : 
                                 (index % 2 === 0 ? '#ffffff' : '#f0f0f0'),
                  color: selectedJob?.id === job.id ? '#ffffff' : '#000000',
                  cursor: 'pointer'
                }}
                onClick={() => setSelectedJob(job)}
              >
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  <div style={{ fontSize: '16px' }}>
                    {getStatusIcon(job.status)}
                  </div>
                </td>
                <td style={{ padding: '4px', border: '1px inset #c0c0c0' }}>
                  <div style={{ fontWeight: 'bold' }}>
                    {getJobIcon(job.type)} Backup {new Date(job.startTime).toLocaleDateString()}
                  </div>
                  <div style={{ fontSize: '9px', opacity: 0.8 }}>
                    Started: {new Date(job.startTime).toLocaleTimeString()}
                  </div>
                  {job.endTime && (
                    <div style={{ fontSize: '9px', opacity: 0.8 }}>
                      Completed: {new Date(job.endTime).toLocaleTimeString()}
                    </div>
                  )}
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  <div style={{ fontSize: '9px' }}>
                    {job.type}
                  </div>
                </td>
                <td style={{ padding: '4px', border: '1px inset #c0c0c0' }}>
                  <div style={{ fontSize: '10px' }}>
                    {job.source}
                  </div>
                </td>
                <td style={{ padding: '4px', border: '1px inset #c0c0c0' }}>
                  <div style={{ fontSize: '10px' }}>
                    {job.destination}
                  </div>
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  {job.status === 'Running' ? (
                    <div style={{ width: '60px', margin: '0 auto' }}>
                      {renderProgressBar(job.progress)}
                    </div>
                  ) : (
                    <div style={{ 
                      color: getStatusColor(job.status),
                      fontWeight: 'bold',
                      fontSize: '10px'
                    }}>
                      {job.progress}%
                    </div>
                  )}
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  <div style={{ display: 'flex', gap: '2px', justifyContent: 'center' }}>
                    {job.status === 'Running' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          // Simulate pause
                          alert('Pause functionality would be implemented here');
                        }}
                        style={{
                          padding: '2px 4px',
                          backgroundColor: '#c0c0c0',
                          border: '2px outset #808080',
                          fontSize: '8px',
                          fontFamily: 'Tahoma, sans-serif',
                          cursor: 'pointer'
                        }}
                      >
                        Pause
                      </button>
                    )}
                    {job.status === 'Completed' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowRestoreDialog(true);
                        }}
                        style={{
                          padding: '2px 4px',
                          backgroundColor: '#c0c0c0',
                          border: '2px outset #808080',
                          fontSize: '8px',
                          fontFamily: 'Tahoma, sans-serif',
                          cursor: 'pointer'
                        }}
                      >
                        Restore
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ 
        marginTop: '8px',
        fontSize: '10px',
        fontFamily: 'Tahoma, sans-serif'
      }}>
        Total Jobs: {backupJobs.length} | 
        Completed: {backupJobs.filter(j => j.status === 'Completed').length} | 
        Running: {backupJobs.filter(j => j.status === 'Running').length} | 
        Failed: {backupJobs.filter(j => j.status === 'Failed').length}
      </div>
    </div>
  );

  const renderRestoreTab = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        marginBottom: '8px'
      }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setShowRestoreDialog(true)}
            style={{
              padding: '4px 8px',
              backgroundColor: '#c0c0c0',
              border: '2px outset #808080',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif',
              cursor: 'pointer'
            }}
          >
            Select Backup
          </button>
          <button
            style={{
              padding: '4px 8px',
              backgroundColor: '#c0c0c0',
              border: '2px outset #808080',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif',
              cursor: 'pointer'
            }}
          >
            System Restore
          </button>
        </div>
        <button
          style={{
            padding: '4px 8px',
            backgroundColor: '#c0c0c0',
            border: '2px outset #808080',
            fontSize: '11px',
            fontFamily: 'Tahoma, sans-serif',
            cursor: 'pointer',
            width: '60px'
          }}
        >
          Help
        </button>
      </div>

      <div style={{ 
        flex: 1,
        backgroundColor: '#ffffff',
        border: '2px inset #c0c0c0',
        padding: '16px'
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          textAlign: 'center',
          color: '#666666',
          fontSize: '11px',
          fontFamily: 'Tahoma, sans-serif'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>📁</div>
          <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>Backup and Restore</div>
          <div style={{ marginBottom: '16px' }}>
            Restore files from a previous backup
          </div>
          <div style={{ 
            marginBottom: '16px',
            padding: '12px',
            backgroundColor: '#f0f0f0',
            border: '1px inset #808080',
            maxWidth: '400px'
          }}>
            <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>How to restore files:</div>
            <div style={{ fontSize: '10px', textAlign: 'left' }}>
              1. Click "Select Backup" to choose a backup file<br />
              2. Select the files you want to restore<br />
              3. Choose where to restore them<br />
              4. Click "Start Restore"
            </div>
          </div>
          <div style={{ fontSize: '10px', color: '#999999' }}>
            System Restore is also available through System Tools
          </div>
        </div>
      </div>
    </div>
  );

  const renderBackupTabButton = () => (
    <button
      onClick={() => setActiveTab('backup')}
      style={{
        padding: '4px 12px',
        marginRight: '2px',
        backgroundColor: activeTab === 'backup' ? '#c0c0c0' : '#f0f0f0',
        border: activeTab === 'backup' ? 
          '2px inset #808080' : '2px outset #c0c0c0',
        fontSize: '11px',
        fontFamily: 'Tahoma, sans-serif',
        cursor: 'pointer',
        height: '23px',
        position: 'relative',
        top: '1px'
      }}
    >
      Backup
    </button>
  );

  const renderRestoreTabButton = () => (
    <button
      onClick={() => setActiveTab('restore')}
      style={{
        padding: '4px 12px',
        marginRight: '2px',
        backgroundColor: activeTab === 'restore' ? '#c0c0c0' : '#f0f0f0',
        border: activeTab === 'restore' ? 
          '2px inset #808080' : '2px outset #c0c0c0',
        fontSize: '11px',
        fontFamily: 'Tahoma, sans-serif',
        cursor: 'pointer',
        height: '23px'
      }}
    >
      Restore
    </button>
  );

  return (
    <div style={{ 
      width: '700px', 
      height: '500px',
      backgroundColor: '#c0c0c0',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Title Bar */}
      <div style={{
        backgroundColor: '#000080',
        color: '#ffffff',
        padding: '4px 8px',
        fontSize: '11px',
        fontFamily: 'Tahoma, sans-serif',
        fontWeight: 'bold',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        Backup and Restore
        <div>
          <button style={{
            width: '18px',
            height: '16px',
            backgroundColor: '#c0c0c0',
            border: '2px outset #808080',
            fontSize: '10px',
            cursor: 'pointer'
          }}>×</button>
        </div>
      </div>

      {/* Tab Bar */}
      <div style={{
        backgroundColor: '#c0c0c0',
        borderBottom: '1px outset #808080',
        padding: '4px 8px',
        display: 'flex'
      }}>
        {renderBackupTabButton()}
        {renderRestoreTabButton()}
      </div>

      {/* Content Area */}
      <div style={{ 
        flex: 1, 
        padding: '8px',
        overflow: 'hidden'
      }}>
        {activeTab === 'backup' && renderBackupJobs()}
        {activeTab === 'restore' && renderRestoreTab()}
      </div>

      {/* Status Bar */}
      <div style={{
        backgroundColor: '#c0c0c0',
        borderTop: '1px outset #808080',
        padding: '2px 8px',
        fontSize: '10px',
        fontFamily: 'Tahoma, sans-serif',
        display: 'flex',
        justifyContent: 'space-between'
      }}>
        <div>
          {backupJobs.filter(j => j.status === 'Running').length} backup job(s) running
        </div>
        <div>{new Date().toLocaleTimeString()}</div>
      </div>

      {/* New Backup Dialog */}
      {showBackupDialog && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: '#c0c0c0',
          border: '2px outset #808080',
          padding: '16px',
          zIndex: 1000,
          minWidth: '500px'
        }}>
          <div style={{
            backgroundColor: '#000080',
            color: '#ffffff',
            padding: '4px 8px',
            margin: '-16px -16px 16px -16px',
            fontSize: '11px',
            fontFamily: 'Tahoma, sans-serif',
            fontWeight: 'bold'
          }}>
            New Backup
          </div>

          <div style={{ marginBottom: '12px' }}>
            <label style={{ 
              fontSize: '11px', 
              display: 'block', 
              marginBottom: '4px',
              fontFamily: 'Tahoma, sans-serif'
            }}>
              Backup type:
            </label>
            <select
              value={backupData.type}
              onChange={(e) => setBackupData({...backupData, type: e.target.value})}
              style={{
                width: '100%',
                padding: '4px',
                border: '2px inset #808080',
                fontSize: '11px',
                fontFamily: 'Tahoma, sans-serif',
                backgroundColor: '#ffffff'
              }}
            >
              <option value="System Backup">System Backup</option>
              <option value="File Backup">File Backup</option>
              <option value="Registry Backup">Registry Backup</option>
            </select>
          </div>

          <div style={{ marginBottom: '12px' }}>
            <label style={{ 
              fontSize: '11px', 
              display: 'block', 
              marginBottom: '4px',
              fontFamily: 'Tahoma, sans-serif'
            }}>
              Source:
            </label>
            <input
              type="text"
              value={backupData.source}
              onChange={(e) => setBackupData({...backupData, source: e.target.value})}
              style={{
                width: '100%',
                padding: '4px',
                border: '2px inset #808080',
                fontSize: '11px',
                fontFamily: 'Tahoma, sans-serif'
              }}
            />
          </div>

          <div style={{ marginBottom: '12px' }}>
            <label style={{ 
              fontSize: '11px', 
              display: 'block', 
              marginBottom: '4px',
              fontFamily: 'Tahoma, sans-serif'
            }}>
              Destination:
            </label>
            <input
              type="text"
              value={backupData.destination}
              onChange={(e) => setBackupData({...backupData, destination: e.target.value})}
              style={{
                width: '100%',
                padding: '4px',
                border: '2px inset #808080',
                fontSize: '11px',
                fontFamily: 'Tahoma, sans-serif'
              }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ 
              fontSize: '11px', 
              display: 'block', 
              marginBottom: '4px',
              fontFamily: 'Tahoma, sans-serif'
            }}>
              Description (optional):
            </label>
            <textarea
              value={backupData.description}
              onChange={(e) => setBackupData({...backupData, description: e.target.value})}
              rows={3}
              style={{
                width: '100%',
                padding: '4px',
                border: '2px inset #808080',
                fontSize: '11px',
                fontFamily: 'Tahoma, sans-serif',
                resize: 'none'
              }}
            />
          </div>

          <div style={{ 
            display: 'flex', 
            justifyContent: 'flex-end', 
            gap: '8px'
          }}>
            <button
              onClick={() => setShowBackupDialog(false)}
              style={{
                padding: '4px 16px',
                backgroundColor: '#c0c0c0',
                border: '2px outset #808080',
                fontSize: '11px',
                fontFamily: 'Tahoma, sans-serif',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
            <button
              onClick={createBackup}
              style={{
                padding: '4px 16px',
                backgroundColor: '#c0c0c0',
                border: '2px outset #808080',
                fontSize: '11px',
                fontFamily: 'Tahoma, sans-serif',
                cursor: 'pointer'
              }}
            >
              Start Backup
            </button>
          </div>
        </div>
      )}

      {/* Restore Dialog */}
      {showRestoreDialog && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: '#c0c0c0',
          border: '2px outset #808080',
          padding: '16px',
          zIndex: 1000,
          minWidth: '500px'
        }}>
          <div style={{
            backgroundColor: '#000080',
            color: '#ffffff',
            padding: '4px 8px',
            margin: '-16px -16px 16px -16px',
            fontSize: '11px',
            fontFamily: 'Tahoma, sans-serif',
            fontWeight: 'bold'
          }}>
            Restore from Backup
          </div>

          <div style={{ marginBottom: '16px', fontSize: '11px', fontFamily: 'Tahoma, sans-serif' }}>
            Select a backup file to restore from:
          </div>

          <div style={{ 
            marginBottom: '16px',
            maxHeight: '200px',
            overflow: 'auto'
          }}>
            {backupJobs.filter(job => job.status === 'Completed').length > 0 ? (
              <table style={{ 
                width: '100%',
                borderCollapse: 'collapse',
                fontFamily: 'Tahoma, sans-serif',
                fontSize: '11px'
              }}>
                <thead>
                  <tr style={{ backgroundColor: '#c0c0c0' }}>
                    <th style={{ padding: '4px', textAlign: 'left', border: '1px inset #808080' }}>Backup File</th>
                    <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '20%' }}>Date</th>
                    <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '20%' }}>Size</th>
                  </tr>
                </thead>
                <tbody>
                  {backupJobs.filter(job => job.status === 'Completed').map((job, index) => (
                    <tr 
                      key={job.id}
                      style={{ 
                        backgroundColor: index % 2 === 0 ? '#ffffff' : '#f0f0f0',
                        cursor: 'pointer'
                      }}
                    >
                      <td style={{ padding: '4px', border: '1px inset #c0c0c0' }}>
                        {getJobIcon(job.type)} {job.type} - {job.destination}
                      </td>
                      <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                        {new Date(job.startTime).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                        {formatBytes(Math.random() * 1000000000 + 100000000)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div style={{ 
                padding: '16px',
                textAlign: 'center',
                color: '#666666',
                fontFamily: 'Tahoma, sans-serif'
              }}>
                No completed backups found
              </div>
            )}
          </div>

          <div style={{ 
            display: 'flex', 
            justifyContent: 'flex-end', 
            gap: '8px'
          }}>
            <button
              onClick={() => setShowRestoreDialog(false)}
              style={{
                padding: '4px 16px',
                backgroundColor: '#c0c0c0',
                border: '2px outset #808080',
                fontSize: '11px',
                fontFamily: 'Tahoma, sans-serif',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
            <button
              onClick={() => {
                setShowRestoreDialog(false);
                alert('Restore operation would start here');
              }}
              disabled={backupJobs.filter(job => job.status === 'Completed').length === 0}
              style={{
                padding: '4px 16px',
                backgroundColor: backupJobs.filter(job => job.status === 'Completed').length > 0 ? '#c0c0c0' : '#f0f0f0',
                border: '2px outset #808080',
                fontSize: '11px',
                fontFamily: 'Tahoma, sans-serif',
                cursor: backupJobs.filter(job => job.status === 'Completed').length > 0 ? 'pointer' : 'default'
              }}
            >
              Start Restore
            </button>
          </div>
        </div>
      )}
    </div>
  );
}