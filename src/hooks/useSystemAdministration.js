/**
 * System Administration Hook
 * React hook for managing system administration components and state
 * Provides comprehensive system management functionality
 */

import { useState, useEffect, useCallback } from 'react';
import systemManager from '../services/systemManager';

export const useSystemAdministration = () => {
  // Component state management
  const [activeComponent, setActiveComponent] = useState(null);
  const [systemInfo, setSystemInfo] = useState(systemManager.getSystemInfo());
  const [networkInterfaces, setNetworkInterfaces] = useState(systemManager.getNetworkInterfaces());
  const [processes, setProcesses] = useState(systemManager.getProcesses());
  const [services, setServices] = useState(systemManager.getServices());
  const [devices, setDevices] = useState(systemManager.getDevices());
  const [registry, setRegistry] = useState(systemManager.getRegistry());
  const [firewallRules, setFirewallRules] = useState(systemManager.getFirewallRules());
  const [backupJobs, setBackupJobs] = useState(systemManager.getBackupJobs());

  // Performance monitoring state
  const [performanceHistory, setPerformanceHistory] = useState({
    cpu: [],
    memory: [],
    disk: []
  });
  const [isMonitoring, setIsMonitoring] = useState(false);

  // Observer for real-time updates
  useEffect(() => {
    const observer = (event, data) => {
      switch (event) {
        case 'metricsUpdated':
          setSystemInfo(data);
          updatePerformanceHistory(data);
          break;
        case 'processUpdated':
          setProcesses([...data]);
          break;
        case 'processTerminated':
          setProcesses(systemManager.getProcesses());
          break;
        case 'serviceChanged':
          setServices(systemManager.getServices());
          break;
        case 'deviceUpdated':
          setDevices(systemManager.getDevices());
          break;
        case 'networkChanged':
          setNetworkInterfaces(systemManager.getNetworkInterfaces());
          break;
        case 'registryChanged':
          setRegistry(systemManager.getRegistry());
          break;
        case 'firewallRuleAdded':
        case 'firewallRuleRemoved':
        case 'firewallRuleChanged':
          setFirewallRules(systemManager.getFirewallRules());
          break;
        case 'backupProgress':
        case 'backupCompleted':
          setBackupJobs(systemManager.getBackupJobs());
          break;
      }
    };

    systemManager.addObserver(observer);
    return () => systemManager.removeObserver(observer);
  }, []);

  const updatePerformanceHistory = (info) => {
    setPerformanceHistory(prev => {
      const newHistory = {
        cpu: [...prev.cpu.slice(-49), info.cpu.usage],
        memory: [...prev.memory.slice(-49), 
          ((info.totalMemory - info.availableMemory) / info.totalMemory * 100)],
        disk: [...prev.disk.slice(-49), 
          (info.disk.C.used / info.disk.C.total * 100)]
      };
      return newHistory;
    });
  };

  // Component management
  const openSystemMonitor = useCallback(() => {
    setActiveComponent('SystemMonitor');
  }, []);

  const openTaskManager = useCallback(() => {
    setActiveComponent('TaskManager');
  }, []);

  const openNetworkManager = useCallback(() => {
    setActiveComponent('NetworkManager');
  }, []);

  const openDeviceManager = useCallback(() => {
    setActiveComponent('DeviceManager');
  }, []);

  const openRegistryEditor = useCallback(() => {
    setActiveComponent('RegistryEditor');
  }, []);

  const openServicesManager = useCallback(() => {
    setActiveComponent('ServicesManager');
  }, []);

  const openFirewallConfiguration = useCallback(() => {
    setActiveComponent('FirewallConfiguration');
  }, []);

  const openBackupRestore = useCallback(() => {
    setActiveComponent('BackupRestore');
  }, []);

  const closeComponent = useCallback(() => {
    setActiveComponent(null);
  }, []);

  // System operations
  const getSystemInfo = useCallback(() => systemManager.getSystemInfo(), []);
  const getNetworkInterfaces = useCallback(() => systemManager.getNetworkInterfaces(), []);
  const getProcesses = useCallback(() => systemManager.getProcesses(), []);
  const getServices = useCallback(() => systemManager.getServices(), []);
  const getDevices = useCallback(() => systemManager.getDevices(), []);
  const getRegistry = useCallback(() => systemManager.getRegistry(), []);
  const getFirewallRules = useCallback(() => systemManager.getFirewallRules(), []);
  const getBackupJobs = useCallback(() => systemManager.getBackupJobs(), []);

  // Network operations
  const connectNetworkInterface = useCallback((interfaceId, config) => {
    return systemManager.connectNetworkInterface(interfaceId, config);
  }, []);

  const disconnectNetworkInterface = useCallback((interfaceId) => {
    return systemManager.disconnectNetworkInterface(interfaceId);
  }, []);

  const testConnection = useCallback((host = 'google.com') => {
    return systemManager.testConnection(host);
  }, []);

  // Process operations
  const terminateProcess = useCallback((processId) => {
    return systemManager.terminateProcess(processId);
  }, []);

  // Device operations
  const updateDeviceDriver = useCallback((deviceId) => {
    return systemManager.updateDeviceDriver(deviceId);
  }, []);

  // Service operations
  const startService = useCallback((serviceId) => {
    return systemManager.startService(serviceId);
  }, []);

  const stopService = useCallback((serviceId) => {
    return systemManager.stopService(serviceId);
  }, []);

  const restartService = useCallback((serviceId) => {
    stopService(serviceId);
    setTimeout(() => startService(serviceId), 1000);
  }, [startService, stopService]);

  // Registry operations
  const getRegistryValue = useCallback((key, valueName) => {
    return systemManager.getRegistryValue(key, valueName);
  }, []);

  const setRegistryValue = useCallback((key, valueName, value) => {
    return systemManager.setRegistryValue(key, valueName, value);
  }, []);

  // Backup operations
  const createBackup = useCallback((type, source, destination) => {
    return systemManager.createBackup(type, source, destination);
  }, []);

  // Firewall operations
  const addFirewallRule = useCallback((rule) => {
    return systemManager.addFirewallRule(rule);
  }, []);

  const removeFirewallRule = useCallback((ruleId) => {
    return systemManager.removeFirewallRule(ruleId);
  }, []);

  const toggleFirewallRule = useCallback((ruleId) => {
    return systemManager.toggleFirewallRule(ruleId);
  }, []);

  // Performance monitoring
  const startMonitoring = useCallback(() => {
    setIsMonitoring(true);
  }, []);

  const stopMonitoring = useCallback(() => {
    setIsMonitoring(false);
  }, []);

  const getPerformanceSummary = useCallback(() => {
    const currentInfo = systemManager.getSystemInfo();
    const avgCpu = performanceHistory.cpu.length > 0 ? 
      performanceHistory.cpu.reduce((a, b) => a + b, 0) / performanceHistory.cpu.length : 0;
    const avgMemory = performanceHistory.memory.length > 0 ? 
      performanceHistory.memory.reduce((a, b) => a + b, 0) / performanceHistory.memory.length : 0;
    const avgDisk = performanceHistory.disk.length > 0 ? 
      performanceHistory.disk.reduce((a, b) => a + b, 0) / performanceHistory.disk.length : 0;

    return {
      cpu: {
        current: currentInfo.cpu.usage,
        average: avgCpu,
        peak: Math.max(...performanceHistory.cpu),
        trend: performanceHistory.cpu.length > 1 ? 
          performanceHistory.cpu[performanceHistory.cpu.length - 1] - performanceHistory.cpu[performanceHistory.cpu.length - 2] : 0
      },
      memory: {
        current: ((currentInfo.totalMemory - currentInfo.availableMemory) / currentInfo.totalMemory * 100),
        average: avgMemory,
        peak: Math.max(...performanceHistory.memory),
        total: currentInfo.totalMemory,
        available: currentInfo.availableMemory,
        used: currentInfo.totalMemory - currentInfo.availableMemory
      },
      disk: {
        current: (currentInfo.disk.C.used / currentInfo.disk.C.total * 100),
        average: avgDisk,
        peak: Math.max(...performanceHistory.disk),
        total: currentInfo.disk.C.total,
        used: currentInfo.disk.C.used,
        free: currentInfo.disk.C.free
      },
      network: {
        activeConnections: networkInterfaces.filter(ni => ni.status === 'connected').length,
        totalInterfaces: networkInterfaces.length
      },
      system: {
        uptime: Date.now() - new Date('2025-01-01').getTime(), // Simulated uptime
        processCount: processes.length,
        serviceCount: services.length,
        deviceCount: devices.length
      }
    };
  }, [performanceHistory, networkInterfaces, processes, services, devices]);

  // System health checks
  const getSystemHealth = useCallback(() => {
    const summary = getPerformanceSummary();
    const issues = [];
    const warnings = [];
    const status = {
      overall: 'healthy',
      score: 100,
      lastCheck: new Date().toISOString()
    };

    // CPU health check
    if (summary.cpu.current > 90) {
      issues.push('CPU usage critical (>90%)');
      status.score -= 20;
    } else if (summary.cpu.current > 75) {
      warnings.push('CPU usage high (>75%)');
      status.score -= 10;
    }

    // Memory health check
    if (summary.memory.current > 95) {
      issues.push('Memory usage critical (>95%)');
      status.score -= 20;
    } else if (summary.memory.current > 85) {
      warnings.push('Memory usage high (>85%)');
      status.score -= 10;
    }

    // Disk health check
    if (summary.disk.current > 90) {
      issues.push('Disk space critical (>90%)');
      status.score -= 15;
    } else if (summary.disk.current > 80) {
      warnings.push('Disk space low (>80%)');
      status.score -= 5;
    }

    // Network connectivity check
    if (summary.network.activeConnections === 0) {
      warnings.push('No active network connections');
      status.score -= 5;
    }

    // Process health check
    const criticalProcesses = processes.filter(p => 
      ['System', 'Registry Editor', 'Network Manager', 'Device Manager'].includes(p.name)
    );
    if (criticalProcesses.some(p => p.status !== 'Running')) {
      issues.push('Critical system process not running');
      status.score -= 30;
    }

    // Service health check
    const criticalServices = services.filter(s => 
      ['eventlog', 'dhcp', 'wmi', 'firewall'].includes(s.id)
    );
    if (criticalServices.some(s => s.status !== 'Running')) {
      warnings.push('Critical service not running');
      status.score -= 15;
    }

    // Determine overall status
    if (issues.length > 0) {
      status.overall = 'critical';
    } else if (warnings.length > 0) {
      status.overall = 'warning';
    } else if (status.score < 90) {
      status.overall = 'fair';
    }

    return {
      ...status,
      summary,
      issues,
      warnings,
      details: {
        cpu: {
          status: summary.cpu.current > 90 ? 'critical' : 
                 summary.cpu.current > 75 ? 'warning' : 'healthy',
          value: summary.cpu.current
        },
        memory: {
          status: summary.memory.current > 95 ? 'critical' : 
                 summary.memory.current > 85 ? 'warning' : 'healthy',
          value: summary.memory.current
        },
        disk: {
          status: summary.disk.current > 90 ? 'critical' : 
                 summary.disk.current > 80 ? 'warning' : 'healthy',
          value: summary.disk.current
        },
        network: {
          status: summary.network.activeConnections > 0 ? 'healthy' : 'warning',
          value: summary.network.activeConnections
        }
      }
    };
  }, [getPerformanceSummary, processes, services]);

  // Component registry for easy import
  const componentRegistry = {
    SystemMonitor: () => import('../components/SystemMonitor').then(module => module.default),
    TaskManager: () => import('../components/TaskManager').then(module => module.default),
    NetworkManager: () => import('../components/NetworkManager').then(module => module.default),
    DeviceManager: () => import('../components/DeviceManager').then(module => module.default),
    RegistryEditor: () => import('../components/RegistryEditor').then(module => module.default),
    ServicesManager: () => import('../components/ServicesManager').then(module => module.default),
    FirewallConfiguration: () => import('../components/FirewallConfiguration').then(module => module.default),
    BackupRestore: () => import('../components/BackupRestore').then(module => module.default),
  };

  // Get component by name
  const getComponent = useCallback((componentName) => {
    return componentRegistry[componentName];
  }, []);

  // Desktop icons configuration
  const desktopIcons = [
    {
      id: 'system-monitor',
      name: 'System Monitor',
      icon: '📊',
      component: 'SystemMonitor',
      category: 'System Tools',
      description: 'Monitor system performance and resource usage'
    },
    {
      id: 'task-manager',
      name: 'Task Manager',
      icon: '⚡',
      component: 'TaskManager',
      category: 'System Tools',
      description: 'Manage running processes and services'
    },
    {
      id: 'network-manager',
      name: 'Network Manager',
      icon: '🌐',
      component: 'NetworkManager',
      category: 'Network Tools',
      description: 'Configure network connections and test connectivity'
    },
    {
      id: 'device-manager',
      name: 'Device Manager',
      icon: '🔧',
      component: 'DeviceManager',
      category: 'System Tools',
      description: 'Manage hardware devices and drivers'
    },
    {
      id: 'registry-editor',
      name: 'Registry Editor',
      icon: '⚙️',
      component: 'RegistryEditor',
      category: 'System Tools',
      description: 'Edit Windows registry settings'
    },
    {
      id: 'services-manager',
      name: 'Services Manager',
      icon: '🔄',
      component: 'ServicesManager',
      category: 'System Tools',
      description: 'Control system services and dependencies'
    },
    {
      id: 'firewall-config',
      name: 'Firewall Configuration',
      icon: '🛡️',
      component: 'FirewallConfiguration',
      category: 'Security Tools',
      description: 'Configure firewall rules and security settings'
    },
    {
      id: 'backup-restore',
      name: 'Backup & Restore',
      icon: '💾',
      component: 'BackupRestore',
      category: 'System Tools',
      description: 'Backup and restore system data'
    }
  ];

  // Filter icons by category
  const getIconsByCategory = useCallback((category) => {
    return desktopIcons.filter(icon => icon.category === category);
  }, []);

  // Get all categories
  const getCategories = useCallback(() => {
    const categories = [...new Set(desktopIcons.map(icon => icon.category))];
    return categories.sort();
  }, []);

  return {
    // Component state
    activeComponent,
    systemInfo,
    networkInterfaces,
    processes,
    services,
    devices,
    registry,
    firewallRules,
    backupJobs,
    performanceHistory,
    isMonitoring,

    // Component management
    openSystemMonitor,
    openTaskManager,
    openNetworkManager,
    openDeviceManager,
    openRegistryEditor,
    openServicesManager,
    openFirewallConfiguration,
    openBackupRestore,
    closeComponent,
    getComponent,

    // System operations
    getSystemInfo,
    getNetworkInterfaces,
    getProcesses,
    getServices,
    getDevices,
    getRegistry,
    getFirewallRules,
    getBackupJobs,

    // Network operations
    connectNetworkInterface,
    disconnectNetworkInterface,
    testConnection,

    // Process operations
    terminateProcess,

    // Device operations
    updateDeviceDriver,

    // Service operations
    startService,
    stopService,
    restartService,

    // Registry operations
    getRegistryValue,
    setRegistryValue,

    // Backup operations
    createBackup,

    // Firewall operations
    addFirewallRule,
    removeFirewallRule,
    toggleFirewallRule,

    // Performance monitoring
    startMonitoring,
    stopMonitoring,
    getPerformanceSummary,

    // System health
    getSystemHealth,

    // Desktop integration
    desktopIcons,
    getIconsByCategory,
    getCategories,
  };
};

export default useSystemAdministration;