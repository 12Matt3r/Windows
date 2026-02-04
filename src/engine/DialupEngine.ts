/**
 * Dial-up Connection Engine - Simulates authentic 56k modem connection experience
 * Includes modem sounds, connection sequences, and network status management
 */

export interface ConnectionConfig {
  ispName: string;
  username: string;
  password: string;
  phoneNumber: string;
  speed: '28.8k' | '33.6k' | '56k';
}

export interface ConnectionStatus {
  isConnected: boolean;
  isConnecting: boolean;
  stage: 'idle' | 'dialing' | 'handshake' | 'authenticating' | 'connected' | 'disconnected' | 'error';
  progress: number; // 0-100
  message: string;
  speed: string;
  connectionTime: number; // seconds
  error?: string;
}

export interface NetworkStats {
  bytesReceived: number;
  bytesSent: number;
  connectionDuration: number; // seconds
  averageSpeed: number; // kbps
}

class DialupEngine {
  private connectionStatus: ConnectionStatus = {
    isConnected: false,
    isConnecting: false,
    stage: 'idle',
    progress: 0,
    message: 'Disconnected',
    speed: '0 kbps',
    connectionTime: 0,
  };

  private networkStats: NetworkStats = {
    bytesReceived: 0,
    bytesSent: 0,
    connectionDuration: 0,
    averageSpeed: 0,
  };

  private audioContext: AudioContext | null = null;
  private connectionInterval: NodeJS.Timeout | null = null;
  private startTime: number = 0;
  private statusCallbacks: ((status: ConnectionStatus) => void)[] = [];

