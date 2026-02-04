import { create } from 'zustand';

export interface OSEra {
  id: string;
  name: string;
  year: number;
  description: string;
  theme: {
    primary: string;
    secondary: string;
    background: string;
    windowStyle: string;
    fontFamily: string;
  };
  features: string[];
  limitations: string[];
  behavior: {
    hasGUI: boolean;
    maxWindows: number;
    hasStartMenu: boolean;
    hasTaskbar: boolean;
    hasDesktopIcons: boolean;
    allowMultitasking: boolean;
  };
}

export const OS_ERAS: OSEra[] = [
  {
    id: 'dos',
    name: 'MS-DOS 6.22',
    year: 1994,
    description: 'Command-line operating system with text-based interface',
    theme: {
      primary: '#000000',
      secondary: '#FFFFFF',
      background: '#000000',
      windowStyle: 'none',
      fontFamily: 'Courier New, monospace',
    },
    features: ['Command Line', 'Basic Games', 'DOS Programs'],
    limitations: ['No GUI', 'Limited Memory', '640KB RAM'],
    behavior: {
      hasGUI: false,
      maxWindows: 0,
      hasStartMenu: false,
      hasTaskbar: false,
      hasDesktopIcons: false,
      allowMultitasking: false,
    },
  },
  {
    id: 'win31',
    name: 'Windows 3.1',
    year: 1992,
    description: 'First popular Windows GUI with program groups',
    theme: {
      primary: '#000080',
      secondary: '#C0C0C0',
      background: 'linear-gradient(135deg, #008080 0%, #20b2aa 100%)',
      windowStyle: '3d-raised',
      fontFamily: 'MS Sans Serif, Arial',
    },
    features: ['Program Manager', 'File Manager', 'Solitaire'],
    limitations: ['16-bit', 'No Multitasking', 'Limited Internet'],
    behavior: {
      hasGUI: true,
      maxWindows: 3,
      hasStartMenu: false,
      hasTaskbar: false,
      hasDesktopIcons: false,
      allowMultitasking: false,
    },
  },
  {
    id: 'win95',
    name: 'Windows 95',
    year: 1995,
    description: 'Revolutionary Start Menu and taskbar interface',
    theme: {
      primary: '#000080',
      secondary: '#C0C0C0',
      background: 'linear-gradient(135deg, #008080 0%, #20b2aa 100%)',
      windowStyle: 'raised-3d',
      fontFamily: 'MS Sans Serif, Arial',
    },
    features: ['Start Menu', 'Taskbar', 'Plug and Play', 'Internet Explorer'],
    limitations: ['32-bit', 'No USB', 'Limited RAM Support'],
    behavior: {
      hasGUI: true,
      maxWindows: 10,
      hasStartMenu: true,
      hasTaskbar: true,
      hasDesktopIcons: true,
      allowMultitasking: true,
    },
  },
  {
    id: 'win98',
    name: 'Windows 98',
    year: 1998,
    description: 'Enhanced stability with USB and FAT32 support',
    theme: {
      primary: '#000080',
      secondary: '#C0C0C0',
      background: 'linear-gradient(135deg, #008080 0%, #20b2aa 100%)',
      windowStyle: 'raised-3d',
      fontFamily: 'MS Sans Serif, Arial',
    },
    features: ['USB Support', 'FAT32', 'IE4 Integration', 'Windows Update'],
    limitations: ['Unstable', 'Driver Issues', 'Memory Leaks'],
    behavior: {
      hasGUI: true,
      maxWindows: 15,
      hasStartMenu: true,
      hasTaskbar: true,
      hasDesktopIcons: true,
      allowMultitasking: true,
    },
  },
  {
    id: 'winxp',
    name: 'Windows XP',
    year: 2001,
    description: 'Luna interface with enhanced stability',
    theme: {
      primary: '#0054E3',
      secondary: '#ECE9D8',
      background: 'linear-gradient(135deg, #3A6EA5 0%, #5A9FD4 50%, #87CEFA 100%)',
      windowStyle: 'luna',
      fontFamily: 'Tahoma, Arial',
    },
    features: ['Luna Theme', 'System Restore', 'Remote Desktop', 'CD Burning'],
    limitations: ['Security Issues', 'No x64 Initially', 'DRM Restrictions'],
    behavior: {
      hasGUI: true,
      maxWindows: 20,
      hasStartMenu: true,
      hasTaskbar: true,
      hasDesktopIcons: true,
      allowMultitasking: true,
    },
  },
  {
    id: 'vista',
    name: 'Windows Vista',
    year: 2007,
    description: 'Aero glass effects with enhanced security',
    theme: {
      primary: '#1C3664',
      secondary: '#D9E8F7',
      background: 'linear-gradient(135deg, #1C3664 0%, #3A6EA5 50%, #5A9FD4 100%)',
      windowStyle: 'aero',
      fontFamily: 'Segoe UI, Arial',
    },
    features: ['Aero Glass', 'UAC Security', 'Windows Sidebar', 'DirectX 10'],
    limitations: ['High Requirements', 'Slow Performance', 'Driver Problems'],
    behavior: {
      hasGUI: true,
      maxWindows: 25,
      hasStartMenu: true,
      hasTaskbar: true,
      hasDesktopIcons: true,
      allowMultitasking: true,
    },
  },
  {
    id: 'win7',
    name: 'Windows 7',
    year: 2009,
    description: 'Refined Vista with better performance',
    theme: {
      primary: '#1C3664',
      secondary: '#D9E8F7',
      background: 'linear-gradient(135deg, #1C3664 0%, #3A6EA5 50%, #5A9FD4 100%)',
      windowStyle: 'aero-refined',
      fontFamily: 'Segoe UI, Arial',
    },
    features: ['Taskbar Improvements', 'Libraries', 'HomeGroup', 'Jump Lists'],
    limitations: ['Support Ended', 'No Modern Apps', 'Legacy DirectX'],
    behavior: {
      hasGUI: true,
      maxWindows: 30,
      hasStartMenu: true,
      hasTaskbar: true,
      hasDesktopIcons: true,
      allowMultitasking: true,
    },
  },
  {
    id: 'win10',
    name: 'Windows 10',
    year: 2015,
    description: 'Modern flat design with Cortana assistant',
    theme: {
      primary: '#0078D4',
      secondary: '#F3F3F3',
      background: 'linear-gradient(135deg, #0078D4 0%, #50B3E6 100%)',
      windowStyle: 'modern-flat',
      fontFamily: 'Segoe UI, Arial',
    },
    features: ['Start Menu Returns', 'Cortana', 'Virtual Desktops', 'Edge Browser'],
    limitations: ['Forced Updates', 'Privacy Concerns', 'Telemetry'],
    behavior: {
      hasGUI: true,
      maxWindows: 50,
      hasStartMenu: true,
      hasTaskbar: true,
      hasDesktopIcons: true,
      allowMultitasking: true,
    },
  },
  {
    id: 'win11',
    name: 'Windows 11',
    year: 2021,
    description: 'Centered taskbar with rounded corners',
    theme: {
      primary: '#0067C0',
      secondary: '#F5F5F5',
      background: 'linear-gradient(135deg, #0067C0 0%, #00B4D8 100%)',
      windowStyle: 'modern-rounded',
      fontFamily: 'Segoe UI Variable, Arial',
    },
    features: ['Centered Taskbar', 'Snap Layouts', 'Widgets', 'Android Apps'],
    limitations: ['TPM Requirement', 'Hardware Restrictions', 'No Taskbar Customization'],
    behavior: {
      hasGUI: true,
      maxWindows: 100,
      hasStartMenu: true,
      hasTaskbar: true,
      hasDesktopIcons: true,
      allowMultitasking: true,
    },
  },
];

interface EraState {
  currentEra: OSEra;
  timelineOpen: boolean;
  setCurrentEra: (era: OSEra) => void;
  setTimelineOpen: (open: boolean) => void;
  getEraByYear: (year: number) => OSEra;
}

export const useEraStore = create<EraState>((set, get) => ({
  currentEra: OS_ERAS.find((era) => era.id === 'win98') || OS_ERAS[3],
  timelineOpen: false,
  
  setCurrentEra: (era) => set({ currentEra: era }),
  
  setTimelineOpen: (open) => set({ timelineOpen: open }),
  
  getEraByYear: (year) => {
    const state = get();
    const era = OS_ERAS.find((e) => e.year === year);
    return era || state.currentEra;
  },
}));
