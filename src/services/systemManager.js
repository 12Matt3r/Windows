/**
 * System Manager Service - Core system administration engine
 * Handles system monitoring, network management, device control, and security
 */

class SystemManager {
  constructor() {
    this.systemInfo = this.initializeSystemInfo();
    this.networkInterfaces = this.initializeNetworkInterfaces();
    this.processes = this.initializeProcesses();
    this.services = this.initializeServices();
    this.devices = this.initializeDevices();
    this.registry = this.initializeRegistry();
    this.backupJobs = [];
    this.firewallRules = this.initializeFirewallRules();
    this.observers = new Set();
    
    this.startSystemMonitoring();
  }

  /**
   * Initialize system information
   */
  initializeSystemInfo() {
    return {
      os: 'Windows 97 Ultimate',
      version: '4.10.2222',
      build: 'Service Pack 1',
      computerName: 'DESKTOP-97',
      userName: 'Administrator',
      systemDirectory: 'C:\\WINDOWS',
      windowsDirectory: 'C:\\WINDOWS',
      systemDrive: 'C:',
      totalMemory: 16777216, // 16MB in KB
      availableMemory: 8388608, // 8MB in KB
      cpu: {
        name: 'Intel Pentium II',
        speed: '300 MHz',
        cores: 1,
        architecture: 'x86',
        usage: 0
      },
      disk: {
        C: {
          total: 2147483648, // 2GB in KB
          free: 1073741824, // 1GB in KB
          used: 1073741824, // 1GB in KB
          fileSystem: 'FAT32'
        }
      }
    };
  }

  /**
   * Initialize network interfaces
   */
  initializeNetworkInterfaces() {
    return [
      {
        id: 'eth0',
        name: 'Ethernet Adapter',
        type: 'ethernet',
        status: 'connected',
        speed: '100 Mbps',
        ipAddress: '192.168.1.100',
        subnetMask: '255.255.255.0',
        gateway: '192.168.1.1',
        dns: ['192.168.1.1', '8.8.8.8'],
        macAddress: '00:11:22:33:44:55',
        driver: 'Realtek RTL8139'
      },
      {
        id: 'wlan0',
        name: 'Wireless Network Adapter',
        type: 'wifi',
        status: 'disconnected',
        speed: '54 Mbps',
        ipAddress: null,
        subnetMask: null,
        gateway: null,
        dns: [],
        macAddress: '00:11:22:33:44:56',
        driver: 'Intel PRO/Wireless 2100',
        availableNetworks: [
          {
            ssid: 'HomeNetwork',
            signal: 85,
            security: 'WPA2',
            channel: 6
          },
          {
            ssid: 'NeighborWiFi',
            signal: 62,
            security: 'WEP',
            channel: 11
          }
        ]
      },
      {
        id: 'dialup0',
        name: 'Dial-Up Adapter',
        type: 'dialup',
        status: 'disconnected',
        speed: '56 Kbps',
        phoneNumber: null,
        ipAddress: null,
        subnetMask: null,
        gateway: null,
        dns: []
      }
    ];
  }

  /**
   * Initialize system processes
   */
  initializeProcesses() {
    return [
      {
        id: 1,
        name: 'System',
        cpuUsage: 2.1,
        memoryUsage: 1024,
        priority: 'High',
        status: 'Running',
        startupTime: new Date(Date.now() - 3600000).toISOString(),
        executable: 'ntoskrnl.exe'
      },
      {
        id: 2,
        name: 'Registry Editor',
        cpuUsage: 0.1,
        memoryUsage: 2048,
        priority: 'Normal',
        status: 'Running',
        startupTime: new Date(Date.now() - 1800000).toISOString(),
        executable: 'regedit.exe'
      },
      {
        id: 3,
        name: 'Network Manager',
        cpuUsage: 0.5,
        memoryUsage: 3072,
        priority: 'Normal',
        status: 'Running',
        startupTime: new Date(Date.now() - 900000).toISOString(),
        executable: 'netman.exe'
      },
      {
        id: 4,
        name: 'Device Manager',
        cpuUsage: 0.2,
        memoryUsage: 1536,
        priority: 'Normal',
        status: 'Running',
        startupTime: new Date(Date.now() - 1200000).toISOString(),
        executable: 'devmgmt.exe'
      },
      {
        id: 5,
        name: 'Task Manager',
        cpuUsage: 0.3,
        memoryUsage: 1024,
        priority: 'Normal',
        status: 'Running',
        startupTime: new Date(Date.now() - 600000).toISOString(),
        executable: 'taskman.exe'
      },
      {
        id: 6,
        name: 'Windows Explorer',
        cpuUsage: 1.2,
        memoryUsage: 5120,
        priority: 'Normal',
        status: 'Running',
        startupTime: new Date(Date.now() - 3600000).toISOString(),
        executable: 'explorer.exe'
      },
      {
        id: 7,
        name: 'Microsoft Word',
        cpuUsage: 5.8,
        memoryUsage: 16384,
        priority: 'Normal',
        status: 'Running',
        startupTime: new Date(Date.now() - 300000).toISOString(),
        executable: 'winword.exe'
      },
      {
        id: 8,
        name: 'Internet Explorer',
        cpuUsage: 12.3,
        memoryUsage: 8192,
        priority: 'Normal',
        status: 'Running',
        startupTime: new Date(Date.now() - 450000).toISOString(),
        executable: 'iexplore.exe'
      }
    ];
  }

