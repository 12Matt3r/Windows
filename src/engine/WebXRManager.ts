/**
 * WebXR Manager for Holographic Workspace
 * Provides VR/AR support with graceful fallback to WebGL
 */

import * as THREE from 'three';

export interface XRSessionConfig {
  mode: 'immersive-vr' | 'immersive-ar' | 'inline';
  features: string[];
}

class WebXRManager {
  private xrSession: XRSession | null = null;
  private isXRSupported = false;
  private currentMode: 'vr' | 'ar' | 'webgl' = 'webgl';

  constructor() {
    this.checkXRSupport();
  }

  /**
   * Check if WebXR is supported
   */
  private async checkXRSupport(): Promise<void> {
    if ('xr' in navigator) {
      try {
        const isVRSupported = await (navigator as any).xr.isSessionSupported(
          'immersive-vr'
        );
        const isARSupported = await (navigator as any).xr.isSessionSupported(
          'immersive-ar'
        );

        this.isXRSupported = isVRSupported || isARSupported;
      } catch (error) {
        console.log('WebXR not supported:', error);
        this.isXRSupported = false;
      }
    }
  }

  /**
   * Request XR session
   */
  async requestSession(
    mode: 'immersive-vr' | 'immersive-ar',
    renderer: THREE.WebGLRenderer
  ): Promise<boolean> {
    if (!this.isXRSupported || !('xr' in navigator)) {
      console.warn('WebXR not supported, falling back to WebGL');
      return false;
    }

    try {
      const sessionInit: XRSessionInit = {
        optionalFeatures: [
          'local-floor',
          'bounded-floor',
          'hand-tracking',
          'layers',
        ],
      };

      this.xrSession = await (navigator as any).xr.requestSession(
        mode,
        sessionInit
      );

      // Set up XR with Three.js renderer
      await renderer.xr.setSession(this.xrSession);

      this.currentMode = mode === 'immersive-vr' ? 'vr' : 'ar';

      // Handle session end
      this.xrSession.addEventListener('end', () => {
        this.xrSession = null;
        this.currentMode = 'webgl';
      });

      return true;
    } catch (error) {
      console.error('Failed to start XR session:', error);
      return false;
    }
  }

  /**
   * End XR session
   */
  async endSession(): Promise<void> {
    if (this.xrSession) {
      await this.xrSession.end();
      this.xrSession = null;
      this.currentMode = 'webgl';
    }
  }

  /**
   * Get XR controllers
   */
  getControllers(renderer: THREE.WebGLRenderer): THREE.Group[] {
    const controllers: THREE.Group[] = [];

    if (this.xrSession && renderer.xr.isPresenting) {
      // Controller 0 (right hand typically)
      const controller1 = renderer.xr.getController(0);
      controllers.push(controller1);

      // Controller 1 (left hand typically)
      const controller2 = renderer.xr.getController(1);
      controllers.push(controller2);
    }

    return controllers;
  }

  /**
   * Get controller grips for hand models
   */
  getControllerGrips(renderer: THREE.WebGLRenderer): THREE.Group[] {
    const grips: THREE.Group[] = [];

    if (this.xrSession && renderer.xr.isPresenting) {
      const grip1 = renderer.xr.getControllerGrip(0);
      grips.push(grip1);

      const grip2 = renderer.xr.getControllerGrip(1);
      grips.push(grip2);
    }

    return grips;
  }

  /**
   * Get current mode
   */
  getMode(): 'vr' | 'ar' | 'webgl' {
    return this.currentMode;
  }

  /**
   * Check if XR is active
   */
  isXRActive(): boolean {
    return this.xrSession !== null;
  }

  /**
   * Get XR support status
   */
  isSupported(): boolean {
    return this.isXRSupported;
  }

  /**
   * Create XR button for UI
   */
  createXRButton(
    mode: 'vr' | 'ar',
    onSessionStart: () => void,
    onSessionEnd: () => void
  ): HTMLButtonElement {
    const button = document.createElement('button');
    button.style.position = 'absolute';
    button.style.bottom = '20px';
    button.style.padding = '12px 24px';
    button.style.border = '1px solid white';
    button.style.borderRadius = '4px';
    button.style.background = 'rgba(0,0,0,0.5)';
    button.style.color = 'white';
    button.style.font = '13px sans-serif';
    button.style.cursor = 'pointer';

    const updateButton = () => {
      if (this.isXRActive()) {
        button.textContent = `Exit ${mode.toUpperCase()}`;
      } else {
        button.textContent = this.isXRSupported
          ? `Enter ${mode.toUpperCase()}`
          : `${mode.toUpperCase()} Not Supported`;
        button.disabled = !this.isXRSupported;
      }
    };

    button.onclick = async () => {
      if (this.isXRActive()) {
        await this.endSession();
        onSessionEnd();
      } else {
        const success = await this.requestSession(
          mode === 'vr' ? 'immersive-vr' : 'immersive-ar',
          {} as THREE.WebGLRenderer // Will be passed properly when used
        );
        if (success) {
          onSessionStart();
        }
      }
      updateButton();
    };

    updateButton();

    return button;
  }
}

export const webXRManager = new WebXRManager();
