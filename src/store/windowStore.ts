import { create } from 'zustand';

export interface WindowState {
  id: string;
  title: string;
  icon: React.ReactNode;
  content: React.ReactNode;
  x: number;
  y: number;
  width: number;
  height: number;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
}

interface WindowStore {
  windows: WindowState[];
  activeWindowId: string | null;
  highestZIndex: number;
  addWindow: (window: Omit<WindowState, 'id' | 'zIndex' | 'isMinimized' | 'isMaximized'>) => void;
  closeWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  maximizeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  updateWindowPosition: (id: string, x: number, y: number) => void;
  updateWindowSize: (id: string, width: number, height: number) => void;
}

export const useWindowStore = create<WindowStore>((set) => ({
  windows: [],
  activeWindowId: null,
  highestZIndex: 1,

  addWindow: (window) =>
    set((state) => {
      const id = `window-${Date.now()}-${Math.random()}`;
      const newWindow: WindowState = {
        ...window,
        id,
        isMinimized: false,
        isMaximized: false,
        zIndex: state.highestZIndex + 1,
      };
      return {
        windows: [...state.windows, newWindow],
        activeWindowId: id,
        highestZIndex: state.highestZIndex + 1,
      };
    }),

  closeWindow: (id) =>
    set((state) => ({
      windows: state.windows.filter((w) => w.id !== id),
      activeWindowId:
        state.activeWindowId === id
          ? state.windows.length > 1
            ? state.windows[state.windows.length - 2].id
            : null
          : state.activeWindowId,
    })),

  minimizeWindow: (id) =>
    set((state) => {
      const window = state.windows.find((w) => w.id === id);
      if (!window) return state;
      
      const newIsMinimized = !window.isMinimized;
      
      return {
        windows: state.windows.map((w) =>
          w.id === id ? { ...w, isMinimized: newIsMinimized } : w
        ),
        activeWindowId: newIsMinimized 
          ? (state.windows.length > 1 
              ? state.windows.find((w) => w.id !== id && !w.isMinimized)?.id || null 
              : null)
          : id,
      };
    }),

  maximizeWindow: (id) =>
    set((state) => {
      const window = state.windows.find((w) => w.id === id);
      if (!window) return state;
      
      return {
        windows: state.windows.map((w) =>
          w.id === id ? { ...w, isMaximized: !w.isMaximized } : w
        ),
      };
    }),

  focusWindow: (id) =>
    set((state) => ({
      windows: state.windows.map((w) =>
        w.id === id ? { ...w, zIndex: state.highestZIndex + 1 } : w
      ),
      activeWindowId: id,
      highestZIndex: state.highestZIndex + 1,
    })),

  updateWindowPosition: (id, x, y) =>
    set((state) => ({
      windows: state.windows.map((w) => (w.id === id ? { ...w, x, y } : w)),
    })),

  updateWindowSize: (id, width, height) =>
    set((state) => ({
      windows: state.windows.map((w) =>
        w.id === id ? { ...w, width, height } : w
      ),
    })),
}));