  /**
   * Initialize system services
   */
  initializeServices() {
    return [
      {
        id: 'eventlog',
        name: 'Event Log',
        displayName: 'Windows Event Log',
        status: 'Running',
        startupType: 'Automatic',
        description: 'Logs system and application events',
        dependencies: ['RPC']
      },
      {
        id: 'themes',
        name: 'Themes',
        displayName: 'Themes Service',
        status: 'Running',
        startupType: 'Automatic',
        description: 'Manages system themes',
        dependencies: []
      },
      {
        id: 'dhcp',
        name: 'Dhcp',
        displayName: 'DHCP Client',
        status: 'Running',
        startupType: 'Automatic',
        description: 'Manages network configuration',
        dependencies: ['Network Location Awareness']
      },
      {
        id: 'wmi',
        name: 'Wmi',
        displayName: 'Windows Management Instrumentation',
        status: 'Running',
        startupType: 'Automatic',
        description: 'Provides system management information',
        dependencies: ['Event Log', 'RPC']
      },
      {
        id: 'themesrv',
        name: 'ThemeSrv',
        displayName: 'Theme Service',
        status: 'Stopped',
        startupType: 'Manual',
        description: 'Provides theme management services',
        dependencies: ['Themes']
      },
      {
        id: 'backup',
        name: 'Backup',
        displayName: 'Backup Service',
        status: 'Stopped',
        startupType: 'Manual',
        description: 'Manages system backup operations',
        dependencies: ['Event Log']
      },
      {
        id: 'firewall',
        name: 'Firewall',
        displayName: 'Windows Firewall',
        status: 'Running',
        startupType: 'Automatic',
        description: 'Protects system from network threats',
        dependencies: []
      }
    ];
  }

