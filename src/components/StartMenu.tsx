import { ChevronRight, Folder, Globe, Mail, MessageSquare, Phone, Gamepad2, Package, Settings, Disc,
  Bot, Box, Brain, Clock, Sparkles, Calendar, HelpCircle, Eye, Users, Monitor, HardDrive, Network, Save, FileText, Printer, Search
} from 'lucide-react';
import { useWindowStore } from '../store/windowStore';
import GameLibrary from './GameLibrary';
import EmulatorScreen from './EmulatorScreen';
import ProgramCompatibility from './ProgramCompatibility';
import ControlPanel from './ControlPanel';
import ProgramInstaller from './ProgramInstaller';
import DialupConnector from './DialupConnector';
import InternetExplorer from './InternetExplorer';
import IRCClient from './IRCClient';
import OutlookExpress from './OutlookExpress';
import AIAssistant from './AIAssistant';
import HolographicWorkspace from './HolographicWorkspace';
import NeuralFileExplorer from './NeuralFileExplorer';
import TimeMachine from './TimeMachine';
import RealityCompositor from './RealityCompositor';
import EraTimeline from './EraTimeline';
import InternetTimeCapsule from './InternetTimeCapsule';
import HardwareMuseum from './HardwareMuseum';
import DigitalArchaeology from './DigitalArchaeology';
import QuantumGaming from './QuantumGaming';
import HelpCenter from './HelpCenter';
import AccessibilityPanel from './AccessibilityPanel';
import CommunityHub from './CommunityHub';
import FileBrowser from './FileBrowser';
import InternetDesktop from './InternetDesktop';
import { useState } from 'react';

interface StartMenuProps {
  onClose: () => void;
}

