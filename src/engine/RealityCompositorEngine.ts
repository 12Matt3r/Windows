/**
 * WebGPU Compositor with WebGL Fallback
 * Provides GPU-accelerated rendering with automatic fallback
 */

export interface CompositorConfig {
  preferredAPI: 'webgpu' | 'webgl';
  effects: {
    bloom: boolean;
    shadows: boolean;
    particles: boolean;
    blur: boolean;
  };
}

export interface GPUStats {
  api: 'webgpu' | 'webgl' | 'none';
  fps: number;
  memory: number;
  drawCalls: number;
}

class RealityCompositorEngine {
  private device: any | null = null; // GPUDevice when WebGPU available
  private context: any | null = null; // GPUCanvasContext or WebGL2RenderingContext
  private currentAPI: 'webgpu' | 'webgl' | 'none' = 'none';
  private canvas: HTMLCanvasElement | null = null;
  private animationFrameId: number | null = null;
  private stats: GPUStats = {
    api: 'none',
    fps: 0,
    memory: 0,
    drawCalls: 0,
  };

  /**
   * Initialize compositor
   */
  async initialize(canvas: HTMLCanvasElement, config: CompositorConfig): Promise<boolean> {
    this.canvas = canvas;

    // Try WebGPU first if preferred
    if (config.preferredAPI === 'webgpu' && 'gpu' in navigator) {
      const initialized = await this.initializeWebGPU();
      if (initialized) {
        this.currentAPI = 'webgpu';
        this.stats.api = 'webgpu';
        return true;
      }
    }

    // Fallback to WebGL2
    const initialized = this.initializeWebGL();
    if (initialized) {
      this.currentAPI = 'webgl';
      this.stats.api = 'webgl';
      return true;
    }

    return false;
  }

  /**
   * Initialize WebGPU
   */
  private async initializeWebGPU(): Promise<boolean> {
    try {
      if (!('gpu' in navigator)) {
        console.warn('WebGPU not supported');
        return false;
      }

      const adapter = await (navigator as any).gpu.requestAdapter();
      if (!adapter) {
        console.warn('WebGPU adapter not found');
        return false;
      }

      this.device = await adapter.requestDevice();

      if (!this.canvas) return false;

      this.context = this.canvas.getContext('webgpu') as any; // GPUCanvasContext
      if (!this.context) return false;

      const presentationFormat = (navigator as any).gpu.getPreferredCanvasFormat();

      this.context.configure({
        device: this.device,
        format: presentationFormat,
        alphaMode: 'premultiplied',
      });

      console.log('WebGPU initialized successfully');
      return true;
    } catch (error) {
      console.error('WebGPU initialization failed:', error);
      return false;
    }
  }

  /**
   * Initialize WebGL2
   */
  private initializeWebGL(): boolean {
    try {
      if (!this.canvas) return false;

      this.context = this.canvas.getContext('webgl2', {
        alpha: true,
        antialias: true,
        depth: true,
        stencil: false,
        powerPreference: 'high-performance',
      }) as WebGL2RenderingContext;

      if (!this.context) {
        console.warn('WebGL2 not supported');
        return false;
      }

      console.log('WebGL2 initialized successfully');
      return true;
    } catch (error) {
      console.error('WebGL2 initialization failed:', error);
      return false;
    }
  }

  /**
   * Render frame with WebGPU
   */
  private renderWebGPU(): void {
    if (!this.device || !this.context) return;

    const gpuContext = this.context; // as GPUCanvasContext
    const commandEncoder = this.device.createCommandEncoder();
    const textureView = gpuContext.getCurrentTexture().createView();

    const renderPassDescriptor: any = { // GPURenderPassDescriptor
      colorAttachments: [
        {
          view: textureView,
          clearValue: { r: 0.0, g: 0.0, b: 0.0, a: 1.0 },
          loadOp: 'clear',
          storeOp: 'store',
        },
      ],
    };

    const passEncoder = commandEncoder.beginRenderPass(renderPassDescriptor);
    passEncoder.end();

    this.device.queue.submit([commandEncoder.finish()]);
  }

  /**
   * Render frame with WebGL
   */
  private renderWebGL(): void {
    if (!this.context || this.currentAPI !== 'webgl') return;

    const gl = this.context as WebGL2RenderingContext;

    gl.clearColor(0.0, 0.0, 0.0, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // WebGL rendering logic here
    this.stats.drawCalls++;
  }

  /**
   * Start render loop
   */
  startRenderLoop(callback?: () => void): void {
    const render = () => {
      if (this.currentAPI === 'webgpu') {
        this.renderWebGPU();
      } else if (this.currentAPI === 'webgl') {
        this.renderWebGL();
      }

      if (callback) callback();

      this.animationFrameId = requestAnimationFrame(render);
    };

    render();
  }

  /**
   * Stop render loop
   */
  stopRenderLoop(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  /**
   * Apply visual effect
   */
  applyEffect(effect: keyof CompositorConfig['effects'], enabled: boolean): void {
    console.log(`Effect ${effect} ${enabled ? 'enabled' : 'disabled'}`);
    // Effect application logic based on current API
  }

  /**
   * Get current stats
   */
  getStats(): GPUStats {
    // Update FPS
    this.stats.fps = 60; // Would calculate actual FPS in production

    // Update memory (WebGL only for now)
    if (this.context && this.currentAPI === 'webgl') {
      const gl = this.context as WebGL2RenderingContext;
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      if (debugInfo) {
        // Get memory info if available
      }
    }

    return { ...this.stats };
  }

  /**
   * Get current API being used
   */
  getCurrentAPI(): 'webgpu' | 'webgl' | 'none' {
    return this.currentAPI;
  }

  /**
   * Destroy compositor
   */
  destroy(): void {
    this.stopRenderLoop();

    if (this.device) {
      this.device.destroy();
      this.device = null;
    }

    this.context = null;
    this.canvas = null;
    this.currentAPI = 'none';
  }
}

export const realityCompositor = new RealityCompositorEngine();
