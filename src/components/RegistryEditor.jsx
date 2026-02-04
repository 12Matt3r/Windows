import React, { useState, useEffect } from 'react';
import systemManager from '../services/systemManager';

/**
 * Registry Editor - Windows registry management and editing
 * Authentic Windows 97 design with hierarchical tree view
 */
export default function RegistryEditor() {
  const [registry, setRegistry] = useState(systemManager.getRegistry());
  const [selectedKey, setSelectedKey] = useState(null);
  const [selectedValue, setSelectedValue] = useState(null);
  const [expandedKeys, setExpandedKeys] = useState(new Set(['HKEY_LOCAL_MACHINE', 'HKEY_CURRENT_USER']));
  const [editingValue, setEditingValue] = useState(null);
  const [showValueDialog, setShowValueDialog] = useState(false);
  const [newValueData, setNewValueData] = useState({
    name: '',
    type: 'REG_SZ',
    value: ''
  });

  useEffect(() => {
    const observer = (event, data) => {
      switch (event) {
        case 'registryChanged':
          setRegistry(systemManager.getRegistry());
          break;
      }
    };

    systemManager.addObserver(observer);
    return () => systemManager.removeObserver(observer);
  }, []);

  const getRegistryIcon = (isKey, hasChildren) => {
    if (isKey) {
      return hasChildren ? '📁' : '📄';
    }
    return '📋';
  };

  const getValueTypeIcon = (type) => {
    switch (type) {
      case 'REG_SZ':
        return '🔤';
      case 'REG_DWORD':
        return '🔢';
      case 'REG_BINARY':
        return '🔄';
      case 'REG_MULTI_SZ':
        return '📝';
      default:
        return '❓';
    }
  };

  const traverseRegistry = (obj, path = []) => {
    const result = [];
    
    Object.keys(obj).forEach(key => {
      const fullPath = [...path, key];
      const value = obj[key];
      
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        // It's a key with subkeys
        result.push({
          type: 'key',
          name: key,
          path: fullPath.join('\\'),
          fullPath: fullPath,
          children: traverseRegistry(value, fullPath)
        });
      } else {
        // It's a value
        result.push({
          type: 'value',
          name: key,
          value: value,
          path: fullPath.join('\\'),
          fullPath: fullPath
        });
      }
    });
    
    return result;
  };

  const registryTree = traverseRegistry(registry);

  const findNodeByPath = (tree, path) => {
    const pathArray = path.split('\\');
    let current = tree;
    
    for (const segment of pathArray) {
      if (segment === 'HKEY_LOCAL_MACHINE' || segment === 'HKEY_CURRENT_USER') {
        current = current.find(node => node.name === segment);
      } else {
        current = current.children?.find(node => node.name === segment);
      }
      if (!current) return null;
    }
    
    return current;
  };

  const toggleKeyExpansion = (path) => {
    const newExpanded = new Set(expandedKeys);
    if (newExpanded.has(path)) {
      newExpanded.delete(path);
    } else {
      newExpanded.add(path);
    }
    setExpandedKeys(newExpanded);
  };

  const selectKey = (node) => {
    if (node.type === 'key') {
      setSelectedKey(node);
      setSelectedValue(null);
    } else {
      setSelectedValue(node);
      setSelectedKey(null);
    }
  };

  const deleteValue = () => {
    if (selectedValue && selectedKey) {
      // Simulate deleting the value
      alert(`Would delete registry value: ${selectedValue.name}`);
      setSelectedValue(null);
    }
  };

  const createNewValue = () => {
    setNewValueData({
      name: '',
      type: 'REG_SZ',
      value: ''
    });
    setShowValueDialog(true);
  };

  const saveNewValue = () => {
    if (!newValueData.name.trim()) {
      alert('Value name cannot be empty');
      return;
    }

    try {
      const keyPath = selectedKey.fullPath.join('\\');
      systemManager.setRegistryValue(
        keyPath,
        newValueData.name,
        newValueData.type === 'REG_DWORD' ? parseInt(newValueData.value, 10) : newValueData.value
      );
      setShowValueDialog(false);
    } catch (error) {
      alert(`Failed to create value: ${error.message}`);
    }
  };

  const modifyValue = () => {
    if (editingValue && selectedValue) {
      try {
        const keyPath = selectedKey.fullPath.join('\\');
        const value = editingValue.type === 'REG_DWORD' ? 
          parseInt(editingValue.value, 10) : editingValue.value;
        systemManager.setRegistryValue(keyPath, selectedValue.name, value);
        setEditingValue(null);
        setSelectedValue({...selectedValue, value});
      } catch (error) {
        alert(`Failed to modify value: ${error.message}`);
      }
    }
  };

  const renderTreeNode = (node, level = 0) => {
    const isExpanded = expandedKeys.has(node.path);
    const hasChildren = node.children && node.children.length > 0;
    
    return (
      <div key={node.path}>
        <div
          style={{
            padding: `${2 + level * 12}px 4px`,
            backgroundColor: selectedKey?.path === node.path ? '#000080' : 
                           (node.type === 'value' ? 
                             (selectedValue?.path === node.path ? '#000080' : 'transparent') : 'transparent'),
            color: (selectedKey?.path === node.path || selectedValue?.path === node.path) ? '#ffffff' : '#000000',
            cursor: node.type === 'key' ? 'pointer' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '11px',
            fontFamily: 'Tahoma, sans-serif'
          }}
          onClick={() => selectKey(node)}
        >
          {node.type === 'key' && (
            <span 
              style={{ cursor: 'pointer' }}
              onClick={(e) => {
                e.stopPropagation();
                toggleKeyExpansion(node.path);
              }}
            >
              {hasChildren ? (isExpanded ? '−' : '+') : ' '}
            </span>
          )}
          <span>{getRegistryIcon(node.type === 'key', hasChildren)}</span>
          <span>{node.name}</span>
          {node.type === 'value' && (
            <span style={{ marginLeft: 'auto', fontSize: '9px', color: '#666666' }}>
              {typeof node.value} = {String(node.value)}
            </span>
          )}
        </div>
        
        {node.type === 'key' && hasChildren && isExpanded && (
          <div>
            {node.children.map(child => renderTreeNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  const renderValuesList = () => {
    if (!selectedKey || selectedKey.type !== 'key') {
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
          Select a registry key to view its values
        </div>
      );
    }

    const values = selectedKey.children?.filter(child => child.type === 'value') || [];

    return (
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          marginBottom: '8px'
        }}>
          <div style={{ fontSize: '11px', fontFamily: 'Tahoma, sans-serif' }}>
            Name: {selectedKey.path}
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={createNewValue}
              style={{
                padding: '4px 8px',
                backgroundColor: '#c0c0c0',
                border: '2px outset #808080',
                fontSize: '11px',
                fontFamily: 'Tahoma, sans-serif',
                cursor: 'pointer'
              }}
            >
              New
            </button>
            <button
              onClick={deleteValue}
              disabled={!selectedValue}
              style={{
                padding: '4px 8px',
                backgroundColor: selectedValue ? '#c0c0c0' : '#f0f0f0',
                border: '2px outset #808080',
                fontSize: '11px',
                fontFamily: 'Tahoma, sans-serif',
                cursor: selectedValue ? 'pointer' : 'default'
              }}
            >
              Delete
            </button>
          </div>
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
                <th style={{ padding: '4px', textAlign: 'left', border: '1px inset #808080', width: '40%' }}>Name</th>
                <th style={{ padding: '4px', textAlign: 'center', border: '1px inset #808080', width: '15%' }}>Type</th>
                <th style={{ padding: '4px', textAlign: 'left', border: '1px inset #808080', width: '45%' }}>Data</th>
              </tr>
            </thead>
            <tbody>
              {values.map((value, index) => (
                <tr 
                  key={value.path}
                  style={{ 
                    backgroundColor: selectedValue?.path === value.path ? '#000080' : 
                                   (index % 2 === 0 ? '#ffffff' : '#f0f0f0'),
                    color: selectedValue?.path === value.path ? '#ffffff' : '#000000',
                    cursor: 'pointer'
                  }}
                  onClick={() => selectKey(value)}
                >
                  <td style={{ padding: '4px', border: '1px inset #c0c0c0' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {getValueTypeIcon(typeof value.value === 'number' ? 'REG_DWORD' : 'REG_SZ')}
                      {editingValue?.name === value.name ? (
                        <input
                          type="text"
                          value={editingValue.name}
                          onChange={(e) => setEditingValue({...editingValue, name: e.target.value})}
                          onBlur={modifyValue}
                          onKeyPress={(e) => e.key === 'Enter' && modifyValue()}
                          style={{
                            fontSize: '11px',
                            fontFamily: 'Tahoma, sans-serif',
                            width: '100%'
                          }}
                          autoFocus
                        />
                      ) : (
                        <span onDoubleClick={() => setEditingValue({
                          name: value.name,
                          value: String(value.value),
                          type: typeof value.value === 'number' ? 'REG_DWORD' : 'REG_SZ'
                        })}>
                          {value.name}
                        </span>
                      )}
                    </div>
                  </td>
                  <td style={{ padding: '4px', textAlign: 'center', border: '1px inset #c0c0c0' }}>
                    {typeof value.value === 'number' ? 'REG_DWORD' : 'REG_SZ'}
                  </td>
                  <td style={{ padding: '4px', border: '1px inset #c0c0c0' }}>
                    {editingValue?.name === value.name ? (
                      <input
                        type={typeof value.value === 'number' ? 'number' : 'text'}
                        value={editingValue.value}
                        onChange={(e) => setEditingValue({...editingValue, value: e.target.value})}
                        onBlur={modifyValue}
                        onKeyPress={(e) => e.key === 'Enter' && modifyValue()}
                        style={{
                          fontSize: '11px',
                          fontFamily: 'Tahoma, sans-serif',
                          width: '100%'
                        }}
                        autoFocus
                      />
                    ) : (
                      <span onDoubleClick={() => setEditingValue({
                        name: value.name,
                        value: String(value.value),
                        type: typeof value.value === 'number' ? 'REG_DWORD' : 'REG_SZ'
                      })}>
                        {typeof value.value === 'number' ? 
                          `0x${value.value.toString(16).toUpperCase()} (${value.value})` : 
                          value.value}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {values.length === 0 && (
                <tr>
                  <td colSpan="3" style={{ 
                    padding: '16px', 
                    textAlign: 'center',
                    color: '#666666',
                    fontFamily: 'Tahoma, sans-serif'
                  }}>
                    (Default)
                  </td>
                </tr>
              )}
            </tbody>
          </table>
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
        Registry Editor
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
          File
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
          Edit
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
        <button
          onClick={() => setRegistry(systemManager.getRegistry())}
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
        <div style={{ marginLeft: 'auto', fontSize: '10px', fontFamily: 'Tahoma, sans-serif' }}>
          {selectedKey?.path || 'No key selected'}
        </div>
      </div>

      {/* Content Area */}
      <div style={{ 
        flex: 1, 
        display: 'flex',
        overflow: 'hidden'
      }}>
        {/* Registry Tree */}
        <div style={{ 
          width: '300px',
          backgroundColor: '#ffffff',
          border: '2px inset #c0c0c0',
          margin: '8px',
          marginRight: '4px'
        }}>
          <div style={{ 
            fontSize: '11px', 
            fontWeight: 'bold',
            padding: '4px 8px',
            backgroundColor: '#c0c0c0',
            border: '1px outset #808080',
            fontFamily: 'Tahoma, sans-serif'
          }}>
            Registry
          </div>
          <div style={{ 
            height: 'calc(100% - 32px)',
            overflow: 'auto'
          }}>
            {registryTree.map(node => renderTreeNode(node))}
          </div>
        </div>

        {/* Values List */}
        <div style={{ 
          flex: 1,
          backgroundColor: '#c0c0c0',
          border: '2px inset #808080',
          margin: '8px',
          marginLeft: '4px',
          padding: '8px'
        }}>
          {renderValuesList()}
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
          {selectedValue ? 
            `Value: ${selectedValue.name} = ${selectedValue.value}` : 
            selectedKey ? 
              `${selectedKey.children?.filter(c => c.type === 'value').length || 0} value(s)` : 
              'Ready'}
        </div>
        <div>{new Date().toLocaleTimeString()}</div>
      </div>

      {/* New Value Dialog */}
      {showValueDialog && (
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
            New Value
          </div>

          <div style={{ marginBottom: '12px' }}>
            <label style={{ 
              fontSize: '11px', 
              display: 'block', 
              marginBottom: '4px',
              fontFamily: 'Tahoma, sans-serif'
            }}>
              Value name:
            </label>
            <input
              type="text"
              value={newValueData.name}
              onChange={(e) => setNewValueData({...newValueData, name: e.target.value})}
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
              Data type:
            </label>
            <select
              value={newValueData.type}
              onChange={(e) => setNewValueData({...newValueData, type: e.target.value})}
              style={{
                width: '100%',
                padding: '4px',
                border: '2px inset #808080',
                fontSize: '11px',
                fontFamily: 'Tahoma, sans-serif',
                backgroundColor: '#ffffff'
              }}
            >
              <option value="REG_SZ">String Value</option>
              <option value="REG_DWORD">Binary Value</option>
              <option value="REG_BINARY">DWORD Value</option>
            </select>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ 
              fontSize: '11px', 
              display: 'block', 
              marginBottom: '4px',
              fontFamily: 'Tahoma, sans-serif'
            }}>
              Value data:
            </label>
            <input
              type={newValueData.type === 'REG_DWORD' ? 'number' : 'text'}
              value={newValueData.value}
              onChange={(e) => setNewValueData({...newValueData, value: e.target.value})}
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
              onClick={() => setShowValueDialog(false)}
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
              onClick={saveNewValue}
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
  );
}