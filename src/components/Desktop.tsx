import { useState, useEffect, useRef } from 'react';
import type React from 'react';
import Taskbar from './Taskbar';
import Window from './Window';
import { useWindowStore } from '../store/windowStore';
import { useThemeStore } from '../store/themeStore';
import { useEraStore } from '../store/eraStore';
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
import GamesFolder from './GamesFolder';
import { FloodedGameContent } from './FloodedGame3D';
import WakeUpDrive from './WakeUpDrive';
import SirenHeadField2 from './SirenHeadField2';
import ChromaShift from './ChromaShift';
import DiscordFrightNight from './DiscordFrightNight';
import VJMixerPro from './VJMixerPro';
import SaucelabVJ from './SaucelabVJ';
import UrbanShooter from './UrbanShooter';
import FortZoneBattleRoyale from './FortZoneBattleRoyale';
import ChromaShiftMain from './ChromaShiftMain';
import TheChromaQuest from './TheChromaQuest';
import BBWithFriends from './BBWithFriends';
import ToyStoryGame from './ToyStoryGame';
import PokemonKart64 from './PokemonKart64';
import PollinationsAI from './PollinationsAI';
import AnimatedWallpapers from './AnimatedWallpapers';
import AchievementSystem from './AchievementSystem';
import Desktop3DSwitcher, { Desktop3DToggle, Desktop3DSettings } from './Desktop3DManager';
import DynamicPluginImporter from './DynamicPluginImporter';
import ParticleSystem from './ParticleSystem';
import GameCollectionsManager from './games/GameCollectionsManager';
import GameStatistics from './games/GameStatistics';
import LevelEditor from './games/LevelEditor';
import AIFileOrganizer from './productivity/AIFileOrganizer';
import AdvancedSearch from './productivity/AdvancedSearch';
import NoteTakingApp from './productivity/NoteTakingApp';
import EnhancedCalculator from './productivity/EnhancedCalculator';
import PWAComponent from './PWAComponent';
import MultiplayerComponent from './MultiplayerComponent';
import PluginStore from './PluginStore';
import Marketplace from './Marketplace';

// Multimedia Components - Stage 5
import MediaPlayer from './MediaPlayer';
import MusicLibrary from './MusicLibrary';
import VideoPlayer from './VideoPlayer';
import PhotoGallery from './PhotoGallery';
import InternetRadio from './InternetRadio';
import SoundRecorder from './SoundRecorder';
import MediaConverter from './MediaConverter';
import VirtualCDPlayer from './VirtualCDPlayer';
import useMultimedia from '../hooks/useMultimedia';

// System Administration Components - Stage 6
import SystemMonitor from './SystemMonitor';
import TaskManager from './TaskManager';
import NetworkManager from './NetworkManager';
import DeviceManager from './DeviceManager';
import RegistryEditor from './RegistryEditor';
import ServicesManager from './ServicesManager';
import FirewallConfiguration from './FirewallConfiguration';
import BackupRestore from './BackupRestore';
import useSystemAdministration from '../hooks/useSystemAdministration';

// Development Tools & Programming Environment - Stage 7
import CodeEditor from './CodeEditor';
import DebuggerPanel from './DebuggerPanel';
import VersionControl from './VersionControl';
import DatabaseAdmin from './DatabaseAdmin';
import BuildTools from './BuildTools';
import APIExplorer from './APIExplorer';
import ConfigurationManager from './ConfigurationManager';
import ProjectManager from './ProjectManager';
import useDevelopment from '../hooks/useDevelopment';

import { fileStorage } from '../engines/FileStorageEngine';
import { 
  Folder, Monitor, FileText, Trash2, Globe, Phone, Mail, MessageSquare,
  Gamepad2, Package, Disc, Settings, Bot, Box, Brain, Clock, Sparkles,
  Calendar, HelpCircle, Eye, Users, HardDrive, Printer, Network, Save,
  Camera, Droplets, Car, AlertTriangle, Zap, Mic, Target, Swords, 
  Shuffle, Volume2, Crown, Gamepad2 as Gamepad, BarChart3, Edit3,
  Search, StickyNote, Calculator, Download, Wifi, Store, Shield, Trophy,
  ExternalLink
} from 'lucide-react';

