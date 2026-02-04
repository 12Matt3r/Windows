import React, { useState, useEffect } from 'react';
import systemManager from '../services/systemManager';

/**
 * Device Manager - Hardware device management and configuration
 * Authentic Windows 97 design with device tree view
 */
export default function DeviceManager() {
  const [activeTab, setActiveTab] = useState('devices');
  const [devices, setDevices] = useState(systemManager.getDevices());
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [expandedCategories, setExpandedCategories] = useState(new Set());
  const [showPropertiesDialog, setShowPropertiesDialog] = useState(false);
  const [showDriverDialog, setShowDriverDialog] = useState(false);

  useEffect(() => {
    const observer = (event, data) => {
      switch (event) {
        case 'deviceUpdated':
          setDevices(systemManager.getDevices());
          break;
      }
    };

    systemManager.addObserver(observer);
    return () => systemManager.removeObserver(observer);
  }, []);

  const groupDevicesByType = () => {
    const grouped = {};
    devices.forEach(device => {
      if (!grouped[device.type]) {
        grouped[device.type] = [];
      }
      grouped[device.type].push(device);
    });
    return grouped;
  };

  const getDeviceIcon = (device) => {
    switch (device.type) {
      case 'Processor':
        return '🖥️';
      case 'Memory':
        return '💾';
      case 'Disk Drive':
        return '💿';
      case 'Network Adapter':
        return '🌐';
      case 'Sound Device':
        return '🔊';
      case 'Display Adapter':
        return '🖱️';
      case 'Keyboard':
        return '⌨️';
      case 'Mouse':
        return '🖲️';
      default:
        return '🔧';
    }
  };

  const getDeviceStatusColor = (status) => {
    switch (status) {
      case 'Running':
      case 'OK':
        return '#00aa00';
      case 'Warning':
        return '#ff8800';
      case 'Error':
      case 'Stopped':
        return '#ff0000';
      default:
        return '#666666';
    }
  };

  const toggleCategory = (category) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  const updateDeviceDriver = (deviceId) => {
    try {
      systemManager.updateDeviceDriver(deviceId);
      setShowDriverDialog(false);
    } catch (error) {
      alert(`Driver update failed: ${error.message}`);
    }
  };

  const renderDevicesTree = () => {
    const groupedDevices = groupDevicesByType();
    const categories = Object.keys(groupedDevices).sort();

    return (
      <div style={{ 
        height: '100%',
        overflow: 'auto',
        fontFamily: 'Tahoma, sans-serif',
        fontSize: '11px'
      }}>
        {categories.map(category => (
          <div key={category}>
            <div 
              style={{ 
                padding: '4px 8px',
                backgroundColor: selectedDevice?.type === category ? '#000080' : '#c0c0c0',
                color: selectedDevice?.type === category ? '#ffffff' : '#000000',
                cursor: 'pointer',
                border: '1px outset #808080',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontWeight: 'bold'
              }}
              onClick={() => toggleCategory(category)}
            >
              {expandedCategories.has(category) ? '−' : '+'} {category} ({groupedDevices[category].length})
            </div>
            
            {expandedCategories.has(category) && (
              <div style={{ marginLeft: '16px' }}>
                {groupedDevices[category].map(device => (
                  <div
                    key={device.id}
                    style={{
                      padding: '4px 16px',
                      backgroundColor: selectedDevice?.id === device.id ? '#000080' : 
                                     (devices.indexOf(device) % 2 === 0 ? '#ffffff' : '#f0f0f0'),
                      color: selectedDevice?.id === device.id ? '#ffffff' : '#000000',
                      cursor: 'pointer',
                      border: '1px inset #c0c0c0',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                    onClick={() => setSelectedDevice(device)}
                  >
                    <span style={{ fontSize: '16px' }}>
                      {getDeviceIcon(device)}
                    </span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 'bold' }}>{device.name}</div>
                      <div style={{ 
                        fontSize: '9px',
                        color: getDeviceStatusColor(device.status)
                      }}>
                        Status: {device.status}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderPropertiesTab = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {!selectedDevice ? (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          color: '#666666',
          fontSize: '11px',
          fontFamily: 'Tahoma, sans-serif'
        }}>
          Select a device to view properties
        </div>
      ) : (
        <div style={{ flex: 1, overflow: 'auto' }}>
          {/* General Tab */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{ 
              backgroundColor: '#c0c0c0',
              padding: '4px 8px',
              border: '1px outset #808080',
              fontWeight: 'bold',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif'
            }}>
              General
            </div>
            <div style={{ 
              padding: '8px',
              backgroundColor: '#ffffff',
              border: '1px inset #c0c0c0',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif'
            }}>
              <div style={{ display: 'flex', gap: '16px', marginBottom: '12px' }}>
                <div style={{ fontSize: '32px' }}>
                  {getDeviceIcon(selectedDevice)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                    {selectedDevice.name}
                  </div>
                  <div style={{ color: '#666666', marginBottom: '4px' }}>
                    Device type: {selectedDevice.type}
                  </div>
                  <div style={{ 
                    color: getDeviceStatusColor(selectedDevice.status),
                    fontWeight: 'bold'
                  }}>
                    Device status: {selectedDevice.status}
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '8px' }}>
                <strong>Location:</strong> {selectedDevice.location}
              </div>
              <div style={{ marginBottom: '8px' }}>
                <strong>Manufacturer:</strong> {selectedDevice.manufacturer}
              </div>

              {selectedDevice.properties && (
                <div>
                  <strong>Device-specific properties:</strong>
                  {Object.entries(selectedDevice.properties).map(([key, value]) => (
                    <div key={key} style={{ marginLeft: '16px' }}>
                      {key}: {value}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Resources Tab */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{ 
              backgroundColor: '#c0c0c0',
              padding: '4px 8px',
              border: '1px outset #808080',
              fontWeight: 'bold',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif'
            }}>
              Resources
            </div>
            <div style={{ 
              padding: '8px',
              backgroundColor: '#ffffff',
              border: '1px inset #c0c0c0',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif'
            }}>
              {selectedDevice.resources && selectedDevice.resources.length > 0 ? (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#c0c0c0' }}>
                      <th style={{ padding: '4px', textAlign: 'left', border: '1px inset #808080' }}>Resource Type</th>
                      <th style={{ padding: '4px', textAlign: 'left', border: '1px inset #808080' }}>Setting</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedDevice.resources.map((resource, index) => (
                      <tr key={index} style={{ 
                        backgroundColor: index % 2 === 0 ? '#ffffff' : '#f0f0f0'
                      }}>
                        <td style={{ padding: '4px', border: '1px inset #c0c0c0' }}>
                          {resource.type}
                        </td>
                        <td style={{ padding: '4px', border: '1px inset #c0c0c0' }}>
                          {resource.address || resource.number || resource.size}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div>No resource information available</div>
              )}
            </div>
          </div>

          {/* Driver Tab */}
          <div>
            <div style={{ 
              backgroundColor: '#c0c0c0',
              padding: '4px 8px',
              border: '1px outset #808080',
              fontWeight: 'bold',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif'
            }}>
              Driver
            </div>
            <div style={{ 
              padding: '8px',
              backgroundColor: '#ffffff',
              border: '1px inset #c0c0c0',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif'
            }}>
              <div style={{ marginBottom: '8px' }}>
                <strong>Driver Provider:</strong> {selectedDevice.manufacturer}
              </div>
              <div style={{ marginBottom: '8px' }}>
                <strong>Driver Date:</strong> {selectedDevice.driverDate}
              </div>
              <div style={{ marginBottom: '8px' }}>
                <strong>Driver Version:</strong> {selectedDevice.driverVersion}
              </div>
              
              <div style={{ 
                display: 'flex', 
                gap: '8px', 
                marginTop: '12px'
              }}>
                <button
                  onClick={() => setShowDriverDialog(true)}
                  style={{
                    padding: '4px 12px',
                    backgroundColor: '#c0c0c0',
                    border: '2px outset #808080',
                    fontSize: '11px',
                    fontFamily: 'Tahoma, sans-serif',
                    cursor: 'pointer'
                  }}
                >
                  Update Driver...
                </button>
                <button
                  style={{
                    padding: '4px 12px',
                    backgroundColor: '#c0c0c0',
                    border: '2px outset #808080',
                    fontSize: '11px',
                    fontFamily: 'Tahoma, sans-serif',
                    cursor: 'pointer'
                  }}
                >
                  Roll Back Driver
                </button>
                <button
                  style={{
                    padding: '4px 12px',
                    backgroundColor: '#c0c0c0',
                    border: '2px outset #808080',
                    fontSize: '11px',
                    fontFamily: 'Tahoma, sans-serif',
                    cursor: 'pointer'
                  }}
                >
                  Disable
                </button>
                <button
                  style={{
                    padding: '4px 12px',
                    backgroundColor: '#c0c0c0',
                    border: '2px outset #808080',
                    fontSize: '11px',
                    fontFamily: 'Tahoma, sans-serif',
                    cursor: 'pointer'
                  }}
                >
                  Uninstall
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderDevicesByType = () => {
    const groupedDevices = groupDevicesByType();
    
    return (
      <div style={{ 
        height: '100%',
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
              <th style={{ padding: '4px', textAlign: 'left', border: '1px inset #808080', width: '30%' }}>Device</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '15%' }}>Type</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '15%' }}>Status</th>
              <th style={{ padding: '4px', textAlign: 'left', border: '1px inset #808080', width: '25%' }}>Location</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '15%' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {devices.map((device, index) => (
              <tr 
                key={device.id}
                style={{ 
                  backgroundColor: selectedDevice?.id === device.id ? '#000080' : 
                                 (index % 2 === 0 ? '#ffffff' : '#f0f0f0'),
                  color: selectedDevice?.id === device.id ? '#ffffff' : '#000000',
                  cursor: 'pointer'
                }}
                onClick={() => setSelectedDevice(device)}
              >
                <td style={{ padding: '4px', border: '1px inset #c0c0c0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '16px' }}>
                      {getDeviceIcon(device)}
                    </span>
                    <div>
                      <div style={{ fontWeight: 'bold' }}>{device.name}</div>
                      <div style={{ fontSize: '9px', opacity: 0.8 }}>
                        {device.manufacturer}
                      </div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  {device.type}
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  <div style={{ 
                    color: getDeviceStatusColor(device.status),
                    fontWeight: 'bold'
                  }}>
                    {device.status}
                  </div>
                </td>
                <td style={{ padding: '4px', border: '1px inset #c0c0c0' }}>
                  {device.location}
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowPropertiesDialog(true);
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
                    Properties
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderDevicesTabButton = () => (
    <button
      onClick={() => setActiveTab('devices')}
      style={{
        padding: '4px 12px',
        marginRight: '2px',
        backgroundColor: activeTab === 'devices' ? '#c0c0c0' : '#f0f0f0',
        border: activeTab === 'devices' ? 
          '2px inset #808080' : '2px outset #c0c0c0',
        fontSize: '11px',
        fontFamily: 'Tahoma, sans-serif',
        cursor: 'pointer',
        height: '23px',
        position: 'relative',
        top: '1px'
      }}
    >
      Devices by Type
    </button>
  );

  const renderPropertiesTabButton = () => (
    <button
      onClick={() => setActiveTab('properties')}
      style={{
        padding: '4px 12px',
        marginRight: '2px',
        backgroundColor: activeTab === 'properties' ? '#c0c0c0' : '#f0f0f0',
        border: activeTab === 'properties' ? 
          '2px inset #808080' : '2px outset #c0c0c0',
        fontSize: '11px',
        fontFamily: 'Tahoma, sans-serif',
        cursor: 'pointer',
        height: '23px'
      }}
    >
      Properties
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
        Device Manager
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

      {/* Toolbar */}
      <div style={{
        backgroundColor: '#c0c0c0',
        borderBottom: '1px outset #808080',
        padding: '4px 8px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', gap: '8px' }}>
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
            Action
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
            View
          </button>
        </div>
        <button
          onClick={() => setDevices(systemManager.getDevices())}
          style={{
            padding: '4px 8px',
            backgroundColor: '#c0c0c0',
            border: '2px outset #808080',
            fontSize: '11px',
            fontFamily: 'Tahoma, sans-serif',
            cursor: 'pointer'
          }}
        >
          Refresh
        </button>
      </div>

      {/* Tab Bar */}
      <div style={{
        backgroundColor: '#c0c0c0',
        borderBottom: '1px outset #808080',
        padding: '4px 8px',
        display: 'flex'
      }}>
        {renderDevicesTabButton()}
        {renderPropertiesTabButton()}
      </div>

      {/* Content Area */}
      <div style={{ 
        flex: 1, 
        display: 'flex',
        overflow: 'hidden'
      }}>
        <div style={{ 
          width: '300px',
          backgroundColor: '#ffffff',
          border: '2px inset #c0c0c0',
          margin: '8px'
        }}>
          {renderDevicesTree()}
        </div>
        
        <div style={{ 
          flex: 1,
          padding: '8px',
          overflow: 'hidden'
        }}>
          {activeTab === 'devices' && renderDevicesByType()}
          {activeTab === 'properties' && renderPropertiesTab()}
        </div>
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
        <div>{devices.length} devices</div>
        <div>{new Date().toLocaleTimeString()}</div>
      </div>

      {/* Driver Update Dialog */}
      {showDriverDialog && selectedDevice && (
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
            Update Device Driver
          </div>

          <div style={{ marginBottom: '16px', fontSize: '11px', fontFamily: 'Tahoma, sans-serif' }}>
            <div style={{ marginBottom: '8px' }}>
              <strong>Device:</strong> {selectedDevice.name}
            </div>
            <div style={{ marginBottom: '8px' }}>
              <strong>Current Driver Version:</strong> {selectedDevice.driverVersion}
            </div>
            <div style={{ marginBottom: '16px' }}>
              <strong>Driver Date:</strong> {selectedDevice.driverDate}
            </div>
            
            <div style={{ marginBottom: '12px' }}>
              <strong>What do you want Windows to do?</strong>
            </div>
            
            <div style={{ marginBottom: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input type="radio" name="updateMethod" defaultChecked />
                <span>Search for a suitable driver in my location (recommended)</span>
              </label>
            </div>
            
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input type="radio" name="updateMethod" />
                <span>Display a list of the known drivers for this device so that I can choose a specific driver</span>
              </label>
            </div>
          </div>

          <div style={{ 
            display: 'flex', 
            justifyContent: 'flex-end', 
            gap: '8px'
          }}>
            <button
              onClick={() => setShowDriverDialog(false)}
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
              onClick={() => updateDeviceDriver(selectedDevice.id)}
              style={{
                padding: '4px 16px',
                backgroundColor: '#c0c0c0',
                border: '2px outset #808080',
                fontSize: '11px',
                fontFamily: 'Tahoma, sans-serif',
                cursor: 'pointer'
              }}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Device Properties Dialog */}
      {showPropertiesDialog && selectedDevice && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: '#c0c0c0',
          border: '2px outset #808080',
          padding: '0',
          zIndex: 1000,
          minWidth: '500px'
        }}>
          <div style={{
            backgroundColor: '#000080',
            color: '#ffffff',
            padding: '4px 8px',
            fontSize: '11px',
            fontFamily: 'Tahoma, sans-serif',
            fontWeight: 'bold'
          }}>
            {selectedDevice.name} Properties
          </div>

          <div style={{ padding: '16px' }}>
            <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
              <div style={{ fontSize: '32px' }}>
                {getDeviceIcon(selectedDevice)}
              </div>
              <div>
                <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                  {selectedDevice.name}
                </div>
                <div style={{ color: '#666666', marginBottom: '4px' }}>
                  {selectedDevice.type}
                </div>
                <div style={{ color: getDeviceStatusColor(selectedDevice.status) }}>
                  Status: {selectedDevice.status}
                </div>
              </div>
            </div>

            <div style={{ 
              display: 'flex', 
              justifyContent: 'flex-end'
            }}>
              <button
                onClick={() => setShowPropertiesDialog(false)}
                style={{
                  padding: '4px 16px',
                  backgroundColor: '#c0c0c0',
                  border: '2px outset #808080',
                  fontSize: '11px',
                  fontFamily: 'Tahoma, sans-serif',
                  cursor: 'pointer'
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}