  /**
   * Initialize hardware devices
   */
  initializeDevices() {
    return [
      {
        id: 'cpu_0',
        name: 'Intel Pentium II',
        type: 'Processor',
        status: 'Running',
        manufacturer: 'Intel Corporation',
        location: 'Socket 7',
        driverVersion: '6.1.7600.16385',
        driverDate: '2009-07-14',
        resources: [
          { type: 'Memory', address: '0x00000000', size: '4 GB' }
        ]
      },
      {
        id: 'memory_0',
        name: 'Physical Memory',
        type: 'Memory',
        status: 'Running',
        manufacturer: 'Generic',
        location: 'Motherboard',
        driverVersion: '6.1.7600.16385',
        driverDate: '2009-07-14',
        resources: [
          { type: 'Memory', address: '0x00000000', size: '16 MB' }
        ]
      },
      {
        id: 'disk_0',
        name: 'ST320413A',
        type: 'Disk Drive',
        status: 'Running',
        manufacturer: 'Seagate',
        location: 'IDE Channel 0',
        driverVersion: '6.1.7600.16385',
        driverDate: '2009-07-14',
        resources: [
          { type: 'IRQ', number: 14 },
          { type: 'I/O Port', address: '0x01F0-0x01F7' }
        ],
        properties: {
          capacity: '2.0 GB',
          mediaType: 'Fixed hard disk media'
        }
      },
      {
        id: 'network_0',
        name: 'Realtek RTL8139',
        type: 'Network Adapter',
        status: 'Running',
        manufacturer: 'Realtek',
        location: 'PCI Bus 1, Device 7, Function 0',
        driverVersion: '7.88.621.2009',
        driverDate: '2009-04-07',
        resources: [
          { type: 'IRQ', number: 19 },
          { type: 'I/O Port', address: '0xD000-0xD01F' },
          { type: 'Memory', address: '0xFEBF0000' }
        ]
      },
      {
        id: 'audio_0',
        name: 'Creative Sound Blaster',
        type: 'Sound Device',
        status: 'Running',
        manufacturer: 'Creative Labs',
        location: 'PCI Bus 1, Device 5, Function 0',
        driverVersion: '5.12.01.2025',
        driverDate: '2001-05-15',
        resources: [
          { type: 'IRQ', number: 5 },
          { type: 'I/O Port', address: '0x0220-0x022F' },
          { type: 'I/O Port', address: '0x0388-0x038B' },
          { type: 'Memory', address: '0xFECA0000' }
        ]
      },
      {
        id: 'display_0',
        name: 'NVIDIA RIVA TNT',
        type: 'Display Adapter',
        status: 'Running',
        manufacturer: 'NVIDIA',
        location: 'PCI Bus 1, Device 0, Function 0',
        driverVersion: '6.14.10.4614',
        driverDate: '2001-03-21',
        resources: [
          { type: 'IRQ', number: 11 },
          { type: 'Memory', address: '0xFC000000' },
          { type: 'Memory', address: '0xFEBF8000' }
        ],
        properties: {
          videoMemory: '16 MB',
          currentResolution: '1024x768',
          currentColorDepth: '16-bit'
        }
      },
      {
        id: 'keyboard_0',
        name: 'Standard 101/102-Key Keyboard',
        type: 'Keyboard',
        status: 'Running',
        manufacturer: 'Microsoft',
        location: 'Standard PS/2 Keyboard',
        driverVersion: '6.1.7600.16385',
        driverDate: '2009-07-14',
        resources: [
          { type: 'IRQ', number: 1 }
        ]
      },
      {
        id: 'mouse_0',
        name: 'Microsoft PS/2 Mouse',
        type: 'Mouse',
        status: 'Running',
        manufacturer: 'Microsoft',
        location: 'Standard PS/2 Mouse Port',
        driverVersion: '6.1.7600.16385',
        driverDate: '2009-07-14',
        resources: [
          { type: 'IRQ', number: 12 }
        ]
      }
    ];
  }

  /**
   * Initialize Windows registry structure
   */
  initializeRegistry() {
    return {
      'HKEY_LOCAL_MACHINE': {
        'HARDWARE': {
          'DESCRIPTION': {
            'System': {
              'CentralProcessor': {
                '0': {
                  'VendorIdentifier': 'GenuineIntel',
                  'Identifier': 'x86 Family 6 Model 3',
                  'CPUId': '0x000006F2',
                  '~MHz': '300'
                }
              }
            }
          }
        },
        'SOFTWARE': {
          'Microsoft': {
            'Windows NT': {
              'CurrentVersion': {
                'ProductName': 'Windows 97 Ultimate',
                'CurrentBuild': '2222',
                'ProductId': '00000-OEM-0000000-00000',
                'RegisteredOwner': 'Administrator',
                'RegisteredOrganization': 'Microsoft'
              }
            }
          }
        },
        'SYSTEM': {
          'CurrentControlSet': {
            'Services': {
              'Tcpip': {
                'Parameters': {
                  'EnableICMPRedirect': '1',
                  'EnableSecurityFilters': '0'
                }
              }
            }
          }
        }
      },
      'HKEY_CURRENT_USER': {
        'Software': {
          'Microsoft': {
            'Windows': {
              'CurrentVersion': {
                'Explorer': {
                  'ShellState': '25,64,0,0,0,0,0,0,0,0,0,0,0,0,0,0',
                  'StartRunMRU': 'cmd.exe\\1',
                  'Taskband': {
                    'GroupBy': '0',
                    'Order': '0'
                  }
                }
              }
            }
          }
        }
      }
    };
  }

  /**
   * Initialize firewall rules
   */
  initializeFirewallRules() {
    return [
      {
        id: 'rule_1',
        name: 'Allow HTTP',
        direction: 'Inbound',
        action: 'Allow',
        protocol: 'TCP',
        localPort: '80',
        remoteAddress: '*',
        enabled: true,
        profile: 'All'
      },
      {
        id: 'rule_2',
        name: 'Allow HTTPS',
        direction: 'Inbound',
        action: 'Allow',
        protocol: 'TCP',
        localPort: '443',
        remoteAddress: '*',
        enabled: true,
        profile: 'All'
      },
      {
        id: 'rule_3',
        name: 'Block Telnet',
        direction: 'Inbound',
        action: 'Block',
        protocol: 'TCP',
        localPort: '23',
        remoteAddress: '*',
        enabled: true,
        profile: 'All'
      },
      {
        id: 'rule_4',
        name: 'Allow FTP',
        direction: 'Inbound',
        action: 'Allow',
        protocol: 'TCP',
        localPort: '21',
        remoteAddress: '*',
        enabled: false,
        profile: 'All'
      }
    ];
  }