const StartMenu = ({ onClose }: StartMenuProps) => {
  const { addWindow } = useWindowStore();
  const [currentGameId, setCurrentGameId] = useState<string | null>(null);

  const openEmulator = (gameId: string) => {
    addWindow({
      title: 'ROM Emulator',
      icon: <Gamepad2 className="w-4 h-4" />,
      content: (
        <EmulatorScreen
          gameId={gameId}
          onExit={() => {
            setCurrentGameId(null);
          }}
        />
      ),
      x: 50,
      y: 50,
      width: 800,
      height: 600,
    });
    onClose();
  };

  const menuItems = [
    {
      icon: <Folder className="w-4 h-4" />,
      label: 'My Files',
      action: () => {
        addWindow({
          title: 'My Files',
          icon: <Folder className="w-4 h-4" />,
          content: <FileBrowser />,
          x: 100,
          y: 80,
          width: 900,
          height: 650,
        });
        onClose();
      },
    },
    {
      icon: <Globe className="w-4 h-4" />,
      label: 'Internet Explorer',
      action: () => {
        addWindow({
          title: 'Internet Explorer',
          icon: <Globe className="w-4 h-4" />,
          content: <InternetExplorer />,
          x: 50,
          y: 50,
          width: 900,
          height: 650,
        });
        onClose();
      },
    },
    {
      icon: <Globe className="w-4 h-4" />,
      label: 'Internet Connection',
      action: () => {
        addWindow({
          title: 'Internet Connection',
          icon: <Globe className="w-4 h-4" />,
          content: <InternetDesktop onClose={() => {}} />,
          x: 50,
          y: 50,
          width: 1200,
          height: 800,
        });
        onClose();
      },
    },
    {
      icon: <Mail className="w-4 h-4" />,
      label: 'Outlook Express',
      action: () => {
        addWindow({
          title: 'Outlook Express',
          icon: <Mail className="w-4 h-4" />,
          content: <OutlookExpress />,
          x: 80,
          y: 80,
          width: 950,
          height: 650,
        });
        onClose();
      },
    },
    {
      icon: <MessageSquare className="w-4 h-4" />,
      label: 'mIRC Chat',
      action: () => {
        addWindow({
          title: 'mIRC - Internet Relay Chat',
          icon: <MessageSquare className="w-4 h-4" />,
          content: <IRCClient />,
          x: 100,
          y: 100,
          width: 800,
          height: 600,
        });
        onClose();
      },
    },
    {
      icon: <Phone className="w-4 h-4" />,
      label: 'Dial-Up Networking',
      action: () => {
        addWindow({
          title: 'Dial-Up Networking',
          icon: <Phone className="w-4 h-4" />,
          content: <DialupConnector />,
          x: 180,
          y: 140,
          width: 550,
          height: 600,
        });
        onClose();
      },
    },
    {
      icon: <Gamepad2 className="w-4 h-4" />,
      label: 'ROM Library',
      action: () => {
        addWindow({
          title: 'Retro Games - ROM Library',
          icon: <Gamepad2 className="w-4 h-4" />,
          content: (
            <GameLibrary
              onPlayGame={(gameId) => {
                setCurrentGameId(gameId);
                openEmulator(gameId);
              }}
            />
          ),
          x: 100,
          y: 100,
          width: 700,
          height: 500,
        });
        onClose();
      },
    },
    {
      icon: <Package className="w-4 h-4" />,
      label: 'Program Compatibility',
      action: () => {
        addWindow({
          title: 'Program Compatibility Center',
          icon: <Package className="w-4 h-4" />,
          content: <ProgramCompatibility />,
          x: 120,
          y: 80,
          width: 700,
          height: 550,
        });
        onClose();
      },
    },
    {
      icon: <Disc className="w-4 h-4" />,
      label: 'Install Programs',
      action: () => {
        addWindow({
          title: 'Program Installer',
          icon: <Disc className="w-4 h-4" />,
          content: <ProgramInstaller />,
          x: 160,
          y: 120,
          width: 600,
          height: 550,
        });
        onClose();
      },
    },
    {
      icon: <Settings className="w-4 h-4" />,
      label: 'Control Panel',
      action: () => {
        addWindow({
          title: 'Control Panel',
          icon: <Settings className="w-4 h-4" />,
          content: <ControlPanel />,
          x: 140,
          y: 100,
          width: 650,
          height: 500,
        });
        onClose();
      },
    },
    {
      icon: <Bot className="w-4 h-4" />,
      label: 'AI Assistant',
      action: () => {
        addWindow({
          title: 'Sentient Desktop Agent',
          icon: <Bot className="w-4 h-4" />,
          content: <AIAssistant onExecuteCommand={() => {}} />,
          x: 100,
          y: 100,
          width: 700,
          height: 600,
        });
        onClose();
      },
    },
    {
      icon: <Box className="w-4 h-4" />,
      label: '3D Workspace',
      action: () => {
        addWindow({
          title: 'Holographic Workspaces',
          icon: <Box className="w-4 h-4" />,
          content: <HolographicWorkspace />,
          x: 50,
          y: 50,
          width: 1000,
          height: 700,
        });
        onClose();
      },
    },
    {
      icon: <Brain className="w-4 h-4" />,
      label: 'Neural Files',
      action: () => {
        addWindow({
          title: 'Neural File OS',
          icon: <Brain className="w-4 h-4" />,
          content: <NeuralFileExplorer />,
          x: 120,
          y: 80,
          width: 900,
          height: 650,
        });
        onClose();
      },
    },
    {
      icon: <Clock className="w-4 h-4" />,
      label: 'Time Machine',
      action: () => {
        addWindow({
          title: 'Time Machine',
          icon: <Clock className="w-4 h-4" />,
          content: <TimeMachine />,
          x: 60,
          y: 60,
          width: 1000,
          height: 700,
        });
        onClose();
      },
    },
    {
      icon: <Sparkles className="w-4 h-4" />,
      label: 'Visual Effects',
      action: () => {
        addWindow({
          title: 'Reality Compositor',
          icon: <Sparkles className="w-4 h-4" />,
          content: <RealityCompositor />,
          x: 100,
          y: 100,
          width: 950,
          height: 700,
        });
        onClose();
      },
    },
    {
      icon: <Calendar className="w-4 h-4" />,
      label: 'Retro Time Machine',
      action: () => {
        addWindow({
          title: 'Retro Time Machine',
          icon: <Calendar className="w-4 h-4" />,
          content: <EraTimeline />,
          x: 80,
          y: 80,
          width: 1100,
          height: 750,
        });
        onClose();
      },
    },
    {
      icon: <Globe className="w-4 h-4" />,
      label: 'Internet Time Capsule',
      action: () => {
        addWindow({
          title: 'Internet Time Capsule',
          icon: <Globe className="w-4 h-4" />,
          content: <InternetTimeCapsule />,
          x: 90,
          y: 90,
          width: 1000,
          height: 700,
        });
        onClose();
      },
    },
    {
      icon: <Monitor className="w-4 h-4" />,
      label: 'Hardware Museum',
      action: () => {
        addWindow({
          title: 'Virtual Hardware Museum',
          icon: <Monitor className="w-4 h-4" />,
          content: <HardwareMuseum />,
          x: 100,
          y: 100,
          width: 1000,
          height: 700,
        });
        onClose();
      },
    },
    {
      icon: <HardDrive className="w-4 h-4" />,
      label: 'Digital Archaeology',
      action: () => {
        addWindow({
          title: 'Digital Archaeology Suite',
          icon: <HardDrive className="w-4 h-4" />,
          content: <DigitalArchaeology />,
          x: 70,
          y: 70,
          width: 1000,
          height: 700,
        });
        onClose();
      },
    },
    {
      icon: <Gamepad2 className="w-4 h-4" />,
      label: 'Quantum Gaming',
      action: () => {
        addWindow({
          title: 'Quantum Gaming Paradox',
          icon: <Gamepad2 className="w-4 h-4" />,
          content: <QuantumGaming />,
          x: 110,
          y: 110,
          width: 1000,
          height: 700,
        });
        onClose();
      },
    },
    {
      icon: <Gamepad2 className="w-4 h-4" />,
      label: 'Classic Games',
      action: () => {
        addWindow({
          title: 'Classic Games',
          icon: <Gamepad2 className="w-4 h-4" />,
          content: <ClassicGamesContent />,
          x: 120,
          y: 120,
          width: 600,
          height: 400,
        });
        onClose();
      },
    },
    {
      icon: <Monitor className="w-4 h-4" />,
      label: 'My Computer',
      action: () => {
        addWindow({
          title: 'My Computer',
          icon: <Monitor className="w-4 h-4" />,
          content: <MyComputerContent />,
          x: 150,
          y: 150,
          width: 600,
          height: 400,
        });
        onClose();
      },
    },
    {
      icon: <FileText className="w-4 h-4" />,
      label: 'Documents',
      hasSubmenu: true,
    },
    {
      icon: <Search className="w-4 h-4" />,
      label: 'Find',
      hasSubmenu: true,
    },
    {
      icon: <HelpCircle className="w-4 h-4" />,
      label: 'Help Center',
      action: () => {
        addWindow({
          title: 'Help Center',
          icon: <HelpCircle className="w-4 h-4" />,
          content: <HelpCenter />,
          x: 120,
          y: 80,
          width: 1000,
          height: 700,
        });
        onClose();
      },
    },
    {
      icon: <Eye className="w-4 h-4" />,
      label: 'Accessibility',
      action: () => {
        addWindow({
          title: 'Accessibility Settings',
          icon: <Eye className="w-4 h-4" />,
          content: <AccessibilityPanel />,
          x: 150,
          y: 100,
          width: 800,
          height: 650,
        });
        onClose();
      },
    },
    {
      icon: <Users className="w-4 h-4" />,
      label: 'Community Hub',
      action: () => {
        addWindow({
          title: 'Community Hub',
          icon: <Users className="w-4 h-4" />,
          content: <CommunityHub />,
          x: 100,
          y: 90,
          width: 900,
          height: 700,
        });
        onClose();
      },
    },
    {
      icon: <Gamepad2 className="w-4 h-4" />,
      label: 'Run...',
    },
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40"
        onClick={onClose}
      />

      {/* Start Menu */}
      <div className="absolute bottom-12 left-1 z-50 w-64 bg-gray-200 border-2 border-t-white border-l-white border-r-gray-600 border-b-gray-600 shadow-2xl">
        {/* Banner */}
        <div className="bg-gradient-to-r from-blue-700 to-blue-500 text-white px-2 py-6 text-2xl font-bold tracking-wider rotate-0 flex items-end">
          <div className="writing-mode-vertical transform -rotate-180" style={{ writingMode: 'vertical-rl' }}>
            Windows 97
          </div>
        </div>

        {/* Menu Items */}
        <div className="py-2">
          {menuItems.map((item, index) => (
            <div key={index}>
              {index === menuItems.length - 2 && (
                <div className="h-px bg-gray-400 my-2 mx-4" />
              )}
              <button
                onClick={item.action}
                className="w-full flex items-center justify-between px-8 py-2 hover:bg-blue-500 hover:text-white text-left text-sm transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{item.icon}</span>
                  <span>{item.label}</span>
                </div>
                {item.hasSubmenu && (
                  <ChevronRight size={16} className="text-gray-600 group-hover:text-white" />
                )}
              </button>
            </div>
          ))}

          <div className="h-px bg-gray-400 my-2 mx-4" />

          <button
            onClick={onClose}
            className="w-full flex items-center gap-3 px-8 py-2 hover:bg-blue-500 hover:text-white text-left text-sm transition-colors"
          >
            <span className="text-xl">🔌</span>
            <span>Shut Down...</span>
          </button>
        </div>
      </div>
    </>
  );
};