const Desktop = () => {
  const { windows, addWindow } = useWindowStore();
  const { currentTheme } = useThemeStore();
  const { currentEra } = useEraStore();
  const [currentGameId, setCurrentGameId] = useState<string | null>(null);
  const [eraNotification, setEraNotification] = useState<string | null>(null);

  // Use era-based wallpaper if available, otherwise theme-based
  const wallpapers = {
    windows97: 'linear-gradient(135deg, #008080 0%, #20b2aa 100%)',
    windowsXP: 'linear-gradient(135deg, #2d5016 0%, #4a7c59 50%, #90a955 100%)',
  };

  // Era wallpaper takes precedence
  const [wallpaper, setWallpaper] = useState(currentEra.theme.background || wallpapers[currentTheme]);

  // Update wallpaper when era changes
  useEffect(() => {
    setWallpaper(currentEra.theme.background || wallpapers[currentTheme]);
    
    // Show era change notification
    setEraNotification(`Time traveled to ${currentEra.name} (${currentEra.year})`);
    const timer = setTimeout(() => setEraNotification(null), 3000);
    return () => clearTimeout(timer);
  }, [currentEra]);

  // Also update when theme changes (fallback)
  useEffect(() => {
    if (!currentEra.theme.background) {
      setWallpaper(wallpapers[currentTheme]);
    }
  }, [currentTheme]);

  // Initialize default folders on first load
  useEffect(() => {
    fileStorage.initializeDefaultFolders();
  }, []);

  const openMyFiles = () => {
    addWindow({
      title: 'My Files',
      icon: <Folder className="w-4 h-4" />,
      content: <FileBrowser />,
      x: 100,
      y: 80,
      width: 900,
      height: 650,
    });
  };

  const openMyComputer = () => {
    addWindow({
      title: 'My Computer',
      icon: <Monitor className="w-4 h-4" />,
      content: <MyComputerContent />,
      x: 150,
      y: 100,
      width: 600,
      height: 400,
    });
  };

  const openRetroGames = () => {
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
  };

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
  };

  const openProgramCompatibility = () => {
    addWindow({
      title: 'Program Compatibility Center',
      icon: <Package className="w-4 h-4" />,
      content: <ProgramCompatibility />,
      x: 120,
      y: 80,
      width: 700,
      height: 550,
    });
  };

  const openControlPanel = () => {
    addWindow({
      title: 'Control Panel',
      icon: <Settings className="w-4 h-4" />,
      content: <ControlPanel />,
      x: 140,
      y: 100,
      width: 650,
      height: 500,
    });
  };

  const openProgramInstaller = () => {
    addWindow({
      title: 'Program Installer',
      icon: <Disc className="w-4 h-4" />,
      content: <ProgramInstaller />,
      x: 160,
      y: 120,
      width: 600,
      height: 550,
    });
  };

  const openDialupConnector = () => {
    addWindow({
      title: 'Dial-Up Networking',
      icon: <Phone className="w-4 h-4" />,
      content: <DialupConnector />,
      x: 180,
      y: 140,
      width: 550,
      height: 600,
    });
  };

  const openInternetExplorer = () => {
    addWindow({
      title: 'Internet Explorer',
      icon: <Globe className="w-4 h-4" />,
      content: <InternetExplorer />,
      x: 50,
      y: 50,
      width: 900,
      height: 650,
    });
  };

  const openInternetConnection = () => {
    addWindow({
      title: 'Internet Connection',
      icon: <Globe className="w-4 h-4" />,
      content: <InternetDesktop onClose={() => {}} />,
      x: 50,
      y: 50,
      width: 1200,
      height: 800,
    });
  };

  const openGamesFolder = () => {
    addWindow({
      title: 'My Games',
      icon: <Gamepad2 className="w-4 h-4" />,
      content: <GamesFolder />,
      x: 80,
      y: 80,
      width: 800,
      height: 600,
    });
  };

  const openFloodedGame = () => {
    addWindow({
      title: '🩸 FlooDead - Horror Survival Game',
      icon: <Droplets className="w-4 h-4" />,
      content: <FloodedGameContent />,
      x: 20,
      y: 20,
      width: 1200,
      height: 900,
    });
  };

  const openWakeUpDrive = () => {
    addWindow({
      title: '🚗 Wake Up and Drive - 3D Driving Simulator',
      icon: <Car className="w-4 h-4" />,
      content: <WakeUpDrive />,
      x: 50,
      y: 50,
      width: 1200,
      height: 900,
    });
  };

  const openSirenHeadField2 = () => {
    addWindow({
      title: '🚨 Siren Head Field 2 - Horror Survival',
      icon: <AlertTriangle className="w-4 h-4" />,
      content: <SirenHeadField2 />,
      x: 100,
      y: 100,
      width: 1000,
      height: 700,
    });
  };

  const openChromaShift = () => {
    addWindow({
      title: '⚡ ChromaShift - Reality Hacking Game',
      icon: <Zap className="w-4 h-4" />,
      content: <ChromaShift />,
      x: 30,
      y: 30,
      width: 1200,
      height: 900,
    });
  };

  const openDiscordFrightNight = () => {
    addWindow({
      title: '👻 Discord Fright Night - Horror Chat Experience',
      icon: <MessageSquare className="w-4 h-4" />,
      content: <DiscordFrightNight />,
      x: 60,
      y: 60,
      width: 1200,
      height: 900,
    });
  };

  const openVJMixerPro = () => {
    addWindow({
      title: '🎬 VJ Mixer Pro - Live Performance Tool',
      icon: <Camera className="w-4 h-4" />,
      content: <VJMixerPro />,
      x: 100,
      y: 100,
      width: 1200,
      height: 900,
    });
  };

  const openSaucelabVJ = () => {
    addWindow({
      title: '🎛️ Saucelab VJ - Professional Mixing Platform',
      icon: <Mic className="w-4 h-4" />,
      content: <SaucelabVJ />,
      x: 120,
      y: 120,
      width: 1200,
      height: 900,
    });
  };

  const openUrbanShooter = () => {
    addWindow({
      title: '🏙️ Urban Life Simulator - 3D Survival Game',
      icon: <Target className="w-4 h-4" />,
      content: <UrbanShooter />,
      x: 140,
      y: 140,
      width: 1200,
      height: 900,
    });
  };

  const openFortZoneBattleRoyale = () => {
    addWindow({
      title: '🏢 Office Battle Royale - FPS Combat',
      icon: <Swords className="w-4 h-4" />,
      content: <FortZoneBattleRoyale />,
      x: 160,
      y: 160,
      width: 1200,
      height: 900,
    });
  };

  const openChromaShiftMain = () => {
    addWindow({
      title: '🤖 ChromaShift Generative - AI Dream Engine',
      icon: <Brain className="w-4 h-4" />,
      content: <ChromaShiftMain />,
      x: 180,
      y: 180,
      width: 1200,
      height: 900,
    });
  };

  const openTheChromaQuest = () => {
    addWindow({
      title: '🌀 The ChromaQuest - Hyper-Surreal Dreamscape',
      icon: <Sparkles className="w-4 h-4" />,
      content: <TheChromaQuest />,
      x: 200,
      y: 200,
      width: 1200,
      height: 900,
    });
  };

  const openBBWithFriends = () => {
    addWindow({
      title: '🌊 Bikini Bottom with Friends - Multiplayer Adventure',
      icon: <Users className="w-4 h-4" />,
      content: <BBWithFriends />,
      x: 220,
      y: 220,
      width: 1200,
      height: 900,
    });
  };

  const openToyStoryGame = () => {
    addWindow({
      title: '🧸 Toy Story Game - Classic Disney Adventure (1995)',
      icon: <Crown className="w-4 h-4" />,
      content: <ToyStoryGame />,
      x: 240,
      y: 240,
      width: 1200,
      height: 900,
    });
  };

  const openPokemonKart64 = () => {
    addWindow({
      title: '🏁 Pokemon Kart 64 - ROM Hack Racing Game',
      icon: <Gamepad className="w-4 h-4" />,
      content: <PokemonKart64 />,
      x: 260,
      y: 260,
      width: 1200,
      height: 900,
    });
  };

  const openWebcam = () => {
    console.log('openWebcam function called - Webcam feature activated');
    addWindow({
      title: 'Webcam Studio',
      icon: <Camera className="w-4 h-4" />,
      content: (
        <div className="w-full h-full flex flex-col bg-gray-800">
          <div className="p-4 border-b border-gray-600 bg-gray-700">
            <div className="flex items-center gap-3">
              <Camera className="w-6 h-6 text-gray-300" />
              <div className="text-white font-semibold">Webcam Studio</div>
            </div>
          </div>
          <div className="flex-1 w-full">
            <iframe
              src="https://g5kgb2qtzw2s.space.minimax.io"
              className="w-full h-full border-none"
              title="Webcam Application"
              allow="camera; microphone; fullscreen"
            />
          </div>
        </div>
      ),
      x: 100,
      y: 100,
      width: 800,
      height: 600,
    });
  };

  const openIRCClient = () => {
    addWindow({
      title: 'mIRC - Internet Relay Chat',
      icon: <MessageSquare className="w-4 h-4" />,
      content: <IRCClient />,
      x: 100,
      y: 100,
      width: 800,
      height: 600,
    });
  };

  const openOutlookExpress = () => {
    addWindow({
      title: 'Outlook Express',
      icon: <Mail className="w-4 h-4" />,
      content: <OutlookExpress />,
      x: 80,
      y: 80,
      width: 950,
      height: 650,
    });
  };

  const openAIAssistant = () => {
    addWindow({
      title: 'Sentient Desktop Agent',
      icon: <Bot className="w-4 h-4" />,
      content: <AIAssistant onExecuteCommand={(cmd) => {
        if (cmd === 'open:games') openRetroGames();
        if (cmd === 'open:internet') openInternetExplorer();
        if (cmd === 'open:outlook') openOutlookExpress();
        if (cmd === 'open:irc') openIRCClient();
        if (cmd === 'open:control') openControlPanel();
      }} />,
      x: 100,
      y: 100,
      width: 700,
      height: 600,
    });
  };

  const openHolographicWorkspace = () => {
    addWindow({
      title: 'Holographic Workspaces',
      icon: <Box className="w-4 h-4" />,
      content: <HolographicWorkspace onWindowClick={(id) => console.log('Window clicked:', id)} />,
      x: 50,
      y: 50,
      width: 1000,
      height: 700,
    });
  };

  const openNeuralFileExplorer = () => {
    addWindow({
      title: 'Neural File OS',
      icon: <Brain className="w-4 h-4" />,
      content: <NeuralFileExplorer />,
      x: 120,
      y: 80,
      width: 900,
      height: 650,
    });
  };

  const openTimeMachine = () => {
    addWindow({
      title: 'Time Machine',
      icon: <Clock className="w-4 h-4" />,
      content: <TimeMachine onRestore={(id) => console.log('Restore snapshot:', id)} />,
      x: 60,
      y: 60,
      width: 1000,
      height: 700,
    });
  };

  const openRealityCompositor = () => {
    addWindow({
      title: 'Reality Compositor',
      icon: <Sparkles className="w-4 h-4" />,
      content: <RealityCompositor />,
      x: 100,
      y: 100,
      width: 950,
      height: 700,
    });
  };

  // Phase 6: Retro Time Machine & Digital Archaeology
  const openEraTimeline = () => {
    addWindow({
      title: 'Retro Time Machine',
      icon: <Calendar className="w-4 h-4" />,
      content: <EraTimeline />,
      x: 80,
      y: 80,
      width: 1100,
      height: 750,
    });
  };

  const openInternetTimeCapsule = () => {
    addWindow({
      title: 'Internet Time Capsule',
      icon: <Globe className="w-4 h-4" />,
      content: <InternetTimeCapsule />,
      x: 90,
      y: 90,
      width: 1000,
      height: 700,
    });
  };

  const openHardwareMuseum = () => {
    addWindow({
      title: 'Virtual Hardware Museum',
      icon: <Monitor className="w-4 h-4" />,
      content: <HardwareMuseum />,
      x: 100,
      y: 100,
      width: 1000,
      height: 700,
    });
  };

  const openDigitalArchaeology = () => {
    addWindow({
      title: 'Digital Archaeology Suite',
      icon: <HardDrive className="w-4 h-4" />,
      content: <DigitalArchaeology />,
      x: 70,
      y: 70,
      width: 1000,
      height: 700,
    });
  };

  const openQuantumGaming = () => {
    addWindow({
      title: 'Quantum Gaming Paradox',
      icon: <Gamepad2 className="w-4 h-4" />,
      content: <QuantumGaming />,
      x: 110,
      y: 110,
      width: 1000,
      height: 700,
    });
  };

  // Phase 7: Final Polish & Community Features
  const openHelpCenter = () => {
    addWindow({
      title: 'Help Center',
      icon: <HelpCircle className="w-4 h-4" />,
      content: <HelpCenter />,
      x: 120,
      y: 80,
      width: 1000,
      height: 700,
    });
  };

  const openAccessibilityPanel = () => {
    addWindow({
      title: 'Accessibility Settings',
      icon: <Eye className="w-4 h-4" />,
      content: <AccessibilityPanel />,
      x: 150,
      y: 100,
      width: 800,
      height: 650,
    });
  };

  const openCommunityHub = () => {
    addWindow({
      title: 'Community Hub',
      icon: <Users className="w-4 h-4" />,
      content: <CommunityHub />,
      x: 100,
      y: 90,
      width: 900,
      height: 700,
    });
  };

  const openPollinationsAI = () => {
    addWindow({
      title: 'Pollinations AI Studio',
      icon: <Sparkles className="w-4 h-4" />,
      content: <PollinationsAI onClose={() => {}} />,
      x: 80,
      y: 80,
      width: 1000,
      height: 700,
    });
  };

  const openAnimatedWallpapers = () => {
    addWindow({
      title: '🖼️ Animated Wallpapers',
      icon: <Monitor className="w-4 h-4" />,
      content: <AnimatedWallpapers />,
      x: 120,
      y: 120,
      width: 900,
      height: 700,
    });
  };

  const openAchievementSystem = () => {
    addWindow({
      title: '🏆 Achievement System',
      icon: <Trophy className="w-4 h-4" />,
      content: <AchievementSystem />,
      x: 100,
      y: 100,
      width: 1000,
      height: 700,
    });
  };

  const openDesktop3DSettings = () => {
    addWindow({
      title: '🎮 3D Desktop Settings',
      icon: <Monitor className="w-4 h-4" />,
      content: <Desktop3DSettings />,
      x: 150,
      y: 120,
      width: 600,
      height: 500,
    });
  };

  const openGameCollectionsManager = () => {
    addWindow({
      title: '📁 Game Collections Manager',
      icon: <Folder className="w-4 h-4" />,
      content: <GameCollectionsManager />,
      x: 100,
      y: 100,
      width: 1000,
      height: 700,
    });
  };

  const openGameStatistics = () => {
    addWindow({
      title: '📊 Game Statistics',
      icon: <BarChart3 className="w-4 h-4" />,
      content: <GameStatistics />,
      x: 80,
      y: 80,
      width: 1100,
      height: 750,
    });
  };

  const openLevelEditor = () => {
    addWindow({
      title: '🎨 Level Editor',
      icon: <Edit3 className="w-4 h-4" />,
      content: <LevelEditor />,
      x: 50,
      y: 50,
      width: 1200,
      height: 800,
    });
  };

  const openAIFileOrganizer = () => {
    addWindow({
      title: '🧠 AI File Organizer',
      icon: <Brain className="w-4 h-4" />,
      content: <AIFileOrganizer />,
      x: 100,
      y: 100,
      width: 1200,
      height: 800,
    });
  };

  const openAdvancedSearch = () => {
    addWindow({
      title: '🔍 Advanced Search',
      icon: <Search className="w-4 h-4" />,
      content: <AdvancedSearch />,
      x: 80,
      y: 80,
      width: 1000,
      height: 700,
    });
  };

  const openNoteTakingApp = () => {
    addWindow({
      title: '📝 Notes',
      icon: <StickyNote className="w-4 h-4" />,
      content: <NoteTakingApp />,
      x: 120,
      y: 120,
      width: 1100,
      height: 750,
    });
  };

  const openEnhancedCalculator = () => {
    addWindow({
      title: '🧮 Enhanced Calculator',
      icon: <Calculator className="w-4 h-4" />,
      content: <EnhancedCalculator />,
      x: 60,
      y: 60,
      width: 900,
      height: 600,
    });
  };

  const openPWAComponent = () => {
    addWindow({
      title: '📱 PWA Settings',
      icon: <Download className="w-4 h-4" />,
      content: <PWAComponent />,
      x: 80,
      y: 80,
      width: 500,
      height: 600,
    });
  };

  const openMultiplayerComponent = () => {
    addWindow({
      title: '🎮 Multiplayer Gaming',
      icon: <Wifi className="w-4 h-4" />,
      content: <MultiplayerComponent />,
      x: 100,
      y: 100,
      width: 650,
      height: 550,
    });
  };

  const openPluginStore = () => {
    addWindow({
      title: '🏪 Plugin Store',
      icon: <Store className="w-4 h-4" />,
      content: <PluginStore />,
      x: 120,
      y: 120,
      width: 1200,
      height: 800,
    });
  };

  const openDynamicPluginImporter = () => {
    addWindow({
      title: '🔗 Dynamic Plugin Importer',
      icon: <ExternalLink className="w-4 h-4" />,
      content: <DynamicPluginImporter 
        isActive={true} 
        onClose={() => {}} 
        onMinimize={() => {}} 
        onMaximize={() => {}}
      />,
      x: 150,
      y: 150,
      width: 900,
      height: 650,
    });
  };

  const openMarketplace = () => {
    addWindow({
      title: '🛒 Plugin Marketplace',
      icon: <Store className="w-4 h-4" />,
      content: <Marketplace />,
      x: 150,
      y: 150,
      width: 960,
      height: 700,
    });
  };

  // Stage 5: Multimedia & Entertainment Center
  const openMediaPlayer = () => {
    addWindow({
      title: '🎵 Media Player',
      icon: <Volume2 className="w-4 h-4" />,
      content: <MediaPlayer onClose={() => {}} />,
      x: 80,
      y: 60,
      width: 480,
      height: 360,
    });
  };

  const openMusicLibrary = () => {
    addWindow({
      title: '🎵 Music Library',
      icon: <Volume2 className="w-4 h-4" />,
      content: <MusicLibrary onClose={() => {}} />,
      x: 100,
      y: 80,
      width: 640,
      height: 480,
    });
  };

  const openVideoPlayer = () => {
    addWindow({
      title: '🎬 Video Player',
      icon: <Volume2 className="w-4 h-4" />,
      content: <VideoPlayer onClose={() => {}} />,
      x: 120,
      y: 100,
      width: 800,
      height: 600,
    });
  };

  const openPhotoGallery = () => {
    addWindow({
      title: '🖼️ Photo Gallery',
      icon: <Volume2 className="w-4 h-4" />,
      content: <PhotoGallery onClose={() => {}} />,
      x: 140,
      y: 120,
      width: 960,
      height: 720,
    });
  };

  const openInternetRadio = () => {
    addWindow({
      title: '📻 Internet Radio',
      icon: <Volume2 className="w-4 h-4" />,
      content: <InternetRadio onClose={() => {}} />,
      x: 160,
      y: 140,
      width: 720,
      height: 540,
    });
  };

  const openSoundRecorder = () => {
    addWindow({
      title: '🎤 Sound Recorder',
      icon: <Mic className="w-4 h-4" />,
      content: <SoundRecorder onClose={() => {}} />,
      x: 180,
      y: 160,
      width: 640,
      height: 480,
    });
  };

  const openMediaConverter = () => {
    addWindow({
      title: '🔄 Media Converter',
      icon: <Volume2 className="w-4 h-4" />,
      content: <MediaConverter onClose={() => {}} />,
      x: 200,
      y: 180,
      width: 800,
      height: 600,
    });
  };

  const openVirtualCDPlayer = () => {
    addWindow({
      title: '💿 Virtual CD Player',
      icon: <Disc className="w-4 h-4" />,
      content: <VirtualCDPlayer onClose={() => {}} />,
      x: 220,
      y: 200,
      width: 640,
      height: 520,
    });
  };

  // Stage 6: System Administration & Network Tools
  const openSystemMonitor = () => {
    addWindow({
      title: 'System Monitor',
      icon: <BarChart3 className="w-4 h-4" />,
      content: <SystemMonitor />,
      x: 100,
      y: 80,
      width: 700,
      height: 500,
    });
  };

  const openTaskManager = () => {
    addWindow({
      title: 'Task Manager',
      icon: <Settings className="w-4 h-4" />,
      content: <TaskManager />,
      x: 120,
      y: 100,
      width: 700,
      height: 500,
    });
  };

  const openNetworkManager = () => {
    addWindow({
      title: 'Network Manager',
      icon: <Network className="w-4 h-4" />,
      content: <NetworkManager />,
      x: 140,
      y: 120,
      width: 700,
      height: 500,
    });
  };

  const openDeviceManager = () => {
    addWindow({
      title: 'Device Manager',
      icon: <HardDrive className="w-4 h-4" />,
      content: <DeviceManager />,
      x: 160,
      y: 140,
      width: 700,
      height: 500,
    });
  };

  const openRegistryEditor = () => {
    addWindow({
      title: 'Registry Editor',
      icon: <Settings className="w-4 h-4" />,
      content: <RegistryEditor />,
      x: 180,
      y: 160,
      width: 700,
      height: 500,
    });
  };

  const openServicesManager = () => {
    addWindow({
      title: 'Services Manager',
      icon: <Settings className="w-4 h-4" />,
      content: <ServicesManager />,
      x: 200,
      y: 180,
      width: 700,
      height: 500,
    });
  };

  const openFirewallConfiguration = () => {
    addWindow({
      title: 'Firewall Configuration',
      icon: <Shield className="w-4 h-4" />,
      content: <FirewallConfiguration />,
      x: 220,
      y: 200,
      width: 700,
      height: 500,
    });
  };

  const openBackupRestore = () => {
    addWindow({
      title: 'Backup & Restore',
      icon: <Save className="w-4 h-4" />,
      content: <BackupRestore />,
      x: 240,
      y: 220,
      width: 700,
      height: 500,
    });
  };

  // Stage 7: Developer Tools & Programming Environment
  const openCodeEditor = () => {
    addWindow({
      title: 'Code Editor 97',
      icon: <Edit3 className="w-4 h-4" />,
      content: <CodeEditor filename="main.js" content="// Windows 97 Ultimate - Development Environment\nconsole.log('Hello from Windows 97!');" />,
      x: 80,
      y: 60,
      width: 1000,
      height: 700,
    });
  };

  const openDebuggerPanel = () => {
    addWindow({
      title: 'Debugger 97',
      icon: <Target className="w-4 h-4" />,
      content: <DebuggerPanel />,
      x: 100,
      y: 80,
      width: 800,
      height: 600,
    });
  };

  const openVersionControl = () => {
    addWindow({
      title: 'SourceSafe 97',
      icon: <Shuffle className="w-4 h-4" />,
      content: <VersionControl />,
      x: 120,
      y: 100,
      width: 900,
      height: 650,
    });
  };

  const openDatabaseAdmin = () => {
    addWindow({
      title: 'SQL Query 97',
      icon: <HardDrive className="w-4 h-4" />,
      content: <DatabaseAdmin />,
      x: 140,
      y: 120,
      width: 950,
      height: 700,
    });
  };

  const openBuildTools = () => {
    addWindow({
      title: 'Build Manager 97',
      icon: <Settings className="w-4 h-4" />,
      content: <BuildTools />,
      x: 160,
      y: 140,
      width: 900,
      height: 650,
    });
  };

  const openAPIExplorer = () => {
    addWindow({
      title: 'API Explorer 97',
      icon: <Search className="w-4 h-4" />,
      content: <APIExplorer />,
      x: 180,
      y: 160,
      width: 1000,
      height: 700,
    });
  };

  const openConfigurationManager = () => {
    addWindow({
      title: 'Visual Studio 97 - Options',
      icon: <Settings className="w-4 h-4" />,
      content: <ConfigurationManager />,
      x: 200,
      y: 180,
      width: 800,
      height: 600,
    });
  };

  const openProjectManager = () => {
    addWindow({
      title: 'Solution Explorer',
      icon: <Folder className="w-4 h-4" />,
      content: <ProjectManager />,
      x: 220,
      y: 200,
      width: 1000,
      height: 700,
    });
  };

  const { particleEffectsEnabled, particleTheme } = useThemeStore();

  return (
    <div
      className="relative h-screen w-screen overflow-hidden"
      style={{ 
        background: wallpaper,
        fontFamily: currentEra.theme.fontFamily
      }}
    >
      {/* Particle Effects Background */}
      {particleEffectsEnabled && (
        <ParticleSystem 
          type="floating-icons" 
          theme={particleTheme}
          isActive={particleEffectsEnabled}
        />
      )}
      {/* Era Change Notification */}
      {eraNotification && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50 bg-gray-200 text-gray-900 px-6 py-3 rounded-lg shadow-lg border-2 border-t-white border-l-white border-r-gray-600 border-b-gray-600 animate-fade-in">
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5" />
            <div>
              <div className="font-bold">{eraNotification}</div>
              <div className="text-xs text-gray-700">System appearance and behavior updated</div>
            </div>
          </div>
        </div>
      )}

      {/* DOS Mode - Command Line Interface */}
      {!currentEra.behavior.hasGUI && (
        <div className="h-full w-full bg-black text-green-400 p-4 font-mono overflow-y-auto">
          <div className="space-y-2">
            <div>Microsoft(R) MS-DOS(R) Version 6.22</div>
            <div>(C)Copyright Microsoft Corp 1981-1994.</div>
            <div className="mt-4"></div>
            <div>C:\&gt; _</div>
            <div className="mt-6 text-yellow-400">
              This era simulates MS-DOS 6.22 - a command-line operating system.
            </div>
            <div className="text-yellow-400">
              Open the Start Menu or use Retro Time Machine to switch to a GUI-based era.
            </div>
          </div>
        </div>
      )}

      {/* GUI Mode */}
      {currentEra.behavior.hasGUI && (
        <>
          {/* Desktop Icons - HORIZONTAL LAYOUT across top of screen */}
          {currentEra.behavior.hasDesktopIcons && (
            <div className="absolute top-4 left-4 right-4 flex flex-row flex-wrap items-start content-start gap-4">
              {/* Core System Icons */}
              <DesktopIcon icon={<Folder className="w-8 h-8" />} label="My Files" onDoubleClick={openMyFiles} />
              <DesktopIcon icon={<Monitor className="w-8 h-8" />} label="My Computer" onDoubleClick={openMyComputer} />
              <DesktopIcon icon={<FileText className="w-8 h-8" />} label="My Documents" />
              <DesktopIcon icon={<Trash2 className="w-8 h-8" />} label="Recycle Bin" />
              
              {/* Internet & Communication */}
              <DesktopIcon icon={<Globe className="w-8 h-8" />} label="Internet Explorer" onDoubleClick={openInternetExplorer} />
              <DesktopIcon icon={<Globe className="w-8 h-8" />} label="Internet" onDoubleClick={openInternetConnection} />
              <DesktopIcon icon={<Phone className="w-8 h-8" />} label="Dial-Up" onDoubleClick={openDialupConnector} />
              <DesktopIcon icon={<Mail className="w-8 h-8" />} label="Outlook Express" onDoubleClick={openOutlookExpress} />
              <DesktopIcon icon={<MessageSquare className="w-8 h-8" />} label="mIRC" onDoubleClick={openIRCClient} />
              
              {/* Programs & Games */}
              <DesktopIcon icon={<Gamepad2 className="w-8 h-8" />} label="My Games" onDoubleClick={openGamesFolder} />
              <DesktopIcon icon={<Gamepad2 className="w-8 h-8" />} label="Retro Games" onDoubleClick={openRetroGames} />
              <DesktopIcon icon={<Folder className="w-8 h-8" />} label="Game Collections" onDoubleClick={openGameCollectionsManager} />
              <DesktopIcon icon={<BarChart3 className="w-8 h-8" />} label="Game Stats" onDoubleClick={openGameStatistics} />
              <DesktopIcon icon={<Edit3 className="w-8 h-8" />} label="Level Editor" onDoubleClick={openLevelEditor} />
              <DesktopIcon icon={<Brain className="w-8 h-8" />} label="AI File Organizer" onDoubleClick={openAIFileOrganizer} />
              <DesktopIcon icon={<Search className="w-8 h-8" />} label="Advanced Search" onDoubleClick={openAdvancedSearch} />
              <DesktopIcon icon={<StickyNote className="w-8 h-8" />} label="Notes" onDoubleClick={openNoteTakingApp} />
              <DesktopIcon icon={<Calculator className="w-8 h-8" />} label="Calculator" onDoubleClick={openEnhancedCalculator} />
              <DesktopIcon icon={<Download className="w-8 h-8" />} label="PWA Settings" onDoubleClick={openPWAComponent} />
              <DesktopIcon icon={<Wifi className="w-8 h-8" />} label="Multiplayer" onDoubleClick={openMultiplayerComponent} />
              <DesktopIcon icon={<Store className="w-8 h-8" />} label="Plugin Store" onDoubleClick={openPluginStore} />
              <DesktopIcon icon={<ExternalLink className="w-8 h-8" />} label="Plugin Importer" onDoubleClick={openDynamicPluginImporter} />
              <DesktopIcon icon={<Store className="w-8 h-8" />} label="🛒 Marketplace" onDoubleClick={openMarketplace} />
              
              {/* Multimedia & Entertainment Center */}
              <DesktopIcon icon={<Volume2 className="w-8 h-8" />} label="Media Player" onDoubleClick={openMediaPlayer} />
              <DesktopIcon icon={<Volume2 className="w-8 h-8" />} label="Music Library" onDoubleClick={openMusicLibrary} />
              <DesktopIcon icon={<Volume2 className="w-8 h-8" />} label="Video Player" onDoubleClick={openVideoPlayer} />
              <DesktopIcon icon={<Camera className="w-8 h-8" />} label="Photo Gallery" onDoubleClick={openPhotoGallery} />
              <DesktopIcon icon={<Volume2 className="w-8 h-8" />} label="Internet Radio" onDoubleClick={openInternetRadio} />
              <DesktopIcon icon={<Mic className="w-8 h-8" />} label="Sound Recorder" onDoubleClick={openSoundRecorder} />
              <DesktopIcon icon={<Volume2 className="w-8 h-8" />} label="Media Converter" onDoubleClick={openMediaConverter} />
              <DesktopIcon icon={<Disc className="w-8 h-8" />} label="CD Player" onDoubleClick={openVirtualCDPlayer} />
              
              {/* System Administration & Network Tools */}
              <DesktopIcon icon={<BarChart3 className="w-8 h-8" />} label="System Monitor" onDoubleClick={openSystemMonitor} />
              <DesktopIcon icon={<Settings className="w-8 h-8" />} label="Task Manager" onDoubleClick={openTaskManager} />
              <DesktopIcon icon={<Network className="w-8 h-8" />} label="Network Manager" onDoubleClick={openNetworkManager} />
              <DesktopIcon icon={<HardDrive className="w-8 h-8" />} label="Device Manager" onDoubleClick={openDeviceManager} />
              <DesktopIcon icon={<Settings className="w-8 h-8" />} label="Registry Editor" onDoubleClick={openRegistryEditor} />
              <DesktopIcon icon={<Settings className="w-8 h-8" />} label="Services Manager" onDoubleClick={openServicesManager} />
              <DesktopIcon icon={<Shield className="w-8 h-8" />} label="Firewall Config" onDoubleClick={openFirewallConfiguration} />
              <DesktopIcon icon={<Save className="w-8 h-8" />} label="Backup & Restore" onDoubleClick={openBackupRestore} />
              
              {/* Developer Tools & Programming Environment */}
              <DesktopIcon icon={<Edit3 className="w-8 h-8" />} label="Code Editor 97" onDoubleClick={openCodeEditor} />
              <DesktopIcon icon={<Target className="w-8 h-8" />} label="Debugger 97" onDoubleClick={openDebuggerPanel} />
              <DesktopIcon icon={<Shuffle className="w-8 h-8" />} label="SourceSafe 97" onDoubleClick={openVersionControl} />
              <DesktopIcon icon={<HardDrive className="w-8 h-8" />} label="SQL Query 97" onDoubleClick={openDatabaseAdmin} />
              <DesktopIcon icon={<Settings className="w-8 h-8" />} label="Build Manager 97" onDoubleClick={openBuildTools} />
              <DesktopIcon icon={<Search className="w-8 h-8" />} label="API Explorer 97" onDoubleClick={openAPIExplorer} />
              <DesktopIcon icon={<Settings className="w-8 h-8" />} label="VS 97 Options" onDoubleClick={openConfigurationManager} />
              <DesktopIcon icon={<Folder className="w-8 h-8" />} label="Solution Explorer" onDoubleClick={openProjectManager} />
              
              <DesktopIcon icon={<Droplets className="w-8 h-8" />} label="FlooDead" onDoubleClick={openFloodedGame} />
              <DesktopIcon icon={<Car className="w-8 h-8" />} label="Wake Up Drive" onDoubleClick={openWakeUpDrive} />
              <DesktopIcon icon={<AlertTriangle className="w-8 h-8" />} label="Siren Head 2" onDoubleClick={openSirenHeadField2} />
              <DesktopIcon icon={<Zap className="w-8 h-8" />} label="ChromaShift" onDoubleClick={openChromaShift} />
              <DesktopIcon icon={<MessageSquare className="w-8 h-8" />} label="Discord Fright" onDoubleClick={openDiscordFrightNight} />
              <DesktopIcon icon={<Camera className="w-8 h-8" />} label="VJ Mixer Pro" onDoubleClick={openVJMixerPro} />
              <DesktopIcon icon={<Mic className="w-8 h-8" />} label="Saucelab VJ" onDoubleClick={openSaucelabVJ} />
              <DesktopIcon icon={<Target className="w-8 h-8" />} label="Urban Simulator" onDoubleClick={openUrbanShooter} />
              <DesktopIcon icon={<Swords className="w-8 h-8" />} label="Office Royale" onDoubleClick={openFortZoneBattleRoyale} />
              <DesktopIcon icon={<Brain className="w-8 h-8" />} label="ChromaShift AI" onDoubleClick={openChromaShiftMain} />
              <DesktopIcon icon={<Sparkles className="w-8 h-8" />} label="ChromaQuest" onDoubleClick={openTheChromaQuest} />
              <DesktopIcon icon={<Users className="w-8 h-8" />} label="Bikini Bottom" onDoubleClick={openBBWithFriends} />
              <DesktopIcon icon={<Crown className="w-8 h-8" />} label="Toy Story" onDoubleClick={openToyStoryGame} />
              <DesktopIcon icon={<Gamepad className="w-8 h-8" />} label="Pokemon Kart 64" onDoubleClick={openPokemonKart64} />
              <DesktopIcon icon={<Package className="w-8 h-8" />} label="Programs" onDoubleClick={openProgramCompatibility} />
              <DesktopIcon icon={<Disc className="w-8 h-8" />} label="Install" onDoubleClick={openProgramInstaller} />
              <DesktopIcon icon={<Settings className="w-8 h-8" />} label="Control Panel" onDoubleClick={openControlPanel} />
              
              {/* AI & Advanced Features */}
              <DesktopIcon icon={<Bot className="w-8 h-8" />} label="AI Assistant" onDoubleClick={openAIAssistant} />
              <DesktopIcon icon={<Sparkles className="w-8 h-8" />} label="Pollinations AI" onDoubleClick={openPollinationsAI} />
              <DesktopIcon icon={<Monitor className="w-8 h-8" />} label="Animated Wallpapers" onDoubleClick={openAnimatedWallpapers} />
              <DesktopIcon icon={<Trophy className="w-8 h-8" />} label="Achievements" onDoubleClick={openAchievementSystem} />
              <DesktopIcon icon={<Box className="w-8 h-8" />} label="3D Workspace" onDoubleClick={openHolographicWorkspace} />
              <DesktopIcon icon={<Brain className="w-8 h-8" />} label="Neural Files" onDoubleClick={openNeuralFileExplorer} />
              <DesktopIcon icon={<Camera className="w-8 h-8" />} label="Webcam" onDoubleClick={() => {
                console.log('Webcam onDoubleClick triggered');
                openWebcam();
              }} />
              <DesktopIcon icon={<Clock className="w-8 h-8" />} label="Time Machine" onDoubleClick={openTimeMachine} />
              <DesktopIcon icon={<Sparkles className="w-8 h-8" />} label="Visual FX" onDoubleClick={openRealityCompositor} />
              <DesktopIcon icon={<Calendar className="w-8 h-8" />} label="Era Timeline" onDoubleClick={openEraTimeline} />
              
              {/* 3D Desktop Mode */}
              <div className="relative">
                <Desktop3DToggle />
              </div>
              <DesktopIcon icon={<Monitor className="w-8 h-8" />} label="3D Settings" onDoubleClick={openDesktop3DSettings} />
              
              {/* Help & Community */}
              <DesktopIcon icon={<HelpCircle className="w-8 h-8" />} label="Help Center" onDoubleClick={openHelpCenter} />
              <DesktopIcon icon={<Eye className="w-8 h-8" />} label="Accessibility" onDoubleClick={openAccessibilityPanel} />
              <DesktopIcon icon={<Users className="w-8 h-8" />} label="Community" onDoubleClick={openCommunityHub} />
            </div>
          )}

          {/* Windows 3.1 Mode - No desktop icons, just program manager */}
          {!currentEra.behavior.hasDesktopIcons && currentEra.id === 'win31' && (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gray-200 border-4 border-t-white border-l-white border-r-gray-600 border-b-gray-600 p-8">
              <div className="text-center mb-4 text-xl font-bold">Program Manager</div>
              <div className="text-sm text-gray-700 mb-4">
                Windows 3.1 uses Program Manager instead of desktop icons.
              </div>
              <div className="text-sm text-gray-700">
                Use the Start Menu to access applications (modern convenience).
              </div>
              <div className="text-sm text-gray-700 mt-2">
                Maximum {currentEra.behavior.maxWindows} windows can be open simultaneously.
              </div>
            </div>
          )}

          {/* Windows */}
          {windows.slice(0, currentEra.behavior.maxWindows).map((window) => (
            <Window key={window.id} {...window} />
          ))}

          {/* Window limit warning */}
          {windows.length > currentEra.behavior.maxWindows && (
            <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 bg-yellow-600 text-white px-4 py-2 rounded shadow-lg">
              Window limit reached for {currentEra.name} ({currentEra.behavior.maxWindows} max)
            </div>
          )}
        </>
      )}

      {/* 3D Desktop Mode Override */}
      <Desktop3DSwitcher />

      {/* Taskbar - only if era supports it */}
      {currentEra.behavior.hasTaskbar && (
        <Taskbar />
      )}
    </div>
  );
};