  /**
   * Start system monitoring loop
   */
  startSystemMonitoring() {
    setInterval(() => {
      this.updateSystemMetrics();
      this.notifyObservers('metricsUpdated', this.systemInfo);
    }, 2000);

    // Update process CPU usage
    setInterval(() => {
      this.processes.forEach(process => {
        process.cpuUsage = Math.random() * 20 + (process.name === 'Internet Explorer' ? 5 : 0);
        process.memoryUsage = process.memoryUsage + (Math.random() - 0.5) * 100;
      });
      this.notifyObservers('processUpdated', this.processes);
    }, 1000);
  }

  /**
   * Update system performance metrics
   */
  updateSystemMetrics() {
    // Simulate CPU usage
    this.systemInfo.cpu.usage = Math.random() * 50 + 10;

    // Simulate memory usage
    const usedMemory = this.systemInfo.totalMemory - this.systemInfo.availableMemory;
    const memoryVariation = (Math.random() - 0.5) * 0.1 * this.systemInfo.totalMemory;
    this.systemInfo.availableMemory = Math.max(
      0,
      this.systemInfo.availableMemory - memoryVariation
    );

    // Simulate disk usage
    const diskUsage = this.systemInfo.disk.C;
    diskUsage.used = diskUsage.total - (diskUsage.free - (Math.random() - 0.5) * 0.05 * diskUsage.total);
    diskUsage.free = diskUsage.total - diskUsage.used;
  }

  /**
   * Network Management Methods
   */
  getNetworkInterfaces() {
    return [...this.networkInterfaces];
  }

  connectNetworkInterface(interfaceId, config = {}) {
    const networkInterface = this.networkInterfaces.find(ni => ni.id === interfaceId);
    if (!networkInterface) {
      throw new Error(`Network interface ${interfaceId} not found`);
    }

    networkInterface.status = 'connected';
    if (config.ipAddress) networkInterface.ipAddress = config.ipAddress;
    if (config.subnetMask) networkInterface.subnetMask = config.subnetMask;
    if (config.gateway) networkInterface.gateway = config.gateway;
    if (config.dns) networkInterface.dns = config.dns;

    this.notifyObservers('networkChanged', networkInterface);
    return true;
  }

  disconnectNetworkInterface(interfaceId) {
    const networkInterface = this.networkInterfaces.find(ni => ni.id === interfaceId);
    if (!networkInterface) {
      throw new Error(`Network interface ${interfaceId} not found`);
    }

    networkInterface.status = 'disconnected';
    networkInterface.ipAddress = null;
    networkInterface.subnetMask = null;
    networkInterface.gateway = null;
    networkInterface.dns = [];

    this.notifyObservers('networkChanged', networkInterface);
    return true;
  }

  testConnection(host = 'google.com') {
    return new Promise((resolve) => {
      setTimeout(() => {
        const result = {
          host,
          success: Math.random() > 0.1, // 90% success rate
          responseTime: Math.random() * 200 + 10,
          timestamp: new Date().toISOString()
        };
        resolve(result);
      }, Math.random() * 2000);
    });
  }

  /**
   * System Monitoring Methods
   */
  getSystemInfo() {
    return { ...this.systemInfo };
  }

  getProcesses() {
    return [...this.processes];
  }

  terminateProcess(processId) {
    const index = this.processes.findIndex(p => p.id === processId);
    if (index === -1) {
      throw new Error(`Process ${processId} not found`);
    }

    const process = this.processes[index];
    if (['System', 'Registry Editor', 'Network Manager', 'Device Manager', 'Task Manager'].includes(process.name)) {
      throw new Error(`Cannot terminate system process: ${process.name}`);
    }

    this.processes.splice(index, 1);
    this.notifyObservers('processTerminated', processId);
    return true;
  }

  /**
   * Device Management Methods
   */
  getDevices() {
    return [...this.devices];
  }

  updateDeviceDriver(deviceId) {
    const device = this.devices.find(d => d.id === deviceId);
    if (!device) {
      throw new Error(`Device ${deviceId} not found`);
    }

    // Simulate driver update
    device.driverVersion = this.incrementVersion(device.driverVersion);
    device.driverDate = new Date().toISOString().split('T')[0];
    
    this.notifyObservers('deviceUpdated', device);
    return true;
  }

