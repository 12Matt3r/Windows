import React, { useState, useEffect } from 'react';
import systemManager from '../services/systemManager';

/**
 * Task Manager - Process monitoring and management
 * Authentic Windows 97 design with process controls
 */
export default function TaskManager() {
  const [activeTab, setActiveTab] = useState('applications');
  const [processes, setProcesses] = useState(systemManager.getProcesses());
  const [services, setServices] = useState(systemManager.getServices());
  const [selectedProcess, setSelectedProcess] = useState(null);
  const [showKillDialog, setShowKillDialog] = useState(false);

  useEffect(() => {
    const observer = (event, data) => {
      switch (event) {
        case 'processUpdated':
          setProcesses([...data]);
          break;
        case 'processTerminated':
          setProcesses(systemManager.getProcesses());
          break;
        case 'serviceChanged':
          setServices(systemManager.getServices());
          break;
      }
    };

    systemManager.addObserver(observer);
    return () => systemManager.removeObserver(observer);
  }, []);

  const terminateProcess = () => {
    if (selectedProcess) {
      try {
        systemManager.terminateProcess(selectedProcess.id);
        setSelectedProcess(null);
        setShowKillDialog(false);
      } catch (error) {
        alert(`Cannot terminate process: ${error.message}`);
      }
    }
  };

  const startService = (serviceId) => {
    try {
      systemManager.startService(serviceId);
    } catch (error) {
      alert(`Cannot start service: ${error.message}`);
    }
  };

  const stopService = (serviceId) => {
    try {
      systemManager.stopService(serviceId);
    } catch (error) {
      alert(`Cannot stop service: ${error.message}`);
    }
  };

  const formatUptime = (startTime) => {
    const uptime = Date.now() - new Date(startTime).getTime();
    const hours = Math.floor(uptime / (1000 * 60 * 60));
    const minutes = Math.floor((uptime % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((uptime % (1000 * 60)) / 1000);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const renderApplicationsTab = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        marginBottom: '8px'
      }}>
        <button
          onClick={() => setShowKillDialog(true)}
          disabled={!selectedProcess}
          style={{
            padding: '4px 8px',
            backgroundColor: selectedProcess ? '#c0c0c0' : '#f0f0f0',
            border: '2px outset #808080',
            fontSize: '11px',
            fontFamily: 'Tahoma, sans-serif',
            cursor: selectedProcess ? 'pointer' : 'default',
            width: '80px'
          }}
        >
          End Task
        </button>
        <button
          onClick={() => {
            setProcesses(systemManager.getProcesses());
          }}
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
              <th style={{ padding: '4px', textAlign: 'left', border: '1px inset #808080', width: '20%' }}>Task</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '15%' }}>Status</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '15%' }}>CPU %</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '15%' }}>Memory (KB)</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '20%' }}>Uptime</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '15%' }}>Priority</th>
            </tr>
          </thead>
          <tbody>
            {processes.map((process, index) => (
              <tr 
                key={process.id}
                style={{ 
                  backgroundColor: selectedProcess?.id === process.id ? '#000080' : (index % 2 === 0 ? '#ffffff' : '#f0f0f0'),
                  color: selectedProcess?.id === process.id ? '#ffffff' : '#000000',
                  cursor: 'pointer'
                }}
                onClick={() => setSelectedProcess(process)}
                onDoubleClick={() => setSelectedProcess(process)}
              >
                <td style={{ padding: '4px', border: '1px inset #c0c0c0' }}>
                  {process.name}
                  <div style={{ fontSize: '9px', opacity: 0.8 }}>
                    {process.executable}
                  </div>
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  {process.status}
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  {process.cpuUsage.toFixed(1)}
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  {Math.round(process.memoryUsage)}
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  {formatUptime(process.startupTime)}
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  {process.priority}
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
        Total Processes: {processes.length} | Total CPU: {processes.reduce((sum, p) => sum + p.cpuUsage, 0).toFixed(1)}% | Total Memory: {Math.round(processes.reduce((sum, p) => sum + p.memoryUsage, 0))} KB
      </div>
    </div>
  );

  const renderServicesTab = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        marginBottom: '8px'
      }}>
        <div style={{ 
          display: 'flex',
          gap: '8px'
        }}>
          <button
            onClick={() => services.filter(s => s.status === 'Stopped').forEach(s => startService(s.id))}
            style={{
              padding: '4px 8px',
              backgroundColor: '#c0c0c0',
              border: '2px outset #808080',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif',
              cursor: 'pointer'
            }}
          >
            Start All
          </button>
          <button
            onClick={() => services.filter(s => s.status === 'Running').forEach(s => stopService(s.id))}
            style={{
              padding: '4px 8px',
              backgroundColor: '#c0c0c0',
              border: '2px outset #808080',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif',
              cursor: 'pointer'
            }}
          >
            Stop All
          </button>
        </div>
        <button
          onClick={() => {
            setServices(systemManager.getServices());
          }}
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
              <th style={{ padding: '4px', textAlign: 'left', border: '1px inset #808080', width: '25%' }}>Name</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '15%' }}>Status</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '15%' }}>Startup Type</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '25%' }}>Log On As</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '20%' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {services.map((service, index) => (
              <tr 
                key={service.id}
                style={{ 
                  backgroundColor: index % 2 === 0 ? '#ffffff' : '#f0f0f0'
                }}
              >
                <td style={{ padding: '4px', border: '1px inset #c0c0c0' }}>
                  <div style={{ fontWeight: 'bold' }}>{service.displayName}</div>
                  <div style={{ fontSize: '9px', color: '#666666' }}>({service.name})</div>
                  <div style={{ fontSize: '9px', color: '#666666' }}>{service.description}</div>
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  <div style={{ 
                    color: service.status === 'Running' ? '#008000' : '#ff0000',
                    fontWeight: 'bold'
                  }}>
                    {service.status}
                  </div>
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  {service.startupType}
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  LocalSystem
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                    {service.status === 'Stopped' ? (
                      <button
                        onClick={() => startService(service.id)}
                        style={{
                          padding: '2px 6px',
                          backgroundColor: '#c0c0c0',
                          border: '2px outset #808080',
                          fontSize: '9px',
                          fontFamily: 'Tahoma, sans-serif',
                          cursor: 'pointer'
                        }}
                      >
                        Start
                      </button>
                    ) : (
                      <button
                        onClick={() => stopService(service.id)}
                        style={{
                          padding: '2px 6px',
                          backgroundColor: '#c0c0c0',
                          border: '2px outset #808080',
                          fontSize: '9px',
                          fontFamily: 'Tahoma, sans-serif',
                          cursor: 'pointer'
                        }}
                      >
                        Stop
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
        Total Services: {services.length} | Running: {services.filter(s => s.status === 'Running').length} | Stopped: {services.filter(s => s.status === 'Stopped').length}
      </div>
    </div>
  );

  const renderApplicationsTabButton = () => (
    <button
      onClick={() => setActiveTab('applications')}
      style={{
        padding: '4px 12px',
        marginRight: '2px',
        backgroundColor: activeTab === 'applications' ? '#c0c0c0' : '#f0f0f0',
        border: activeTab === 'applications' ? 
          '2px inset #808080' : '2px outset #c0c0c0',
        fontSize: '11px',
        fontFamily: 'Tahoma, sans-serif',
        cursor: 'pointer',
        height: '23px',
        position: 'relative',
        top: '1px'
      }}
    >
      Applications
    </button>
  );

  const renderServicesTabButton = () => (
    <button
      onClick={() => setActiveTab('services')}
      style={{
        padding: '4px 12px',
        marginRight: '2px',
        backgroundColor: activeTab === 'services' ? '#c0c0c0' : '#f0f0f0',
        border: activeTab === 'services' ? 
          '2px inset #808080' : '2px outset #c0c0c0',
        fontSize: '11px',
        fontFamily: 'Tahoma, sans-serif',
        cursor: 'pointer',
        height: '23px'
      }}
    >
      Services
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
        Windows Task Manager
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
        {renderApplicationsTabButton()}
        {renderServicesTabButton()}
      </div>

      {/* Content Area */}
      <div style={{ 
        flex: 1, 
        padding: '8px',
        overflow: 'hidden'
      }}>
        {activeTab === 'applications' && renderApplicationsTab()}
        {activeTab === 'services' && renderServicesTab()}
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
        <div>{processes.length} processes</div>
        <div>CPU Usage: {(processes.reduce((sum, p) => sum + p.cpuUsage, 0) / processes.length).toFixed(1)}%</div>
        <div>Memory Usage: {Math.round(processes.reduce((sum, p) => sum + p.memoryUsage, 0) / 1024)} MB</div>
        <div>{new Date().toLocaleTimeString()}</div>
      </div>

      {/* End Task Dialog */}
      {showKillDialog && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: '#c0c0c0',
          border: '2px outset #808080',
          padding: '16px',
          zIndex: 1000,
          minWidth: '300px'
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
            End Task
          </div>
          <div style={{ 
            fontSize: '11px',
            fontFamily: 'Tahoma, sans-serif',
            marginBottom: '16px'
          }}>
            The application <strong>{selectedProcess?.name}</strong> is not responding.
            <br /><br />
            Do you want to end this task?
          </div>
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '8px'
          }}>
            <button
              onClick={() => setShowKillDialog(false)}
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
              onClick={terminateProcess}
              style={{
                padding: '4px 16px',
                backgroundColor: '#c0c0c0',
                border: '2px outset #808080',
                fontSize: '11px',
                fontFamily: 'Tahoma, sans-serif',
                cursor: 'pointer'
              }}
            >
              End Task
            </button>
          </div>
        </div>
      )}
    </div>
  );
}