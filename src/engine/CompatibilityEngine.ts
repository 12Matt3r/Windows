/**
 * Compatibility Engine - Core emulation system for legacy Windows applications
 * Provides runtime environment simulation for XP/Vista era programs
 */

export interface RuntimeEnvironment {
  dotNetVersion: string[];
  directXVersion: string[];
  registryAccess: boolean;
  fileSystemAccess: boolean;
}

export interface ExecutableInfo {
  filename: string;
  size: number;
  format: 'exe' | 'msi' | 'cab';
  architecture: 'x86' | 'x64' | 'unknown';
  requiredLibraries: string[];
  dotNetRequired: boolean;
  directXRequired: boolean;
}

export interface ProcessInfo {
  id: string;
  name: string;
  executable: string;
  startTime: number;
  status: 'running' | 'paused' | 'stopped';
  memoryUsage: number;
  cpuUsage: number;
  windowHandle: string | null;
}

class CompatibilityEngine {
  private runtime: RuntimeEnvironment;
  private processes: Map<string, ProcessInfo> = new Map();
  private registry: Map<string, any> = new Map();
  private fileSystem: Map<string, Uint8Array> = new Map();
  private nextProcessId = 1000;

  constructor() {
    this.runtime = {
      dotNetVersion: [],
      directXVersion: [],
      registryAccess: false,
      fileSystemAccess: false,
    };
    this.initializeRegistry();
  }

  /**
   * Initialize virtual registry with common Windows paths
   */
  private initializeRegistry(): void {
    this.registry.set('HKEY_LOCAL_MACHINE\\SOFTWARE', {});
    this.registry.set('HKEY_CURRENT_USER\\SOFTWARE', {});
    this.registry.set('HKEY_CLASSES_ROOT', {});
    this.registry.set('HKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet', {});
  }

  /**
   * Enable .NET Framework compatibility
   */
  enableDotNetFramework(versions: string[] = ['2.0', '3.5']): void {
    this.runtime.dotNetVersion = versions;
    this.runtime.registryAccess = true;
    
    // Register .NET in virtual registry
    this.registry.set('HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\.NETFramework', {
      versions: versions,
      InstallRoot: 'C:\\Windows\\Microsoft.NET\\Framework\\',
    });

    console.log(`[CompatibilityEngine] .NET Framework ${versions.join(', ')} enabled`);
  }

  /**
   * Enable DirectX compatibility
   */
  enableDirectX(versions: string[] = ['9', '10', '11']): void {
    this.runtime.directXVersion = versions;
    
    // Register DirectX in virtual registry
    this.registry.set('HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\DirectX', {
      versions: versions,
      Version: versions[versions.length - 1],
      InstalledVersion: versions[versions.length - 1],
    });

    console.log(`[CompatibilityEngine] DirectX ${versions.join(', ')} enabled`);
  }

  /**
   * Analyze executable file to determine requirements
   */
  async analyzeExecutable(file: File): Promise<ExecutableInfo> {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    
    // PE header detection (starts with 'MZ')
    const isPE = bytes[0] === 0x4D && bytes[1] === 0x5A;
    
    // MSI detection (compound file format)
    const isMSI = bytes[0] === 0xD0 && bytes[1] === 0xCF;
    
    // CAB detection
    const isCAB = bytes[0] === 0x4D && bytes[1] === 0x53 && bytes[2] === 0x43 && bytes[3] === 0x46;

    let format: 'exe' | 'msi' | 'cab' = 'exe';
    if (isMSI) format = 'msi';
    else if (isCAB) format = 'cab';

    // Detect architecture from PE header
    let architecture: 'x86' | 'x64' | 'unknown' = 'unknown';
    if (isPE) {
      const peOffset = bytes[60] | (bytes[61] << 8) | (bytes[62] << 16) | (bytes[63] << 24);
      if (peOffset + 24 < bytes.length) {
        const machine = bytes[peOffset + 4] | (bytes[peOffset + 5] << 8);
        if (machine === 0x014c) architecture = 'x86';
        else if (machine === 0x8664) architecture = 'x64';
      }
    }

    // Scan for common library references
    const requiredLibraries: string[] = [];
    const textContent = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    
    if (textContent.includes('mscoree.dll') || textContent.includes('mscorlib')) {
      requiredLibraries.push('.NET Framework');
    }
    if (textContent.includes('d3d9.dll') || textContent.includes('d3d10') || textContent.includes('d3d11')) {
      requiredLibraries.push('DirectX');
    }
    if (textContent.includes('kernel32.dll')) {
      requiredLibraries.push('Windows API');
    }

    return {
      filename: file.name,
      size: file.size,
      format,
      architecture,
      requiredLibraries,
      dotNetRequired: requiredLibraries.includes('.NET Framework'),
      directXRequired: requiredLibraries.includes('DirectX'),
    };
  }