  /**
   * Initialize audio context for modem sounds
   */
  private initAudioContext(): void {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  /**
   * Play authentic modem connection sounds
   */
  private async playModemSounds(stage: 'dialing' | 'handshake'): Promise<void> {
    this.initAudioContext();
    if (!this.audioContext) return;

    const ctx = this.audioContext;
    const duration = stage === 'dialing' ? 2 : 3;

    if (stage === 'dialing') {
      // DTMF dial tones
      const tones = [
        [697, 1209], // 1
        [697, 1336], // 2
        [697, 1477], // 3
        [770, 1209], // 4
        [770, 1336], // 5
        [770, 1477], // 6
        [852, 1336], // 8
      ];

      for (let i = 0; i < tones.length; i++) {
        const [freq1, freq2] = tones[i];
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gainNode = ctx.createGain();

        osc1.type = 'sine';
        osc2.type = 'sine';
        osc1.frequency.value = freq1;
        osc2.frequency.value = freq2;

        gainNode.gain.value = 0.1;

        osc1.connect(gainNode);
        osc2.connect(gainNode);
        gainNode.connect(ctx.destination);

        const startTime = ctx.currentTime + (i * 0.15);
        osc1.start(startTime);
        osc2.start(startTime);
        osc1.stop(startTime + 0.1);
        osc2.stop(startTime + 0.1);
      }
    } else if (stage === 'handshake') {
      // Modem handshake noise
      const bufferSize = ctx.sampleRate * duration;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      // Generate realistic handshake noise
      for (let i = 0; i < bufferSize; i++) {
        const t = i / ctx.sampleRate;
        // Carrier frequencies with modulation
        const carrier = Math.sin(2 * Math.PI * 1800 * t) * 0.3;
        const modulation = Math.sin(2 * Math.PI * 600 * t) * 0.5;
        const noise = (Math.random() * 2 - 1) * 0.2;
        data[i] = carrier + modulation + noise;
      }

      const source = ctx.createBufferSource();
      const gainNode = ctx.createGain();
      source.buffer = buffer;
      gainNode.gain.value = 0.15;

      source.connect(gainNode);
      gainNode.connect(ctx.destination);
      source.start();
    }
  }

  /**
   * Simulate dial-up connection sequence
   */
  async connect(config: ConnectionConfig): Promise<boolean> {
    if (this.connectionStatus.isConnecting || this.connectionStatus.isConnected) {
      console.warn('[DialupEngine] Already connecting or connected');
      return false;
    }

    console.log(`[DialupEngine] Starting connection to ${config.ispName}...`);
    this.connectionStatus.isConnecting = true;
    this.startTime = Date.now();

    try {
      // Stage 1: Dialing
      this.updateStatus('dialing', 10, 'Dialing...');
      this.playModemSounds('dialing');
      await this.delay(2500);

      // Stage 2: Handshake
      this.updateStatus('handshake', 40, 'Connecting to remote server...');
      this.playModemSounds('handshake');
      await this.delay(3500);

      // Stage 3: Authenticating
      this.updateStatus('authenticating', 70, `Verifying username: ${config.username}`);
      await this.delay(1500);

      // Stage 4: Connected
      const speed = this.calculateSpeed(config.speed);
      this.connectionStatus.isConnected = true;
      this.connectionStatus.isConnecting = false;
      this.connectionStatus.connectionTime = Math.floor((Date.now() - this.startTime) / 1000);
      this.updateStatus('connected', 100, 'Connected successfully', speed);

      // Start connection timer
      this.startConnectionTimer();

      console.log(`[DialupEngine] Connected at ${speed}`);
      return true;

    } catch (error) {
      this.updateStatus('error', 0, 'Connection failed', '0 kbps', 
        error instanceof Error ? error.message : 'Unknown error');
      this.connectionStatus.isConnecting = false;
      return false;
    }
  }

  /**
   * Disconnect from dial-up
   */
  disconnect(): void {
    if (!this.connectionStatus.isConnected) {
      console.warn('[DialupEngine] Not connected');
      return;
    }

    console.log('[DialupEngine] Disconnecting...');
    this.connectionStatus.isConnected = false;
    this.updateStatus('disconnected', 0, 'Disconnected');

    if (this.connectionInterval) {
      clearInterval(this.connectionInterval);
      this.connectionInterval = null;
    }

    this.networkStats.connectionDuration = Math.floor((Date.now() - this.startTime) / 1000);
  }

  /**
   * Calculate realistic connection speed
   */
  private calculateSpeed(maxSpeed: string): string {
    const speeds = {
      '28.8k': Math.floor(Math.random() * 4000) + 24000, // 24-28 kbps
      '33.6k': Math.floor(Math.random() * 4000) + 30000, // 30-34 kbps
      '56k': Math.floor(Math.random() * 8000) + 45000,   // 45-53 kbps (real 56k rarely reaches 56)
    };

    const bps = speeds[maxSpeed];
    return `${(bps / 1000).toFixed(1)} kbps`;
  }

  /**
   * Start connection timer
   */
  private startConnectionTimer(): void {
    this.connectionInterval = setInterval(() => {
      if (this.connectionStatus.isConnected) {
        this.connectionStatus.connectionTime++;
        this.networkStats.connectionDuration = this.connectionStatus.connectionTime;
        
        // Simulate network activity
        this.networkStats.bytesReceived += Math.floor(Math.random() * 5000) + 1000;
        this.networkStats.bytesSent += Math.floor(Math.random() * 1000) + 100;
        
        this.notifyStatusChange();
      }
    }, 1000);
  }

  /**
   * Update connection status and notify listeners
   */
  private updateStatus(
    stage: ConnectionStatus['stage'],
    progress: number,
    message: string,
    speed?: string,
    error?: string
  ): void {
    this.connectionStatus.stage = stage;
    this.connectionStatus.progress = progress;
    this.connectionStatus.message = message;
    if (speed) this.connectionStatus.speed = speed;
    if (error) this.connectionStatus.error = error;

    this.notifyStatusChange();
  }

  /**
   * Notify all status listeners
   */
  private notifyStatusChange(): void {
    this.statusCallbacks.forEach(callback => callback({ ...this.connectionStatus }));
  }

  /**
   * Subscribe to connection status updates
   */
  onStatusChange(callback: (status: ConnectionStatus) => void): () => void {
    this.statusCallbacks.push(callback);
    // Return unsubscribe function
    return () => {
      this.statusCallbacks = this.statusCallbacks.filter(cb => cb !== callback);
    };
  }

  /**
   * Get current connection status
   */
  getStatus(): ConnectionStatus {
    return { ...this.connectionStatus };
  }

  /**
   * Get network statistics
   */
  getNetworkStats(): NetworkStats {
    return { ...this.networkStats };
  }

  /**
   * Format bytes to human-readable string
   */
  formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  /**
   * Format connection time
   */
  formatTime(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  }

  /**
   * Delay helper
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Reset engine
   */
  reset(): void {
    this.disconnect();
    this.connectionStatus = {
      isConnected: false,
      isConnecting: false,
      stage: 'idle',
      progress: 0,
      message: 'Disconnected',
      speed: '0 kbps',
      connectionTime: 0,
    };
    this.networkStats = {
      bytesReceived: 0,
      bytesSent: 0,
      connectionDuration: 0,
      averageSpeed: 0,
    };
    console.log('[DialupEngine] Reset complete');
  }
}

// Singleton instance
export const dialupEngine = new DialupEngine();
