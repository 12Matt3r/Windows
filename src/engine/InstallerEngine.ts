/**
 * Installer Engine - Handles parsing and installation of legacy Windows installers
 * Supports .msi, .exe, and .cab formats
 */

import { compatibilityEngine, type ExecutableInfo } from './CompatibilityEngine';
import { programStorage } from '../engines/ProgramStorage';

export interface InstallerMetadata {
  name: string;
  version: string;
  publisher: string;
  description: string;
  installSize: number;
  requiredSpace: number;
  targetDirectory: string;
  registryKeys: string[];
  fileList: string[];
}

export interface InstallProgress {
  stage: 'analyzing' | 'extracting' | 'copying' | 'registry' | 'complete' | 'error';
  progress: number; // 0-100
  message: string;
  error?: string;
}

export interface InstalledProgram {
  id: string;
  name: string;
  version: string;
  publisher: string;
  installDate: Date;
  size: number;
  category: string;
  compatibility: string[];
  executable: string;
  icon: string;
  uninstallCommand?: string;
}

class InstallerEngine {
  private installedPrograms: Map<string, InstalledProgram> = new Map();
  private installProgress: Map<string, InstallProgress> = new Map();
  private initialized: boolean = false;

  /**
   * Initialize engine and load programs from IndexedDB
   */
  async init(): Promise<void> {
    if (this.initialized) return;
    
    try {
      await programStorage.init();
      const storedPrograms = await programStorage.getAllPrograms();
      
      storedPrograms.forEach(program => {
        this.installedPrograms.set(program.id, program);
      });
      
      console.log(`[InstallerEngine] Loaded ${storedPrograms.length} programs from storage`);
      this.initialized = true;
    } catch (error) {
      console.error('[InstallerEngine] Failed to initialize:', error);
    }
  }

  /**
   * Parse MSI installer metadata
   */
  private async parseMSI(file: File): Promise<InstallerMetadata> {
    // MSI files are compound documents - simplified parsing
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    // Extract basic info from file structure
    // In real implementation, would use proper MSI parser
    return {
      name: file.name.replace('.msi', ''),
      version: '1.0.0',
      publisher: 'Unknown Publisher',
      description: `Legacy application installer`,
      installSize: file.size,
      requiredSpace: file.size * 2, // Installation typically needs 2x space
      targetDirectory: `C:\\Program Files\\${file.name.replace('.msi', '')}`,
      registryKeys: [
        `HKEY_LOCAL_MACHINE\\SOFTWARE\\${file.name.replace('.msi', '')}`,
      ],
      fileList: [`${file.name.replace('.msi', '')}.exe`, 'config.ini', 'data.dll'],
    };
  }

  /**
   * Parse EXE installer metadata
   */
  private async parseEXE(file: File): Promise<InstallerMetadata> {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const textContent = new TextDecoder('utf-8', { fatal: false }).decode(bytes);

    // Look for common installer signatures
    const isNullsoftInstaller = textContent.includes('NSIS');
    const isInnoSetup = textContent.includes('Inno Setup');
    const isInstallShield = textContent.includes('InstallShield');

    let installerType = 'Generic';
    if (isNullsoftInstaller) installerType = 'NSIS';
    else if (isInnoSetup) installerType = 'Inno Setup';
    else if (isInstallShield) installerType = 'InstallShield';

    return {
      name: file.name.replace('.exe', ''),
      version: '1.0.0',
      publisher: 'Unknown Publisher',
      description: `${installerType} installer package`,
      installSize: file.size,
      requiredSpace: file.size * 2.5,
      targetDirectory: `C:\\Program Files\\${file.name.replace('.exe', '')}`,
      registryKeys: [
        `HKEY_LOCAL_MACHINE\\SOFTWARE\\${file.name.replace('.exe', '')}`,
        `HKEY_CURRENT_USER\\SOFTWARE\\${file.name.replace('.exe', '')}`,
      ],
      fileList: [`${file.name.replace('.exe', '')}.exe`],
    };
  }

  /**
   * Parse CAB archive metadata
   */
  private async parseCAB(file: File): Promise<InstallerMetadata> {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    // CAB format header parsing (simplified)
    // Signature: MSCF (0x4D534346)
    const isValidCAB = bytes[0] === 0x4D && bytes[1] === 0x53 && 
                       bytes[2] === 0x43 && bytes[3] === 0x46;

    if (!isValidCAB) {
      throw new Error('Invalid CAB file format');
    }

    return {
      name: file.name.replace('.cab', ''),
      version: '1.0.0',
      publisher: 'Microsoft',
      description: 'Cabinet archive file',
      installSize: file.size,
      requiredSpace: file.size * 1.5,
      targetDirectory: `C:\\Windows\\System32\\`,
      registryKeys: [],
      fileList: ['system.dll', 'library.dll', 'config.ini'],
    };
  }

