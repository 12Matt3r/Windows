import React, { useState, useEffect } from 'react';
import systemManager from '../services/systemManager';

/**
 * Services Manager - System services control and management
 * Authentic Windows 97 design with service controls
 */
export default function ServicesManager() {
  const [services, setServices] = useState(systemManager.getServices());
  const [selectedService, setSelectedService] = useState(null);
  const [showPropertiesDialog, setShowPropertiesDialog] = useState(false);
  const [showDependencyDialog, setShowDependencyDialog] = useState(false);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const observer = (event, data) => {
      switch (event) {
        case 'serviceChanged':
          setServices(systemManager.getServices());
          break;
      }
    };

    systemManager.addObserver(observer);
    return () => systemManager.removeObserver(observer);
  }, []);

  const filteredServices = services.filter(service => {
    switch (filter) {
      case 'running':
        return service.status === 'Running';
      case 'stopped':
        return service.status === 'Stopped';
      default:
        return true;
    }
  });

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

  const restartService = (serviceId) => {
    try {
      stopService(serviceId);
      setTimeout(() => {
        startService(serviceId);
      }, 1000);
    } catch (error) {
      alert(`Cannot restart service: ${error.message}`);
    }
  };

  const getServiceIcon = (service) => {
    switch (service.status) {
      case 'Running':
        return '▶️';
      case 'Stopped':
        return '⏹️';
      case 'Paused':
        return '⏸️';
      case 'Starting':
        return '🔄';
      case 'Stopping':
        return '🔄';
      default:
        return '❓';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Running':
        return '#00aa00';
      case 'Stopped':
        return '#ff0000';
      case 'Paused':
        return '#ff8800';
      case 'Starting':
      case 'Stopping':
        return '#0088ff';
      default:
        return '#666666';
    }
  };

  const getStartupTypeIcon = (startupType) => {
    switch (startupType) {
      case 'Automatic':
        return '⚡';
      case 'Manual':
        return '🛠️';
      case 'Disabled':
        return '⛔';
      default:
        return '❓';
    }
  };

  const renderServiceRow = (service, index) => (
    <tr
      key={service.id}
      style={{
        backgroundColor: selectedService?.id === service.id ? '#000080' : 
                         (index % 2 === 0 ? '#ffffff' : '#f0f0f0'),
        color: selectedService?.id === service.id ? '#ffffff' : '#000000',
        cursor: 'pointer'
      }}
      onClick={() => setSelectedService(service)}
    >
      <td style={{ padding: '4px', border: '1px inset #c0c0c0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '16px' }}>
            {getServiceIcon(service)}
          </span>
          <div>
            <div style={{ fontWeight: 'bold' }}>{service.displayName}</div>
            <div style={{ fontSize: '9px', opacity: 0.8 }}>
              ({service.name})
            </div>
          </div>
        </div>
      </td>
      <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
        <div style={{ 
          color: getStatusColor(service.status),
          fontWeight: 'bold',
          fontSize: '10px'
        }}>
          {service.status}
        </div>
      </td>
      <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
        <div style={{ fontSize: '10px' }}>
          {getStartupTypeIcon(service.startupType)} {service.startupType}
        </div>
      </td>
      <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
        <div style={{ fontSize: '9px' }}>
          LocalSystem
        </div>
      </td>
      <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
        <div style={{ display: 'flex', gap: '2px', justifyContent: 'center' }}>
          {service.status === 'Stopped' && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                startService(service.id);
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
              Start
            </button>
          )}
          {service.status === 'Running' && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  stopService(service.id);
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
                Stop
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  restartService(service.id);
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
                Restart
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  );

  const renderServicesList = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Filters */}
      <div style={{ 
        display: 'flex', 
        gap: '8px', 
        marginBottom: '8px',
        alignItems: 'center'
      }}>
        <span style={{ fontSize: '11px', fontFamily: 'Tahoma, sans-serif' }}>
          Filter:
        </span>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          style={{
            padding: '4px',
            border: '2px inset #808080',
            fontSize: '11px',
            fontFamily: 'Tahoma, sans-serif',
            backgroundColor: '#ffffff'
          }}
        >
          <option value="all">All Services</option>
          <option value="running">Running</option>
          <option value="stopped">Stopped</option>
        </select>

        <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
          <button
            onClick={() => {
              const running = services.filter(s => s.status === 'Running');
              running.forEach(s => stopService(s.id));
            }}
            disabled={!services.some(s => s.status === 'Running')}
            style={{
              padding: '4px 8px',
              backgroundColor: services.some(s => s.status === 'Running') ? '#c0c0c0' : '#f0f0f0',
              border: '2px outset #808080',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif',
              cursor: services.some(s => s.status === 'Running') ? 'pointer' : 'default'
            }}
          >
            Stop All
          </button>
          <button
            onClick={() => {
              const stopped = services.filter(s => s.status === 'Stopped');
              stopped.forEach(s => startService(s.id));
            }}
            disabled={!services.some(s => s.status === 'Stopped')}
            style={{
              padding: '4px 8px',
              backgroundColor: services.some(s => s.status === 'Stopped') ? '#c0c0c0' : '#f0f0f0',
              border: '2px outset #808080',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif',
              cursor: services.some(s => s.status === 'Stopped') ? 'pointer' : 'default'
            }}
          >
            Start All
          </button>
          <button
            onClick={() => setServices(systemManager.getServices())}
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
      </div>

      {/* Services Table */}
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
              <th style={{ padding: '4px', textAlign: 'left', border: '1px inset #808080', width: '35%' }}>Name</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '15%' }}>Status</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '15%' }}>Startup Type</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '15%' }}>Log On As</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '20%' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredServices.map((service, index) => renderServiceRow(service, index))}
          </tbody>
        </table>
      </div>

      {/* Summary */}
      <div style={{ 
        marginTop: '8px',
        fontSize: '10px',
        fontFamily: 'Tahoma, sans-serif'
      }}>
        Total Services: {filteredServices.length} | 
        Running: {filteredServices.filter(s => s.status === 'Running').length} | 
        Stopped: {filteredServices.filter(s => s.status === 'Stopped').length}
      </div>
    </div>
  );

  const renderServiceProperties = () => {
    if (!selectedService) {
      return (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          color: '#666666',
          fontSize: '11px',
          fontFamily: 'Tahoma, sans-serif'
        }}>
          Select a service to view properties
        </div>
      );
    }

    return (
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
                {getServiceIcon(selectedService)}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                  {selectedService.displayName}
                </div>
                <div style={{ color: '#666666', marginBottom: '4px' }}>
                  Service name: {selectedService.name}
                </div>
                <div style={{ marginBottom: '8px' }}>
                  {selectedService.description}
                </div>
                <div style={{ 
                  color: getStatusColor(selectedService.status),
                  fontWeight: 'bold'
                }}>
                  Service status: {selectedService.status}
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <strong>Path to executable:</strong><br />
                C:\Windows\System32\services.exe
              </div>
              <div>
                <strong>Startup type:</strong><br />
                {getStartupTypeIcon(selectedService.startupType)} {selectedService.startupType}
              </div>
            </div>
          </div>
        </div>

        {/* Log On Tab */}
        <div style={{ marginBottom: '16px' }}>
          <div style={{ 
            backgroundColor: '#c0c0c0',
            padding: '4px 8px',
            border: '1px outset #808080',
            fontWeight: 'bold',
            fontSize: '11px',
            fontFamily: 'Tahoma, sans-serif'
          }}>
            Log On
          </div>
          <div style={{ 
            padding: '8px',
            backgroundColor: '#ffffff',
            border: '1px inset #c0c0c0',
            fontSize: '11px',
            fontFamily: 'Tahoma, sans-serif'
          }}>
            <div style={{ marginBottom: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input type="radio" name="logOnAs" defaultChecked />
                <span>Local System account</span>
              </label>
              <div style={{ marginLeft: '24px', fontSize: '9px', color: '#666666' }}>
                The Local System account has extensive privileges on the local computer and acts as the computer on the network.
              </div>
            </div>

            <div style={{ marginBottom: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input type="radio" name="logOnAs" />
                <span>This account:</span>
              </label>
              <div style={{ marginLeft: '24px' }}>
                <input 
                  type="text" 
                  value=".\Administrator" 
                  style={{
                    width: '200px',
                    padding: '2px',
                    border: '2px inset #808080',
                    fontSize: '11px',
                    fontFamily: 'Tahoma, sans-serif'
                  }}
                  readOnly
                />
                <div style={{ marginTop: '4px' }}>
                  <input 
                    type="password" 
                    placeholder="Password" 
                    style={{
                      width: '200px',
                      padding: '2px',
                      border: '2px inset #808080',
                      fontSize: '11px',
                      fontFamily: 'Tahoma, sans-serif'
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dependencies Tab */}
        <div>
          <div style={{ 
            backgroundColor: '#c0c0c0',
            padding: '4px 8px',
            border: '1px outset #808080',
            fontWeight: 'bold',
            fontSize: '11px',
            fontFamily: 'Tahoma, sans-serif'
          }}>
            Dependencies
          </div>
          <div style={{ 
            padding: '8px',
            backgroundColor: '#ffffff',
            border: '1px inset #c0c0c0',
            fontSize: '11px',
            fontFamily: 'Tahoma, sans-serif'
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <strong>This service depends on the following system components:</strong>
                {selectedService.dependencies && selectedService.dependencies.length > 0 ? (
                  <ul style={{ marginTop: '8px', paddingLeft: '16px' }}>
                    {selectedService.dependencies.map(dep => (
                      <li key={dep}>{dep}</li>
                    ))}
                  </ul>
                ) : (
                  <div style={{ marginTop: '8px', color: '#666666' }}>
                    None
                  </div>
                )}
              </div>
              <div>
                <strong>The following system components depend on this service:</strong>
                <div style={{ marginTop: '8px', color: '#666666' }}>
                  None
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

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
        Services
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
        gap: '8px',
        alignItems: 'center'
      }}>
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
          onClick={() => setShowPropertiesDialog(true)}
          disabled={!selectedService}
          style={{
            padding: '4px 8px',
            backgroundColor: selectedService ? '#c0c0c0' : '#f0f0f0',
            border: '2px outset #808080',
            fontSize: '11px',
            fontFamily: 'Tahoma, sans-serif',
            cursor: selectedService ? 'pointer' : 'default'
          }}
        >
          Properties
        </button>
        <div style={{ marginLeft: 'auto', fontSize: '10px', fontFamily: 'Tahoma, sans-serif' }}>
          {selectedService ? selectedService.displayName : 'No service selected'}
        </div>
      </div>

      {/* Content Area */}
      <div style={{ 
        flex: 1, 
        display: 'flex',
        overflow: 'hidden'
      }}>
        <div style={{ 
          flex: 2,
          padding: '8px'
        }}>
          {renderServicesList()}
        </div>
        
        <div style={{ 
          flex: 1,
          padding: '8px',
          borderLeft: '1px outset #808080'
        }}>
          {showPropertiesDialog ? (
            renderServiceProperties()
          ) : (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              color: '#666666',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif',
              textAlign: 'center'
            }}>
              <div>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚙️</div>
                <div>Click "Properties" to view</div>
                <div>service configuration</div>
                <div style={{ marginTop: '16px' }}>or select a service</div>
                <div>to see its details</div>
              </div>
            </div>
          )}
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
        <div>
          {filteredServices.filter(s => s.status === 'Running').length} of {filteredServices.length} services running
        </div>
        <div>{new Date().toLocaleTimeString()}</div>
      </div>

      {/* Service Properties Dialog */}
      {showPropertiesDialog && selectedService && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: '#c0c0c0',
          border: '2px outset #808080',
          padding: '0',
          zIndex: 1000,
          minWidth: '600px'
        }}>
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
            {selectedService.displayName} Properties
            <button
              onClick={() => setShowPropertiesDialog(false)}
              style={{
                width: '18px',
                height: '16px',
                backgroundColor: '#c0c0c0',
                border: '2px outset #808080',
                fontSize: '10px',
                cursor: 'pointer'
              }}
            >
              ×
            </button>
          </div>

          <div style={{ padding: '16px', maxHeight: '400px', overflow: 'auto' }}>
            {renderServiceProperties()}
          </div>

          <div style={{
            backgroundColor: '#c0c0c0',
            borderTop: '1px outset #808080',
            padding: '8px 16px',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '8px'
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
              OK
            </button>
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
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}