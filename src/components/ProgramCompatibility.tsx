import { useState, useEffect } from 'react';
import { Search, Trash2, Play, Info, Package, RefreshCw } from 'lucide-react';
import { installerEngine, type InstalledProgram } from '../engine/InstallerEngine';
import { compatibilityEngine } from '../engine/CompatibilityEngine';
import { useWindowStore } from '../store/windowStore';
import { NotepadXP, PaintClassic, MediaPlayer, MinesweeperXP, GenericProgram } from './Programs';

const ProgramCompatibility = () => {
  const [programs, setPrograms] = useState<InstalledProgram[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const { addWindow } = useWindowStore();

  // Load programs from installer engine
  useEffect(() => {
    loadPrograms();
  }, []);

  const loadPrograms = async () => {
    setLoading(true);
    try {
      // Initialize engine
      await installerEngine.init();
      
      let installed = installerEngine.getInstalledPrograms();
      
      // Load pre-installed programs if none exist
      if (installed.length === 0) {
        await installerEngine.loadPreinstalledPrograms();
        installed = installerEngine.getInstalledPrograms();
      }
      
      setPrograms(installed);
    } catch (error) {
      console.error('[ProgramCompatibility] Failed to load programs:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['all', 'Games', 'Productivity', 'Graphics', 'Multimedia', 'Development', 'Utilities'];

  const filteredPrograms = programs.filter((program) => {
    const matchesSearch = program.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      program.publisher.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || program.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const getCompatibilityBadge = (compatibility: string[]) => {
    return compatibility.map((compat, index) => {
      const badges = {
        'Win97': { text: 'Windows 97', color: 'bg-teal-600' },
        'WinXP': { text: 'Windows XP', color: 'bg-blue-600' },
        'Vista': { text: 'Windows Vista', color: 'bg-purple-600' },
        'Universal': { text: 'Universal', color: 'bg-green-600' },
      };
      const badge = badges[compat as keyof typeof badges] || badges['Universal'];
      return (
        <span key={index} className={`${badge.color} text-white text-xs px-2 py-1 rounded mr-1`}>
          {badge.text}
        </span>
      );
    });
  };

  const handleUninstall = async (programId: string) => {
    if (confirm('Are you sure you want to uninstall this program?')) {
      try {
        await installerEngine.uninstallProgram(programId);
        await loadPrograms(); // Reload programs list
        alert('Program uninstalled successfully!');
      } catch (error) {
        alert(`Uninstall failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  };

  const handleLaunchProgram = (program: InstalledProgram) => {
    // Determine which program component to render
    let programContent;
    let windowSize = { width: 600, height: 450 };
    
    switch (program.executable) {
      case 'notepad.exe':
        programContent = <NotepadXP />;
        windowSize = { width: 700, height: 500 };
        break;
      case 'mspaint.exe':
        programContent = <PaintClassic />;
        windowSize = { width: 800, height: 600 };
        break;
      case 'wmplayer.exe':
        programContent = <MediaPlayer />;
        windowSize = { width: 600, height: 500 };
        break;
      case 'winmine.exe':
        programContent = <MinesweeperXP />;
        windowSize = { width: 400, height: 500 };
        break;
      default:
        // Generic program window for unknown executables
        programContent = <GenericProgram name={program.name} icon={program.icon} />;
        windowSize = { width: 650, height: 500 };
    }
    
    // Open program in a new window
    addWindow({
      title: program.name,
      icon: <Package className="w-4 h-4" />,
      content: programContent,
      x: 100 + Math.random() * 100,
      y: 100 + Math.random() * 100,
      width: windowSize.width,
      height: windowSize.height,
    });
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b-2 border-gray-300 bg-gradient-to-b from-gray-100 to-gray-200">
        <div className="flex items-center gap-3 mb-4">
          <Package size={32} className="text-blue-600" />
          <div>
            <h2 className="text-xl font-bold text-gray-800">Program Compatibility Center</h2>
            <p className="text-sm text-gray-600">Manage installed programs and compatibility settings</p>
          </div>
        </div>
        
        {/* Search and Filter */}
        <div className="flex items-center gap-2">
          <div className="flex-1 flex items-center bg-white border-2 border-gray-400 px-2 py-1 shadow-inner">
            <Search size={16} className="text-gray-600 mr-2" />
            <input
              type="text"
              placeholder="Search programs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 outline-none text-sm"
            />
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-1 mt-3 overflow-x-auto">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                selectedCategory === category
                  ? 'bg-blue-500 text-white border-2 border-blue-700'
                  : 'bg-gray-200 text-gray-700 border-2 border-gray-400 hover:bg-gray-300'
              }`}
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Bar */}
      <div className="px-4 py-2 bg-blue-50 border-b border-blue-200 flex items-center justify-between text-sm">
        <div className="flex items-center gap-6">
          <span className="text-gray-700">
            <strong>{programs.length}</strong> programs installed
          </span>
          <span className="text-gray-700">
            <strong>{filteredPrograms.length}</strong> shown
          </span>
          <span className="text-gray-700">
            Total size: <strong>
              {formatSize(programs.reduce((sum, p) => sum + p.size, 0))}
            </strong>
          </span>
        </div>
        <button
          onClick={loadPrograms}
          className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white text-xs font-bold border border-blue-700 flex items-center gap-1"
          title="Refresh program list"
        >
          <RefreshCw size={12} />
          Refresh
        </button>
      </div>

      {/* Program List */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading programs...</p>
            </div>
          </div>
        ) : filteredPrograms.length === 0 ? (
          <div className="text-center py-12">
            <Package size={64} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">No programs found</p>
            <p className="text-sm text-gray-500 mt-2">Try adjusting your search or category filter</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredPrograms.map((program) => (
              <div
                key={program.id}
                className="bg-white border-2 border-gray-300 p-4 hover:border-blue-400 hover:shadow-md transition-all"
              >
                <div className="flex items-start gap-4">
                  {/* Program Icon */}
                  <div className="text-4xl">{program.icon}</div>

                  {/* Program Info */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-bold text-gray-800">{program.name}</h3>
                        <p className="text-sm text-gray-600">Version {program.version}</p>
                      </div>
                      <div className="flex flex-wrap gap-1 justify-end">
                        {getCompatibilityBadge(program.compatibility)}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 mb-3">
                      <div>
                        <span className="font-semibold">Publisher:</span> {program.publisher}
                      </div>
                      <div>
                        <span className="font-semibold">Size:</span> {formatSize(program.size)}
                      </div>
                      <div>
                        <span className="font-semibold">Installed:</span>{' '}
                        {new Date(program.installDate).toLocaleDateString()}
                      </div>
                      <div>
                        <span className="font-semibold">Category:</span> {program.category}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleLaunchProgram(program)}
                        className="px-3 py-1 bg-green-500 hover:bg-green-600 text-white text-xs font-bold border border-green-700 flex items-center gap-1"
                        title="Launch Program"
                      >
                        <Play size={12} />
                        Launch
                      </button>
                      <button
                        className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white text-xs font-bold border border-blue-700 flex items-center gap-1"
                        title="Program Info"
                        onClick={() => alert(`${program.name}\nVersion: ${program.version}\nPublisher: ${program.publisher}\nExecutable: ${program.executable}\nInstall Date: ${new Date(program.installDate).toLocaleString()}`)}
                      >
                        <Info size={12} />
                        Info
                      </button>
                      <button
                        onClick={() => handleUninstall(program.id)}
                        className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white text-xs font-bold border border-red-700 flex items-center gap-1"
                        title="Uninstall"
                      >
                        <Trash2 size={12} />
                        Uninstall
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t-2 border-gray-300 bg-gray-100 text-xs text-gray-600">
        <div className="flex items-center justify-between">
          <span>Windows 97 Ultimate - Program Compatibility Center</span>
          <span>Supports: Windows 97 | Windows XP | Windows Vista</span>
        </div>
      </div>
    </div>
  );
};

export default ProgramCompatibility;