  /**
   * Analyze installer file and extract metadata
   */
  async analyzeInstaller(file: File): Promise<InstallerMetadata> {
    const extension = file.name.split('.').pop()?.toLowerCase();

    switch (extension) {
      case 'msi':
        return await this.parseMSI(file);
      case 'exe':
        return await this.parseEXE(file);
      case 'cab':
        return await this.parseCAB(file);
      default:
        throw new Error(`Unsupported installer format: ${extension}`);
    }
  }

  /**
   * Simulate installation process with progress updates
   */
  async installProgram(
    file: File,
    metadata: InstallerMetadata,
    onProgress?: (progress: InstallProgress) => void
  ): Promise<InstalledProgram> {
    const installId = `install_${Date.now()}`;
    
    try {
      // Stage 1: Analyzing
      this.updateProgress(installId, 'analyzing', 10, 'Analyzing installer...', onProgress);
      await this.delay(800);

      // Stage 2: Extracting
      this.updateProgress(installId, 'extracting', 30, 'Extracting files...', onProgress);
      await this.delay(1200);

      // Check compatibility requirements
      const execInfo = await compatibilityEngine.analyzeExecutable(file);
      const compatibility = compatibilityEngine.canRunExecutable(execInfo);

      if (!compatibility.compatible) {
        throw new Error(`Compatibility check failed: ${compatibility.issues.join(', ')}`);
      }

      // Stage 3: Copying files
      this.updateProgress(installId, 'copying', 60, 'Copying files to destination...', onProgress);
      await this.delay(1500);

      // Stage 4: Registry updates
      this.updateProgress(installId, 'registry', 80, 'Updating registry...', onProgress);
      await this.delay(600);

      // Register in compatibility engine registry
      for (const key of metadata.registryKeys) {
        compatibilityEngine.registryWrite(key, {
          DisplayName: metadata.name,
          DisplayVersion: metadata.version,
          Publisher: metadata.publisher,
          InstallLocation: metadata.targetDirectory,
          InstallDate: new Date().toISOString(),
        });
      }

      // Stage 5: Complete
      this.updateProgress(installId, 'complete', 100, 'Installation complete!', onProgress);

      // Create installed program record
      const program: InstalledProgram = {
        id: `prog_${Date.now()}`,
        name: metadata.name,
        version: metadata.version,
        publisher: metadata.publisher,
        installDate: new Date(),
        size: metadata.installSize,
        category: this.categorizeProgram(metadata.name),
        compatibility: this.determineCompatibility(execInfo),
        executable: metadata.fileList[0] || `${metadata.name}.exe`,
        icon: this.getIconForCategory(this.categorizeProgram(metadata.name)),
        uninstallCommand: `uninstall_${metadata.name}`,
      };

      this.installedPrograms.set(program.id, program);
      console.log(`[InstallerEngine] Installed ${program.name} (${program.id})`);

      // Save to IndexedDB for persistence
      try {
        await programStorage.saveProgram(program);
        console.log(`[InstallerEngine] Saved program to IndexedDB: ${program.name}`);
      } catch (error) {
        console.error('[InstallerEngine] Failed to save program to IndexedDB:', error);
      }

      return program;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Installation failed';
      this.updateProgress(installId, 'error', 0, errorMessage, onProgress);
      throw error;
    } finally {
      this.installProgress.delete(installId);
    }
  }

  /**
   * Uninstall a program
   */
  async uninstallProgram(programId: string): Promise<boolean> {
    const program = this.installedPrograms.get(programId);
    if (!program) {
      throw new Error('Program not found');
    }

    // Remove registry entries
    const registryKey = `HKEY_LOCAL_MACHINE\\SOFTWARE\\${program.name}`;
    compatibilityEngine.registryWrite(registryKey, null);

    // Remove from installed programs
    this.installedPrograms.delete(programId);
    
    // Remove from IndexedDB
    try {
      await programStorage.deleteProgram(programId);
      console.log(`[InstallerEngine] Removed program from IndexedDB: ${programId}`);
    } catch (error) {
      console.error('[InstallerEngine] Failed to remove program from IndexedDB:', error);
    }
    
    console.log(`[InstallerEngine] Uninstalled ${program.name} (${programId})`);
    return true;
  }

