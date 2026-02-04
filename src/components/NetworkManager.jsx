import React, { useState, useEffect } from 'react';
import systemManager from '../services/systemManager';

/**
 * Network Manager - Network configuration and connection management
 * Authentic Windows 97 design with network controls
 */
export default function NetworkManager() {
  const [activeTab, setActiveTab] = useState('connections');
  const [networkInterfaces, setNetworkInterfaces] = useState(systemManager.getNetworkInterfaces());
  const [selectedInterface, setSelectedInterface] = useState(null);
  const [showConfigDialog, setShowConfigDialog] = useState(false);
  const [configData, setConfigData] = useState({});
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    const observer = (event, data) => {
      switch (event) {
        case 'networkChanged':
          setNetworkInterfaces(systemManager.getNetworkInterfaces());
          break;
      }
    };

    systemManager.addObserver(observer);
    return () => systemManager.removeObserver(observer);
  }, []);

  const connectInterface = (interfaceId) => {
    try {
      systemManager.connectNetworkInterface(interfaceId, configData);
      setShowConfigDialog(false);
      setConfigData({});
    } catch (error) {
      alert(`Connection failed: ${error.message}`);
    }
  };

  const disconnectInterface = (interfaceId) => {
    try {
      systemManager.disconnectNetworkInterface(interfaceId);
    } catch (error) {
      alert(`Disconnection failed: ${error.message}`);
    }
  };

  const testConnection = async (host = 'google.com') => {
    setTestResult({ loading: true, host });
    try {
      const result = await systemManager.testConnection(host);
      setTestResult({ loading: false, ...result });
    } catch (error) {
      setTestResult({ 
        loading: false, 
        success: false, 
        error: error.message, 
        host,
        timestamp: new Date().toISOString()
      });
    }
  };

  const openConfigDialog = (interfaceData) => {
    setSelectedInterface(interfaceData);
    setConfigData({
      ipAddress: interfaceData.ipAddress || '192.168.1.100',
      subnetMask: interfaceData.subnetMask || '255.255.255.0',
      gateway: interfaceData.gateway || '192.168.1.1',
      dns: interfaceData.dns?.join(', ') || '192.168.1.1, 8.8.8.8'
    });
    setShowConfigDialog(true);
  };

  const getStatusIcon = (status) => {
    return status === 'connected' ? (
      <span style={{ color: '#00ff00', fontWeight: 'bold' }}>●</span>
    ) : (
      <span style={{ color: '#ff0000', fontWeight: 'bold' }}>○</span>
    );
  };

  const getInterfaceTypeIcon = (type) => {
    switch (type) {
      case 'ethernet':
        return '🔌';
      case 'wifi':
        return '📶';
      case 'dialup':
        return '📞';
      default:
        return '🌐';
    }
  };

  const renderConnectionsTab = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        marginBottom: '8px'
      }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => networkInterfaces.forEach(ni => {
              if (ni.status === 'disconnected') openConfigDialog(ni);
            })}
            disabled={!networkInterfaces.some(ni => ni.status === 'disconnected')}
            style={{
              padding: '4px 8px',
              backgroundColor: networkInterfaces.some(ni => ni.status === 'disconnected') ? '#c0c0c0' : '#f0f0f0',
              border: '2px outset #808080',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif',
              cursor: networkInterfaces.some(ni => ni.status === 'disconnected') ? 'pointer' : 'default'
            }}
          >
            Connect All
          </button>
          <button
            onClick={() => networkInterfaces.forEach(ni => {
              if (ni.status === 'connected') disconnectInterface(ni.id);
            })}
            disabled={!networkInterfaces.some(ni => ni.status === 'connected')}
            style={{
              padding: '4px 8px',
              backgroundColor: networkInterfaces.some(ni => ni.status === 'connected') ? '#c0c0c0' : '#f0f0f0',
              border: '2px outset #808080',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif',
              cursor: networkInterfaces.some(ni => ni.status === 'connected') ? 'pointer' : 'default'
            }}
          >
            Disconnect All
          </button>
        </div>
        <button
          onClick={() => setNetworkInterfaces(systemManager.getNetworkInterfaces())}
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
              <th style={{ padding: '4px', textAlign: 'left', border: '1px inset #808080', width: '20%' }}>Adapter</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '10%' }}>Type</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '10%' }}>Status</th>
              <th style={{ padding: '4px', textAlign: 'left', border: '1px inset #808080', width: '20%' }}>IP Address</th>
              <th style={{ padding: '4px', textAlign: 'left', border: '1px inset #808080', width: '15%' }}>Speed</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '25%' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {networkInterfaces.map((ni, index) => (
              <tr key={ni.id} style={{ 
                backgroundColor: index % 2 === 0 ? '#ffffff' : '#f0f0f0'
              }}>
                <td style={{ padding: '4px', border: '1px inset #c0c0c0' }}>
                  <div style={{ fontWeight: 'bold' }}>{ni.name}</div>
                  <div style={{ fontSize: '9px', color: '#666666' }}>{ni.driver || ni.macAddress}</div>
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0', fontSize: '16px' }}>
                  {getInterfaceTypeIcon(ni.type)}
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  {getStatusIcon(ni.status)}
                  <div style={{ fontSize: '9px' }}>{ni.status}</div>
                </td>
                <td style={{ padding: '4px', border: '1px inset #c0c0c0' }}>
                  <div>{ni.ipAddress || 'Not configured'}</div>
                  {ni.subnetMask && (
                    <div style={{ fontSize: '9px', color: '#666666' }}>
                      Mask: {ni.subnetMask}
                    </div>
                  )}
                </td>
                <td style={{ padding: '4px', border: '1px inset #c0c0c0' }}>
                  {ni.speed}
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                    {ni.status === 'connected' ? (
                      <>
                        <button
                          onClick={() => testConnection()}
                          style={{
                            padding: '2px 6px',
                            backgroundColor: '#c0c0c0',
                            border: '2px outset #808080',
                            fontSize: '9px',
                            fontFamily: 'Tahoma, sans-serif',
                            cursor: 'pointer'
                          }}
                        >
                          Test
                        </button>
                        <button
                          onClick={() => disconnectInterface(ni.id)}
                          style={{
                            padding: '2px 6px',
                            backgroundColor: '#c0c0c0',
                            border: '2px outset #808080',
                            fontSize: '9px',
                            fontFamily: 'Tahoma, sans-serif',
                            cursor: 'pointer'
                          }}
                        >
                          Disconnect
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => openConfigDialog(ni)}
                        style={{
                          padding: '2px 6px',
                          backgroundColor: '#c0c0c0',
                          border: '2px outset #808080',
                          fontSize: '9px',
                          fontFamily: 'Tahoma, sans-serif',
                          cursor: 'pointer'
                        }}
                      >
                        Connect
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Test Results */}
      {testResult && (
        <div style={{ 
          marginTop: '8px',
          padding: '8px',
          backgroundColor: '#ffffff',
          border: '2px inset #c0c0c0',
          fontSize: '10px',
          fontFamily: 'Tahoma, sans-serif'
        }}>
          <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
            Connection Test Results:
          </div>
          {testResult.loading ? (
            <div>Testing connection to {testResult.host}...</div>
          ) : testResult.success ? (
            <div style={{ color: '#00ff00' }}>
              ✓ Connection successful to {testResult.host}<br />
              Response time: {testResult.responseTime.toFixed(0)}ms<br />
              Time: {new Date(testResult.timestamp).toLocaleTimeString()}
            </div>
          ) : (
            <div style={{ color: '#ff0000' }}>
              ✗ Connection failed to {testResult.host}<br />
              Error: {testResult.error || 'Unknown error'}<br />
              Time: {new Date(testResult.timestamp).toLocaleTimeString()}
            </div>
          )}
        </div>
      )}
    </div>
  );

  const renderWirelessTab = () => {
    const wifiInterface = networkInterfaces.find(ni => ni.type === 'wifi');
    
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div style={{ 
          marginBottom: '16px',
          padding: '8px',
          backgroundColor: '#ffffff',
          border: '2px inset #c0c0c0'
        }}>
          <div style={{ fontSize: '11px', fontWeight: 'bold', marginBottom: '8px', fontFamily: 'Tahoma, sans-serif' }}>
            Wireless Network Adapter
          </div>
          <div style={{ fontSize: '10px', fontFamily: 'Tahoma, sans-serif' }}>
            Status: {getStatusIcon(wifiInterface?.status)} {wifiInterface?.status || 'Not available'}<br />
            Driver: {wifiInterface?.driver || 'Not installed'}<br />
            Signal: {wifiInterface?.status === 'connected' ? 'Connected' : 'Not connected'}
          </div>
        </div>

        <div style={{ 
          fontSize: '11px', 
          fontWeight: 'bold', 
          marginBottom: '8px',
          fontFamily: 'Tahoma, sans-serif'
        }}>
          Available Wireless Networks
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
                <th style={{ padding: '4px', textAlign: 'left', border: '1px inset #808080', width: '40%' }}>Network Name (SSID)</th>
                <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '15%' }}>Signal</th>
                <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '15%' }}>Security</th>
                <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '15%' }}>Channel</th>
                <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '15%' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {wifiInterface?.availableNetworks?.map((network, index) => (
                <tr key={index} style={{ 
                  backgroundColor: index % 2 === 0 ? '#ffffff' : '#f0f0f0'
                }}>
                  <td style={{ padding: '4px', border: '1px inset #c0c0c0' }}>
                    <div style={{ fontWeight: 'bold' }}>{network.ssid}</div>
                    <div style={{ fontSize: '9px', color: '#666666' }}>
                      {getSignalBars(network.signal)} {network.signal}% strength
                    </div>
                  </td>
                  <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                    <div style={{ color: getSignalColor(network.signal) }}>
                      {network.signal}%
                    </div>
                  </td>
                  <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                    {network.security}
                  </td>
                  <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                    {network.channel}
                  </td>
                  <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                    <button
                      onClick={() => {
                        setSelectedInterface(wifiInterface);
                        setConfigData({ ssid: network.ssid, security: network.security });
                        setShowConfigDialog(true);
                      }}
                      style={{
                        padding: '2px 6px',
                        backgroundColor: '#c0c0c0',
                        border: '2px outset #808080',
                        fontSize: '9px',
                        fontFamily: 'Tahoma, sans-serif',
                        cursor: 'pointer'
                      }}
                    >
                      Connect
                    </button>
                  </td>
                </tr>
              )) || (
                <tr>
                  <td colSpan="5" style={{ 
                    padding: '16px', 
                    textAlign: 'center', 
                    fontSize: '11px',
                    color: '#666666',
                    fontFamily: 'Tahoma, sans-serif'
                  }}>
                    No wireless adapter detected
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const getSignalBars = (signal) => {
    const bars = Math.floor(signal / 25);
    let barString = '';
    for (let i = 0; i < 4; i++) {
      barString += i < bars ? '▬' : '▭';
    }
    return barString;
  };

  const getSignalColor = (signal) => {
    if (signal >= 75) return '#00ff00';
    if (signal >= 50) return '#ffff00';
    if (signal >= 25) return '#ff8800';
    return '#ff0000';
  };

  const renderConnectionsTabButton = () => (
    <button
      onClick={() => setActiveTab('connections')}
      style={{
        padding: '4px 12px',
        marginRight: '2px',
        backgroundColor: activeTab === 'connections' ? '#c0c0c0' : '#f0f0f0',
        border: activeTab === 'connections' ? 
          '2px inset #808080' : '2px outset #c0c0c0',
        fontSize: '11px',
        fontFamily: 'Tahoma, sans-serif',
        cursor: 'pointer',
        height: '23px',
        position: 'relative',
        top: '1px'
      }}
    >
      Connections
    </button>
  );

  const renderWirelessTabButton = () => (
    <button
      onClick={() => setActiveTab('wireless')}
      style={{
        padding: '4px 12px',
        marginRight: '2px',
        backgroundColor: activeTab === 'wireless' ? '#c0c0c0' : '#f0f0f0',
        border: activeTab === 'wireless' ? 
          '2px inset #808080' : '2px outset #c0c0c0',
        fontSize: '11px',
        fontFamily: 'Tahoma, sans-serif',
        cursor: 'pointer',
        height: '23px'
      }}
    >
      Wireless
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
        Network and Dial-up Connections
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
        {renderConnectionsTabButton()}
        {renderWirelessTabButton()}
      </div>

      {/* Content Area */}
      <div style={{ 
        flex: 1, 
        padding: '8px',
        overflow: 'hidden'
      }}>
        {activeTab === 'connections' && renderConnectionsTab()}
        {activeTab === 'wireless' && renderWirelessTab()}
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
          {networkInterfaces.filter(ni => ni.status === 'connected').length} of {networkInterfaces.length} connections active
        </div>
        <div>{new Date().toLocaleTimeString()}</div>
      </div>

      {/* Configuration Dialog */}
      {showConfigDialog && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: '#c0c0c0',
          border: '2px outset #808080',
          padding: '16px',
          zIndex: 1000,
          minWidth: '400px'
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
            {selectedInterface?.type === 'wifi' ? 'Wireless Network Connection' : 'Local Area Connection'} Properties
          </div>

          {selectedInterface?.type === 'wifi' && configData.ssid ? (
            // Wireless Configuration
            <div>
              <div style={{ fontSize: '11px', marginBottom: '12px', fontFamily: 'Tahoma, sans-serif' }}>
                Connecting to wireless network: <strong>{configData.ssid}</strong>
              </div>
              
              <div style={{ marginBottom: '12px' }}>
                <label style={{ 
                  fontSize: '11px', 
                  display: 'block', 
                  marginBottom: '4px',
                  fontFamily: 'Tahoma, sans-serif'
                }}>
                  Security Type:
                </label>
                <select
                  value={configData.security || ''}
                  onChange={(e) => setConfigData({...configData, security: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '4px',
                    border: '2px inset #808080',
                    fontSize: '11px',
                    fontFamily: 'Tahoma, sans-serif',
                    backgroundColor: '#ffffff'
                  }}
                >
                  <option value="Open">Open (No security)</option>
                  <option value="WEP">WEP</option>
                  <option value="WPA">WPA</option>
                  <option value="WPA2">WPA2</option>
                </select>
              </div>

              {configData.security !== 'Open' && (
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ 
                    fontSize: '11px', 
                    display: 'block', 
                    marginBottom: '4px',
                    fontFamily: 'Tahoma, sans-serif'
                  }}>
                    Security Key:
                  </label>
                  <input
                    type="password"
                    value={configData.key || ''}
                    onChange={(e) => setConfigData({...configData, key: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '4px',
                      border: '2px inset #808080',
                      fontSize: '11px',
                      fontFamily: 'Tahoma, sans-serif'
                    }}
                  />
                </div>
              )}

              <div style={{ 
                display: 'flex', 
                justifyContent: 'flex-end', 
                gap: '8px',
                marginTop: '16px'
              }}>
                <button
                  onClick={() => setShowConfigDialog(false)}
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
                  onClick={() => connectInterface(selectedInterface.id)}
                  style={{
                    padding: '4px 16px',
                    backgroundColor: '#c0c0c0',
                    border: '2px outset #808080',
                    fontSize: '11px',
                    fontFamily: 'Tahoma, sans-serif',
                    cursor: 'pointer'
                  }}
                >
                  Connect
                </button>
              </div>
            </div>
          ) : (
            // Wired Configuration
            <div>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ 
                  fontSize: '11px', 
                  display: 'block', 
                  marginBottom: '4px',
                  fontFamily: 'Tahoma, sans-serif'
                }}>
                  IP Address:
                </label>
                <input
                  type="text"
                  value={configData.ipAddress || ''}
                  onChange={(e) => setConfigData({...configData, ipAddress: e.target.value})}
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
                  Subnet Mask:
                </label>
                <input
                  type="text"
                  value={configData.subnetMask || ''}
                  onChange={(e) => setConfigData({...configData, subnetMask: e.target.value})}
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
                  Default Gateway:
                </label>
                <input
                  type="text"
                  value={configData.gateway || ''}
                  onChange={(e) => setConfigData({...configData, gateway: e.target.value})}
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
                  DNS Servers (comma-separated):
                </label>
                <input
                  type="text"
                  value={configData.dns || ''}
                  onChange={(e) => setConfigData({...configData, dns: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '4px',
                    border: '2px inset #808080',
                    fontSize: '11px',
                    fontFamily: 'Tahoma, sans-serif'
                  }}
                />
              </div>

              <div style={{ 
                display: 'flex', 
                justifyContent: 'flex-end', 
                gap: '8px'
              }}>
                <button
                  onClick={() => setShowConfigDialog(false)}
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
                  onClick={() => connectInterface(selectedInterface.id)}
                  style={{
                    padding: '4px 16px',
                    backgroundColor: '#c0c0c0',
                    border: '2px outset #808080',
                    fontSize: '11px',
                    fontFamily: 'Tahoma, sans-serif',
                    cursor: 'pointer'
                  }}
                >
                  OK
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}