import React, { useState, useEffect, useRef } from 'react';
import systemManager from '../services/systemManager';

/**
 * System Monitor - Real-time CPU, Memory, and Disk usage monitoring
 * Authentic Windows 97 design with performance graphs
 */
export default function SystemMonitor() {
  const [activeTab, setActiveTab] = useState('performance');
  const [systemInfo, setSystemInfo] = useState(systemManager.getSystemInfo());
  const [performanceHistory, setPerformanceHistory] = useState({
    cpu: [],
    memory: [],
    disk: []
  });
  const [networkStats, setNetworkStats] = useState({
    bytesSent: 0,
    bytesReceived: 0,
    packetsSent: 0,
    packetsReceived: 0
  });

  const maxHistoryLength = 50;

  useEffect(() => {
    const observer = (event, data) => {
      switch (event) {
        case 'metricsUpdated':
          setSystemInfo(data);
          updatePerformanceHistory(data);
          break;
        case 'processUpdated':
          // Update process-specific metrics
          break;
      }
    };

    systemManager.addObserver(observer);
    return () => systemManager.removeObserver(observer);
  }, []);

  const updatePerformanceHistory = (info) => {
    setPerformanceHistory(prev => ({
      cpu: [...prev.cpu.slice(-maxHistoryLength), info.cpu.usage].slice(-maxHistoryLength),
      memory: [...prev.memory.slice(-maxHistoryLength), 
        ((info.totalMemory - info.availableMemory) / info.totalMemory * 100)].slice(-maxHistoryLength),
      disk: [...prev.disk.slice(-maxHistoryLength), 
        (info.disk.C.used / info.disk.C.total * 100)].slice(-maxHistoryLength)
    }));
  };

  const drawGraph = (canvas, data, color) => {
    if (!canvas || !data || data.length === 0) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Clear canvas
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    // Draw grid
    ctx.strokeStyle = 'rgba(0, 255, 0, 0.2)';
    ctx.lineWidth = 1;
    
    for (let i = 0; i <= 10; i++) {
      const y = (height / 10) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Draw data line
    if (data.length > 1) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();

      data.forEach((value, index) => {
        const x = (width / (data.length - 1)) * index;
        const y = height - (height / 100) * value;

        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });

      ctx.stroke();
    }
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 KB';
    const k = 1024;
    const sizes = ['KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const formatUptime = (startTime) => {
    const uptime = Date.now() - new Date(startTime).getTime();
    const hours = Math.floor(uptime / (1000 * 60 * 60));
    const minutes = Math.floor((uptime % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}:${minutes.toString().padStart(2, '0')}`;
  };

  const cpuGraphRef = useRef(null);
  const memoryGraphRef = useRef(null);
  const diskGraphRef = useRef(null);

  useEffect(() => {
    if (cpuGraphRef.current) {
      drawGraph(cpuGraphRef.current, performanceHistory.cpu, '#00A800');
    }
    if (memoryGraphRef.current) {
      drawGraph(memoryGraphRef.current, performanceHistory.memory, '#0000FF');
    }
    if (diskGraphRef.current) {
      drawGraph(diskGraphRef.current, performanceHistory.disk, '#FF0000');
    }
  }, [performanceHistory]);

  const renderPerformanceTab = () => (
    <div>
      <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
        {/* CPU Usage */}
        <div style={{ 
          width: '300px',
          backgroundColor: '#ffffff',
          padding: '8px',
          border: '2px outset #c0c0c0'
        }}>
          <div style={{ 
            fontSize: '11px', 
            fontWeight: 'bold', 
            marginBottom: '8px',
            fontFamily: 'Tahoma, sans-serif'
          }}>
            CPU Usage
          </div>
          <div style={{ 
            fontSize: '24px', 
            fontWeight: 'bold', 
            color: '#00A800',
            fontFamily: 'Tahoma, sans-serif',
            textAlign: 'center'
          }}>
            {systemInfo.cpu.usage.toFixed(1)}%
          </div>
          <canvas 
            ref={cpuGraphRef}
            width="280" 
            height="120" 
            style={{ 
              border: '1px inset #808080',
              width: '280px',
              height: '120px'
            }}
          />
          <div style={{ 
            fontSize: '10px', 
            marginTop: '4px',
            fontFamily: 'Tahoma, sans-serif'
          }}>
            {systemInfo.cpu.name} - {systemInfo.cpu.speed}
          </div>
        </div>

        {/* Memory Usage */}
        <div style={{ 
          width: '300px',
          backgroundColor: '#ffffff',
          padding: '8px',
          border: '2px outset #c0c0c0'
        }}>
          <div style={{ 
            fontSize: '11px', 
            fontWeight: 'bold', 
            marginBottom: '8px',
            fontFamily: 'Tahoma, sans-serif'
          }}>
            Memory Usage
          </div>
          <div style={{ 
            fontSize: '24px', 
            fontWeight: 'bold', 
            color: '#0000FF',
            fontFamily: 'Tahoma, sans-serif',
            textAlign: 'center'
          }}>
            {(((systemInfo.totalMemory - systemInfo.availableMemory) / systemInfo.totalMemory) * 100).toFixed(1)}%
          </div>
          <canvas 
            ref={memoryGraphRef}
            width="280" 
            height="120" 
            style={{ 
              border: '1px inset #808080',
              width: '280px',
              height: '120px'
            }}
          />
          <div style={{ 
            fontSize: '10px', 
            marginTop: '4px',
            fontFamily: 'Tahoma, sans-serif'
          }}>
            {formatBytes(systemInfo.totalMemory - systemInfo.availableMemory)} / {formatBytes(systemInfo.totalMemory)}
          </div>
        </div>
      </div>

      {/* Disk Usage */}
      <div style={{ 
        width: '620px',
        backgroundColor: '#ffffff',
        padding: '8px',
        border: '2px outset #c0c0c0'
      }}>
        <div style={{ 
          fontSize: '11px', 
          fontWeight: 'bold', 
          marginBottom: '8px',
          fontFamily: 'Tahoma, sans-serif'
        }}>
          Disk Usage (C:)
        </div>
        <canvas 
          ref={diskGraphRef}
          width="600" 
          height="120" 
          style={{ 
            border: '1px inset #808080',
            width: '600px',
            height: '120px'
          }}
        />
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          marginTop: '4px',
          fontSize: '10px',
          fontFamily: 'Tahoma, sans-serif'
        }}>
          <div>Used: {formatBytes(systemInfo.disk.C.used)}</div>
          <div>Free: {formatBytes(systemInfo.disk.C.free)}</div>
          <div>Total: {formatBytes(systemInfo.disk.C.total)}</div>
          <div>File System: {systemInfo.disk.C.fileSystem}</div>
        </div>
      </div>
    </div>
  );

  const renderProcessesTab = () => {
    const processes = systemManager.getProcesses();
    
    return (
      <div style={{ 
        backgroundColor: '#ffffff',
        border: '2px inset #c0c0c0',
        padding: '8px'
      }}>
        <div style={{ 
          fontSize: '11px', 
          fontWeight: 'bold', 
          marginBottom: '8px',
          fontFamily: 'Tahoma, sans-serif'
        }}>
          Running Processes
        </div>
        <table style={{ 
          width: '100%',
          borderCollapse: 'collapse',
          fontFamily: 'Tahoma, sans-serif',
          fontSize: '11px'
        }}>
          <thead>
            <tr style={{ 
              backgroundColor: '#c0c0c0',
              border: '1px outset #808080'
            }}>
              <th style={{ padding: '4px', textAlign: 'left', border: '1px inset #808080' }}>Process Name</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080' }}>CPU %</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080' }}>Memory (KB)</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080' }}>Priority</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {processes.map((process, index) => (
              <tr key={process.id} style={{ 
                backgroundColor: index % 2 === 0 ? '#ffffff' : '#f0f0f0'
              }}>
                <td style={{ padding: '4px', border: '1px inset #c0c0c0' }}>
                  {process.name}
                  <div style={{ fontSize: '9px', color: '#666666' }}>
                    {process.executable}
                  </div>
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  {process.cpuUsage.toFixed(1)}
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  {Math.round(process.memoryUsage)}
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  {process.priority}
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  {process.status}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ 
          marginTop: '8px',
          fontSize: '10px',
          fontFamily: 'Tahoma, sans-serif'
        }}>
          Total Processes: {processes.length}
        </div>
      </div>
    );
  };

  const renderPerformanceTabButton = () => (
    <button
      onClick={() => setActiveTab('performance')}
      style={{
        padding: '4px 12px',
        marginRight: '2px',
        backgroundColor: activeTab === 'performance' ? '#c0c0c0' : '#f0f0f0',
        border: activeTab === 'performance' ? 
          '2px inset #808080' : '2px outset #c0c0c0',
        fontSize: '11px',
        fontFamily: 'Tahoma, sans-serif',
        cursor: 'pointer',
        height: '23px',
        position: 'relative',
        top: '1px'
      }}
    >
      Performance
    </button>
  );

  const renderProcessesTabButton = () => (
    <button
      onClick={() => setActiveTab('processes')}
      style={{
        padding: '4px 12px',
        marginRight: '2px',
        backgroundColor: activeTab === 'processes' ? '#c0c0c0' : '#f0f0f0',
        border: activeTab === 'processes' ? 
          '2px inset #808080' : '2px outset #c0c0c0',
        fontSize: '11px',
        fontFamily: 'Tahoma, sans-serif',
        cursor: 'pointer',
        height: '23px'
      }}
    >
      Processes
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
        System Monitor - Performance Monitor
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
        {renderPerformanceTabButton()}
        {renderProcessesTabButton()}
      </div>

      {/* Content Area */}
      <div style={{ 
        flex: 1, 
        padding: '8px',
        overflow: 'auto'
      }}>
        {activeTab === 'performance' && renderPerformanceTab()}
        {activeTab === 'processes' && renderProcessesTab()}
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
        <div>CPU: {systemInfo.cpu.usage.toFixed(1)}% | Memory: {(((systemInfo.totalMemory - systemInfo.availableMemory) / systemInfo.totalMemory) * 100).toFixed(1)}%</div>
        <div>{new Date().toLocaleTimeString()}</div>
      </div>
    </div>
  );
}