// Sample content components
const ClassicGamesContent = () => (
  <div className="space-y-4">
    <h2 className="text-xl font-bold text-gray-800">Classic Games Collection</h2>
    <div className="grid grid-cols-2 gap-4">
      {['Minesweeper', 'Solitaire', 'Space Cadet Pinball', 'FreeCell'].map((game) => (
        <button
          key={game}
          className="p-4 bg-gray-100 border-2 border-gray-400 hover:bg-gray-200 transition-colors text-center font-medium"
        >
          <Gamepad2 className="w-4 h-4 inline mr-2" />{game}
        </button>
      ))}
    </div>
    <div className="mt-6 p-4 bg-blue-50 border border-blue-300">
      <h3 className="font-bold text-blue-900 mb-2">Windows 97 Classics</h3>
      <p className="text-sm text-gray-700">
        Play the original Windows 97 games that came bundled with the operating system.
      </p>
    </div>
  </div>
);

const MyComputerContent = () => (
  <div className="space-y-4">
    <div className="grid grid-cols-3 gap-4">
      {[
        { icon: <Save className="w-4 h-4" />, label: '3.5 Floppy (A:)' },
        { icon: <Disc className="w-4 h-4" />, label: 'CD-ROM (D:)' },
        { icon: <Monitor className="w-4 h-4" />, label: 'Local Disk (C:)' },
        { icon: <Globe className="w-4 h-4" />, label: 'Network Drive' },
        { icon: <Printer className="w-4 h-4" />, label: 'Printers' },
        { icon: <Settings className="w-4 h-4" />, label: 'Control Panel' },
      ].map((item) => (
        <button
          key={item.label}
          className="flex flex-col items-center gap-2 p-4 bg-white border border-gray-300 hover:bg-blue-50 transition-colors"
        >
          <span className="text-3xl">{item.icon}</span>
          <span className="text-xs text-center">{item.label}</span>
        </button>
      ))}
    </div>
  </div>
);

export default StartMenu;