  /**
   * Check if system can run the executable
   */
  canRunExecutable(info: ExecutableInfo): { compatible: boolean; issues: string[] } {
    const issues: string[] = [];

    if (info.dotNetRequired && this.runtime.dotNetVersion.length === 0) {
      issues.push('.NET Framework not enabled');
    }

    if (info.directXRequired && this.runtime.directXVersion.length === 0) {
      issues.push('DirectX not enabled');
    }

    if (info.architecture === 'x64') {
      issues.push('64-bit applications not fully supported (x86 only)');
    }

    return {
      compatible: issues.length === 0,
      issues,
    };
  }

  /**
   * Launch a program in compatibility mode
   */
  async launchProgram(info: ExecutableInfo, file: File): Promise<ProcessInfo> {
    const compatibility = this.canRunExecutable(info);
    
    if (!compatibility.compatible) {
      throw new Error(`Cannot launch program: ${compatibility.issues.join(', ')}`);
    }

    const processId = `proc_${this.nextProcessId++}`;
    const buffer = await file.arrayBuffer();
    
    // Store executable in virtual file system
    this.fileSystem.set(`C:\\Program Files\\${info.filename}`, new Uint8Array(buffer));

    const process: ProcessInfo = {
      id: processId,
      name: info.filename.replace(/\.[^.]+$/, ''),
      executable: info.filename,
      startTime: Date.now(),
      status: 'running',
      memoryUsage: Math.floor(info.size / 1024), // KB
      cpuUsage: Math.random() * 20 + 5, // Simulated 5-25%
      windowHandle: `window_${processId}`,
    };

    this.processes.set(processId, process);

    console.log(`[CompatibilityEngine] Launched ${info.filename} (${processId})`);
    return process;
  }

  /**
   * Get all running processes
   */
  getProcesses(): ProcessInfo[] {
    return Array.from(this.processes.values());
  }

  /**
   * Terminate a process
   */
  terminateProcess(processId: string): boolean {
    const process = this.processes.get(processId);
    if (!process) return false;

    process.status = 'stopped';
    this.processes.delete(processId);
    
    console.log(`[CompatibilityEngine] Terminated ${process.name} (${processId})`);
    return true;
  }

  /**
   * Read from virtual registry
   */
  registryRead(key: string): any {
    return this.registry.get(key);
  }

  /**
   * Write to virtual registry
   */
  registryWrite(key: string, value: any): void {
    this.registry.set(key, value);
    console.log(`[CompatibilityEngine] Registry write: ${key}`);
  }

  /**
   * Get runtime environment status
   */
  getRuntimeStatus(): RuntimeEnvironment & { processCount: number; memoryUsage: number } {
    const totalMemory = Array.from(this.processes.values())
      .reduce((sum, p) => sum + p.memoryUsage, 0);

    return {
      ...this.runtime,
      processCount: this.processes.size,
      memoryUsage: totalMemory,
    };
  }

  /**
   * Reset compatibility engine
   */
  reset(): void {
    this.processes.clear();
    this.fileSystem.clear();
    this.initializeRegistry();
    this.runtime.dotNetVersion = [];
    this.runtime.directXVersion = [];
    console.log('[CompatibilityEngine] Reset complete');
  }
}

// Singleton instance
export const compatibilityEngine = new CompatibilityEngine();
