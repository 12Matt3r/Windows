import React, { useState, useEffect } from 'react';
import systemManager from '../services/systemManager';

/**
 * Firewall Configuration - Security rules and port management
 * Authentic Windows 97 design with security controls
 */
export default function FirewallConfiguration() {
  const [activeTab, setActiveTab] = useState('rules');
  const [firewallRules, setFirewallRules] = useState(systemManager.getFirewallRules());
  const [selectedRule, setSelectedRule] = useState(null);
  const [showRuleDialog, setShowRuleDialog] = useState(false);
  const [showConfigDialog, setShowConfigDialog] = useState(false);
  const [newRuleData, setNewRuleData] = useState({
    name: '',
    direction: 'Inbound',
    action: 'Allow',
    protocol: 'TCP',
    localPort: '',
    remoteAddress: '*',
    enabled: true
  });

  useEffect(() => {
    const observer = (event, data) => {
      switch (event) {
        case 'firewallRuleAdded':
          setFirewallRules(systemManager.getFirewallRules());
          break;
        case 'firewallRuleRemoved':
          setFirewallRules(systemManager.getFirewallRules());
          break;
        case 'firewallRuleChanged':
          setFirewallRules(systemManager.getFirewallRules());
          break;
      }
    };

    systemManager.addObserver(observer);
    return () => systemManager.removeObserver(observer);
  }, []);

  const addFirewallRule = () => {
    try {
      const rule = systemManager.addFirewallRule(newRuleData);
      setShowRuleDialog(false);
      setNewRuleData({
        name: '',
        direction: 'Inbound',
        action: 'Allow',
        protocol: 'TCP',
        localPort: '',
        remoteAddress: '*',
        enabled: true
      });
    } catch (error) {
      alert(`Failed to add rule: ${error.message}`);
    }
  };

  const removeFirewallRule = (ruleId) => {
    try {
      systemManager.removeFirewallRule(ruleId);
      if (selectedRule?.id === ruleId) {
        setSelectedRule(null);
      }
    } catch (error) {
      alert(`Failed to remove rule: ${error.message}`);
    }
  };

  const toggleFirewallRule = (ruleId) => {
    try {
      systemManager.toggleFirewallRule(ruleId);
    } catch (error) {
      alert(`Failed to toggle rule: ${error.message}`);
    }
  };

  const getActionIcon = (action) => {
    switch (action) {
      case 'Allow':
        return '✅';
      case 'Block':
        return '🚫';
      default:
        return '❓';
    }
  };

  const getDirectionIcon = (direction) => {
    switch (direction) {
      case 'Inbound':
        return '⬅️';
      case 'Outbound':
        return '➡️';
      default:
        return '↔️';
    }
  };

  const getProtocolIcon = (protocol) => {
    switch (protocol) {
      case 'TCP':
        return '🔌';
      case 'UDP':
        return '📡';
      case 'ICMP':
        return '🌐';
      default:
        return '❓';
    }
  };

  const getStatusColor = (enabled) => {
    return enabled ? '#00aa00' : '#666666';
  };

  const renderFirewallRules = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        marginBottom: '8px'
      }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setShowRuleDialog(true)}
            style={{
              padding: '4px 8px',
              backgroundColor: '#c0c0c0',
              border: '2px outset #808080',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif',
              cursor: 'pointer'
            }}
          >
            Add Rule
          </button>
          <button
            onClick={() => {
              const disabled = firewallRules.filter(r => !r.enabled);
              disabled.forEach(r => toggleFirewallRule(r.id));
            }}
            disabled={!firewallRules.some(r => !r.enabled)}
            style={{
              padding: '4px 8px',
              backgroundColor: firewallRules.some(r => !r.enabled) ? '#c0c0c0' : '#f0f0f0',
              border: '2px outset #808080',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif',
              cursor: firewallRules.some(r => !r.enabled) ? 'pointer' : 'default'
            }}
          >
            Enable All
          </button>
          <button
            onClick={() => {
              const enabled = firewallRules.filter(r => r.enabled);
              enabled.forEach(r => toggleFirewallRule(r.id));
            }}
            disabled={!firewallRules.some(r => r.enabled)}
            style={{
              padding: '4px 8px',
              backgroundColor: firewallRules.some(r => r.enabled) ? '#c0c0c0' : '#f0f0f0',
              border: '2px outset #808080',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif',
              cursor: firewallRules.some(r => r.enabled) ? 'pointer' : 'default'
            }}
          >
            Disable All
          </button>
        </div>
        <button
          onClick={() => setFirewallRules(systemManager.getFirewallRules())}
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
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '5%' }}>On</th>
              <th style={{ padding: '4px', textAlign: 'left', border: '1px inset #808080', width: '20%' }}>Name</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '10%' }}>Direction</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '10%' }}>Action</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '10%' }}>Protocol</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '10%' }}>Local Port</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '15%' }}>Remote Address</th>
              <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '20%' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {firewallRules.map((rule, index) => (
              <tr 
                key={rule.id}
                style={{ 
                  backgroundColor: selectedRule?.id === rule.id ? '#000080' : 
                                 (index % 2 === 0 ? '#ffffff' : '#f0f0f0'),
                  color: selectedRule?.id === rule.id ? '#ffffff' : '#000000',
                  cursor: 'pointer'
                }}
                onClick={() => setSelectedRule(rule)}
              >
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  <div style={{ 
                    color: getStatusColor(rule.enabled),
                    fontWeight: 'bold',
                    fontSize: '14px'
                  }}>
                    {rule.enabled ? '●' : '○'}
                  </div>
                </td>
                <td style={{ padding: '4px', border: '1px inset #c0c0c0' }}>
                  <div style={{ fontWeight: 'bold' }}>{rule.name}</div>
                  <div style={{ fontSize: '9px', opacity: 0.8 }}>
                    {rule.profile}
                  </div>
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  <div style={{ fontSize: '14px' }}>
                    {getDirectionIcon(rule.direction)}
                  </div>
                  <div style={{ fontSize: '9px' }}>
                    {rule.direction}
                  </div>
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  <div style={{ fontSize: '14px' }}>
                    {getActionIcon(rule.action)}
                  </div>
                  <div style={{ fontSize: '9px' }}>
                    {rule.action}
                  </div>
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  <div style={{ fontSize: '14px' }}>
                    {getProtocolIcon(rule.protocol)}
                  </div>
                  <div style={{ fontSize: '9px' }}>
                    {rule.protocol}
                  </div>
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  {rule.localPort || 'Any'}
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  <div style={{ fontSize: '9px' }}>
                    {rule.remoteAddress}
                  </div>
                </td>
                <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                  <div style={{ display: 'flex', gap: '2px', justifyContent: 'center' }}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFirewallRule(rule.id);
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
                      {rule.enabled ? 'Disable' : 'Enable'}
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFirewallRule(rule.id);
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
                      Delete
                    </button>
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
        Total Rules: {firewallRules.length} | 
        Enabled: {firewallRules.filter(r => r.enabled).length} | 
        Disabled: {firewallRules.filter(r => !r.enabled).length}
      </div>
    </div>
  );

  const renderFirewallConfig = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {!selectedRule ? (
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
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🛡️</div>
            <div>Select a firewall rule to view</div>
            <div>and configure its properties</div>
          </div>
        </div>
      ) : (
        <div style={{ flex: 1, overflow: 'auto' }}>
          {/* General Settings */}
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
                  {getActionIcon(selectedRule.action)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                    {selectedRule.name}
                  </div>
                  <div style={{ 
                    color: getStatusColor(selectedRule.enabled),
                    fontWeight: 'bold'
                  }}>
                    Status: {selectedRule.enabled ? 'Enabled' : 'Disabled'}
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <strong>Direction:</strong><br />
                  {getDirectionIcon(selectedRule.direction)} {selectedRule.direction}
                </div>
                <div>
                  <strong>Action:</strong><br />
                  {getActionIcon(selectedRule.action)} {selectedRule.action}
                </div>
                <div>
                  <strong>Protocol:</strong><br />
                  {getProtocolIcon(selectedRule.protocol)} {selectedRule.protocol}
                </div>
                <div>
                  <strong>Profile:</strong><br />
                  {selectedRule.profile}
                </div>
              </div>
            </div>
          </div>

          {/* Port Settings */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{ 
              backgroundColor: '#c0c0c0',
              padding: '4px 8px',
              border: '1px outset #808080',
              fontWeight: 'bold',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif'
            }}>
              Ports and Protocols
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
                  <strong>Protocol:</strong><br />
                  {selectedRule.protocol}
                </div>
                <div>
                  <strong>Local Port:</strong><br />
                  {selectedRule.localPort || 'All ports'}
                </div>
                <div>
                  <strong>Remote Address:</strong><br />
                  {selectedRule.remoteAddress}
                </div>
                <div>
                  <strong>Remote Port:</strong><br />
                  All ports
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div>
            <div style={{ 
              backgroundColor: '#c0c0c0',
              padding: '4px 8px',
              border: '1px outset #808080',
              fontWeight: 'bold',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif'
            }}>
              Actions
            </div>
            <div style={{ 
              padding: '8px',
              backgroundColor: '#ffffff',
              border: '1px inset #c0c0c0',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif'
            }}>
              <div style={{ 
                display: 'flex', 
                gap: '8px'
              }}>
                <button
                  onClick={() => toggleFirewallRule(selectedRule.id)}
                  style={{
                    padding: '4px 12px',
                    backgroundColor: '#c0c0c0',
                    border: '2px outset #808080',
                    fontSize: '11px',
                    fontFamily: 'Tahoma, sans-serif',
                    cursor: 'pointer'
                  }}
                >
                  {selectedRule.enabled ? 'Disable' : 'Enable'}
                </button>
                <button
                  onClick={() => removeFirewallRule(selectedRule.id)}
                  style={{
                    padding: '4px 12px',
                    backgroundColor: '#c0c0c0',
                    border: '2px outset #808080',
                    fontSize: '11px',
                    fontFamily: 'Tahoma, sans-serif',
                    cursor: 'pointer'
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderRulesTabButton = () => (
    <button
      onClick={() => setActiveTab('rules')}
      style={{
        padding: '4px 12px',
        marginRight: '2px',
        backgroundColor: activeTab === 'rules' ? '#c0c0c0' : '#f0f0f0',
        border: activeTab === 'rules' ? 
          '2px inset #808080' : '2px outset #c0c0c0',
        fontSize: '11px',
        fontFamily: 'Tahoma, sans-serif',
        cursor: 'pointer',
        height: '23px',
        position: 'relative',
        top: '1px'
      }}
    >
      Rules
    </button>
  );

  const renderConfigTabButton = () => (
    <button
      onClick={() => setActiveTab('config')}
      style={{
        padding: '4px 12px',
        marginRight: '2px',
        backgroundColor: activeTab === 'config' ? '#c0c0c0' : '#f0f0f0',
        border: activeTab === 'config' ? 
          '2px inset #808080' : '2px outset #c0c0c0',
        fontSize: '11px',
        fontFamily: 'Tahoma, sans-serif',
        cursor: 'pointer',
        height: '23px'
      }}
    >
      Configuration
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
        Windows Firewall Settings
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
        {renderRulesTabButton()}
        {renderConfigTabButton()}
      </div>

      {/* Content Area */}
      <div style={{ 
        flex: 1, 
        display: 'flex',
        overflow: 'hidden'
      }}>
        {activeTab === 'rules' && (
          <>
            <div style={{ 
              flex: 2,
              padding: '8px'
            }}>
              {renderFirewallRules()}
            </div>
            <div style={{ 
              flex: 1,
              padding: '8px',
              borderLeft: '1px outset #808080'
            }}>
              {renderFirewallConfig()}
            </div>
          </>
        )}
        {activeTab === 'config' && (
          <div style={{ 
            flex: 1,
            padding: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <div style={{
              textAlign: 'center',
              color: '#666666',
              fontSize: '11px',
              fontFamily: 'Tahoma, sans-serif'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🛡️</div>
              <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>Windows Firewall</div>
              <div>Protect your computer from</div>
              <div>unauthorized network access</div>
              <div style={{ marginTop: '16px' }}>
                Status: <span style={{ color: '#00aa00', fontWeight: 'bold' }}>Active</span>
              </div>
            </div>
          </div>
        )}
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
          {firewallRules.filter(r => r.enabled).length} of {firewallRules.length} rules active
        </div>
        <div>{new Date().toLocaleTimeString()}</div>
      </div>

      {/* Add Rule Dialog */}
      {showRuleDialog && (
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
            New Firewall Rule
          </div>

          <div style={{ marginBottom: '12px' }}>
            <label style={{ 
              fontSize: '11px', 
              display: 'block', 
              marginBottom: '4px',
              fontFamily: 'Tahoma, sans-serif'
            }}>
              Rule name:
            </label>
            <input
              type="text"
              value={newRuleData.name}
              onChange={(e) => setNewRuleData({...newRuleData, name: e.target.value})}
              style={{
                width: '100%',
                padding: '4px',
                border: '2px inset #808080',
                fontSize: '11px',
                fontFamily: 'Tahoma, sans-serif'
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ 
                fontSize: '11px', 
                display: 'block', 
                marginBottom: '4px',
                fontFamily: 'Tahoma, sans-serif'
              }}>
                Direction:
              </label>
              <select
                value={newRuleData.direction}
                onChange={(e) => setNewRuleData({...newRuleData, direction: e.target.value})}
                style={{
                  width: '100%',
                  padding: '4px',
                  border: '2px inset #808080',
                  fontSize: '11px',
                  fontFamily: 'Tahoma, sans-serif',
                  backgroundColor: '#ffffff'
                }}
              >
                <option value="Inbound">Inbound</option>
                <option value="Outbound">Outbound</option>
              </select>
            </div>

            <div>
              <label style={{ 
                fontSize: '11px', 
                display: 'block', 
                marginBottom: '4px',
                fontFamily: 'Tahoma, sans-serif'
              }}>
                Action:
              </label>
              <select
                value={newRuleData.action}
                onChange={(e) => setNewRuleData({...newRuleData, action: e.target.value})}
                style={{
                  width: '100%',
                  padding: '4px',
                  border: '2px inset #808080',
                  fontSize: '11px',
                  fontFamily: 'Tahoma, sans-serif',
                  backgroundColor: '#ffffff'
                }}
              >
                <option value="Allow">Allow</option>
                <option value="Block">Block</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ 
                fontSize: '11px', 
                display: 'block', 
                marginBottom: '4px',
                fontFamily: 'Tahoma, sans-serif'
              }}>
                Protocol:
              </label>
              <select
                value={newRuleData.protocol}
                onChange={(e) => setNewRuleData({...newRuleData, protocol: e.target.value})}
                style={{
                  width: '100%',
                  padding: '4px',
                  border: '2px inset #808080',
                  fontSize: '11px',
                  fontFamily: 'Tahoma, sans-serif',
                  backgroundColor: '#ffffff'
                }}
              >
                <option value="TCP">TCP</option>
                <option value="UDP">UDP</option>
                <option value="ICMP">ICMP</option>
              </select>
            </div>

            <div>
              <label style={{ 
                fontSize: '11px', 
                display: 'block', 
                marginBottom: '4px',
                fontFamily: 'Tahoma, sans-serif'
              }}>
                Local Port:
              </label>
              <input
                type="text"
                value={newRuleData.localPort}
                onChange={(e) => setNewRuleData({...newRuleData, localPort: e.target.value})}
                placeholder="e.g., 80 or 80,443"
                style={{
                  width: '100%',
                  padding: '4px',
                  border: '2px inset #808080',
                  fontSize: '11px',
                  fontFamily: 'Tahoma, sans-serif'
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ 
              fontSize: '11px', 
              display: 'block', 
              marginBottom: '4px',
              fontFamily: 'Tahoma, sans-serif'
            }}>
              Remote Address:
            </label>
            <input
              type="text"
              value={newRuleData.remoteAddress}
              onChange={(e) => setNewRuleData({...newRuleData, remoteAddress: e.target.value})}
              placeholder="* for any, or specific IP"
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
              onClick={() => setShowRuleDialog(false)}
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
              onClick={addFirewallRule}
              style={{
                padding: '4px 16px',
                backgroundColor: '#c0c0c0',
                border: '2px outset #808080',
                fontSize: '11px',
                fontFamily: 'Tahoma, sans-serif',
                cursor: 'pointer'
              }}
            >
              Add Rule
            </button>
          </div>
        </div>
      )}
    </div>
  );
}