  incrementVersion(version) {
    const parts = version.split('.');
    const lastPart = parseInt(parts[parts.length - 1]) + 1;
    parts[parts.length - 1] = lastPart.toString();
    return parts.join('.');
  }

  /**
   * Service Management Methods
   */
  getServices() {
    return [...this.services];
  }

  startService(serviceId) {
    const service = this.services.find(s => s.id === serviceId);
    if (!service) {
      throw new Error(`Service ${serviceId} not found`);
    }

    if (service.status === 'Running') {
      throw new Error(`Service ${service.name} is already running`);
    }

    service.status = 'Running';
    this.notifyObservers('serviceChanged', service);
    return true;
  }

  stopService(serviceId) {
    const service = this.services.find(s => s.id === serviceId);
    if (!service) {
      throw new Error(`Service ${serviceId} not found`);
    }

    if (service.status === 'Stopped') {
      throw new Error(`Service ${service.name} is already stopped`);
    }

    service.status = 'Stopped';
    this.notifyObservers('serviceChanged', service);
    return true;
  }

  /**
   * Registry Methods
   */
  getRegistry() {
    return JSON.parse(JSON.stringify(this.registry));
  }

  getRegistryValue(key, valueName) {
    try {
      const parts = key.split('\\');
      let current = this.registry;
      
      for (const part of parts) {
        if (current[part]) {
          current = current[part];
        } else {
          return null;
        }
      }

      return current[valueName] || null;
    } catch (error) {
      return null;
    }
  }

  setRegistryValue(key, valueName, value) {
    try {
      const parts = key.split('\\');
      let current = this.registry;
      
      for (const part of parts) {
        if (!current[part]) {
          current[part] = {};
        }
        current = current[part];
      }

      current[valueName] = value;
      this.notifyObservers('registryChanged', { key, valueName, value });
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Backup and Restore Methods
   */
  createBackup(type, source, destination) {
    const jobId = `backup_${Date.now()}`;
    const backupJob = {
      id: jobId,
      type,
      source,
      destination,
      status: 'Running',
      progress: 0,
      startTime: new Date().toISOString(),
      endTime: null,
      error: null
    };

    this.backupJobs.push(backupJob);
    
    // Simulate backup progress
    const progressInterval = setInterval(() => {
      backupJob.progress += Math.random() * 10 + 5;
      if (backupJob.progress >= 100) {
        backupJob.progress = 100;
        backupJob.status = 'Completed';
        backupJob.endTime = new Date().toISOString();
        clearInterval(progressInterval);
        this.notifyObservers('backupCompleted', backupJob);
      } else {
        this.notifyObservers('backupProgress', backupJob);
      }
    }, 500);

    return backupJob;
  }

  getBackupJobs() {
    return [...this.backupJobs];
  }

  /**
   * Firewall Management Methods
   */
  getFirewallRules() {
    return [...this.firewallRules];
  }

  addFirewallRule(rule) {
    const newRule = {
      id: `rule_${Date.now()}`,
      ...rule,
      enabled: true
    };
    this.firewallRules.push(newRule);
    this.notifyObservers('firewallRuleAdded', newRule);
    return newRule;
  }

  removeFirewallRule(ruleId) {
    const index = this.firewallRules.findIndex(r => r.id === ruleId);
    if (index === -1) {
      throw new Error(`Firewall rule ${ruleId} not found`);
    }

    const rule = this.firewallRules[index];
    this.firewallRules.splice(index, 1);
    this.notifyObservers('firewallRuleRemoved', ruleId);
    return true;
  }

  toggleFirewallRule(ruleId) {
    const rule = this.firewallRules.find(r => r.id === ruleId);
    if (!rule) {
      throw new Error(`Firewall rule ${ruleId} not found`);
    }

    rule.enabled = !rule.enabled;
    this.notifyObservers('firewallRuleChanged', rule);
    return true;
  }

  /**
   * Observer Pattern for real-time updates
   */
  addObserver(callback) {
    this.observers.add(callback);
  }

  removeObserver(callback) {
    this.observers.delete(callback);
  }

  notifyObservers(event, data) {
    this.observers.forEach(callback => {
      try {
        callback(event, data);
      } catch (error) {
        console.error('Error in system manager observer:', error);
      }
    });
  }
}

// Export singleton instance
export const systemManager = new SystemManager();
export default systemManager;