  /**
   * Get all installed programs
   */
  getInstalledPrograms(): InstalledProgram[] {
    return Array.from(this.installedPrograms.values());
  }

  /**
   * Get specific installed program
   */
  getProgram(programId: string): InstalledProgram | undefined {
    return this.installedPrograms.get(programId);
  }

  /**
   * Update installation progress
   */
  private updateProgress(
    installId: string,
    stage: InstallProgress['stage'],
    progress: number,
    message: string,
    callback?: (progress: InstallProgress) => void
  ): void {
    const progressInfo: InstallProgress = { stage, progress, message };
    this.installProgress.set(installId, progressInfo);
    
    if (callback) {
      callback(progressInfo);
    }
  }

  /**
   * Delay helper for simulating installation time
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Categorize program based on name heuristics
   */
  private categorizeProgram(name: string): string {
    const nameLower = name.toLowerCase();
    
    if (nameLower.includes('game') || nameLower.includes('play')) return 'Games';
    if (nameLower.includes('office') || nameLower.includes('word') || nameLower.includes('excel')) return 'Productivity';
    if (nameLower.includes('photo') || nameLower.includes('image') || nameLower.includes('paint')) return 'Graphics';
    if (nameLower.includes('media') || nameLower.includes('player') || nameLower.includes('music')) return 'Multimedia';
    if (nameLower.includes('dev') || nameLower.includes('code') || nameLower.includes('studio')) return 'Development';
    if (nameLower.includes('net') || nameLower.includes('browser') || nameLower.includes('mail')) return 'Internet';
    
    return 'Utilities';
  }

  /**
   * Determine compatibility based on executable info
   */
  private determineCompatibility(execInfo: ExecutableInfo): string[] {
    const compatibility: string[] = ['Win97'];
    
    if (execInfo.architecture === 'x86') {
      compatibility.push('WinXP');
      
      if (!execInfo.dotNetRequired || execInfo.requiredLibraries.includes('.NET Framework')) {
        compatibility.push('Vista');
      }
    }

    return compatibility;
  }

  /**
   * Get icon emoji for program category
   */
  private getIconForCategory(category: string): string {
    const icons: Record<string, string> = {
      'Games': '🎮',
      'Productivity': '📝',
      'Graphics': '🎨',
      'Multimedia': '🎵',
      'Development': '💻',
      'Internet': '🌐',
      'Utilities': '🔧',
    };
    return icons[category] || '📦';
  }

  /**
   * Load pre-installed programs (for demo purposes)
   */
  async loadPreinstalledPrograms(): Promise<void> {
    const preinstalled: InstalledProgram[] = [
      {
        id: 'prog_1001',
        name: 'Notepad XP',
        version: '5.1.2600',
        publisher: 'Microsoft Corporation',
        installDate: new Date('2024-01-15'),
        size: 2048000,
        category: 'Utilities',
        compatibility: ['Win97', 'WinXP', 'Vista'],
        executable: 'notepad.exe',
        icon: '📝',
      },
      {
        id: 'prog_1002',
        name: 'Paint Classic',
        version: '6.0',
        publisher: 'Microsoft Corporation',
        installDate: new Date('2024-01-15'),
        size: 5120000,
        category: 'Graphics',
        compatibility: ['Win97', 'WinXP'],
        executable: 'mspaint.exe',
        icon: '🎨',
      },
      {
        id: 'prog_1003',
        name: 'Windows Media Player',
        version: '11.0',
        publisher: 'Microsoft Corporation',
        installDate: new Date('2024-01-20'),
        size: 15360000,
        category: 'Multimedia',
        compatibility: ['WinXP', 'Vista'],
        executable: 'wmplayer.exe',
        icon: '🎵',
      },
      {
        id: 'prog_1004',
        name: 'Minesweeper XP',
        version: '5.1',
        publisher: 'Microsoft Corporation',
        installDate: new Date('2024-01-15'),
        size: 1024000,
        category: 'Games',
        compatibility: ['Win97', 'WinXP', 'Vista', 'Universal'],
        executable: 'winmine.exe',
        icon: '💣',
      },
    ];

    for (const program of preinstalled) {
      this.installedPrograms.set(program.id, program);
      
      // Save to IndexedDB
      try {
        await programStorage.saveProgram(program);
      } catch (error) {
        console.error(`[InstallerEngine] Failed to save pre-installed program ${program.name}:`, error);
      }
    }

    console.log(`[InstallerEngine] Loaded ${preinstalled.length} pre-installed programs`);
  }
}

// Singleton instance
export const installerEngine = new InstallerEngine();
