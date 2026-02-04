// Type declarations for jsnes
declare module 'jsnes' {
  export interface NESOptions {
    onFrame?: (frameBuffer: number[]) => void;
    onAudioSample?: (sample: number) => void;
    onStatusUpdate?: (status: string) => void;
    preferredFrameRate?: number;
  }

  export class NES {
    constructor(options: NESOptions);
    loadROM(romData: string): void;
    frame(): void;
    buttonDown(player: number, button: number): void;
    buttonUp(player: number, button: number): void;
    reset(): void;
    toJSON(): any;
    fromJSON(state: any): void;
  }

  const jsnes: {
    NES: typeof NES;
  };

  export default jsnes;
}