interface DesktopIconProps {
  icon: React.ReactNode;
  label: string;
  onDoubleClick?: () => void;
}

const DesktopIcon = ({ icon, label, onDoubleClick }: DesktopIconProps) => {
  const [isSelected, setIsSelected] = useState(false);
  const [clickCount, setClickCount] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const handleIconClick = (e: React.MouseEvent) => {
    e.preventDefault();
    
    const newClickCount = clickCount + 1;
    setClickCount(newClickCount);

    if (newClickCount === 1) {
      // First click - start timer for single click
      setIsSelected(true);
      
      timerRef.current = setTimeout(() => {
        // Single click confirmed
        setClickCount(0);
      }, 400);
    } else if (newClickCount === 2) {
      // Double click detected
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      setClickCount(0);
      setIsSelected(false);
      
      if (onDoubleClick) {
        onDoubleClick();
      }
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <button
      className={`flex flex-col items-center justify-start gap-1.5 p-2 rounded cursor-pointer transition-colors w-20 min-h-[90px] ${
        isSelected ? 'bg-gray-500/30' : 'hover:bg-white/10'
      }`}
      onClick={handleIconClick}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-center w-10 h-10 mb-0.5 flex-shrink-0 text-white">{icon}</div>
      <div
        className={`text-white text-xs text-center px-1 leading-tight break-words w-full ${
          isSelected ? 'bg-gray-600' : ''
        }`}
        style={{ 
          textShadow: '1px 1px 2px rgba(0,0,0,0.8)',
          wordBreak: 'break-word',
          hyphens: 'auto'
        }}
      >
        {label}
      </div>
    </button>
  );
};

// Sample content components
const MyComputerContent = () => (
  <div className="space-y-4">
    <div className="grid grid-cols-3 gap-4">
      {[
        { icon: <Save className="w-8 h-8" />, label: '3.5 Floppy (A:)' },
        { icon: <Disc className="w-8 h-8" />, label: 'CD-ROM (D:)' },
        { icon: <HardDrive className="w-8 h-8" />, label: 'Local Disk (C:)' },
        { icon: <Network className="w-8 h-8" />, label: 'Network Drive' },
        { icon: <Printer className="w-8 h-8" />, label: 'Printers' },
        { icon: <Settings className="w-8 h-8" />, label: 'Control Panel' },
      ].map((item) => (
        <button
          key={item.label}
          className="flex flex-col items-center gap-2 p-4 bg-white border border-gray-300 hover:bg-gray-50 transition-colors"
        >
          <div className="text-gray-700">{item.icon}</div>
          <span className="text-xs text-center">{item.label}</span>
        </button>
      ))}
    </div>
  </div>
);

export default Desktop;
