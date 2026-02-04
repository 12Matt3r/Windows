import { useState } from 'react';

interface BugSimulation {
  id: string;
  name: string;
  year: number;
  description: string;
  impact: string;
  solution: string;
}

interface SoftwareCatalog {
  name: string;
  year: number;
  category: string;
  price: string;
  description: string;
}

const RETRO_BUGS: BugSimulation[] = [
  {
    id: 'y2k',
    name: 'Y2K Bug',
    year: 2000,
    description: 'Programs storing year as 2 digits would reset to 1900',
    impact: 'Global panic, billions spent on fixes, potential infrastructure collapse',
    solution: 'Update all systems to 4-digit years, test extensively',
  },
  {
    id: 'dos-640k',
    name: 'DOS 640KB Memory Limit',
    year: 1981,
    description: 'MS-DOS could only address 640 KB of conventional memory',
    impact: 'Programs limited by RAM, complex memory management schemes',
    solution: 'Extended/Expanded memory managers (EMM386), protected mode',
  },
  {
    id: 'pentium-fdiv',
    name: 'Pentium FDIV Bug',
    year: 1994,
    description: 'Floating-point division errors in Pentium processors',
    impact: 'Inaccurate calculations, Intel recall cost $475 million',
    solution: 'Processor replacement program, microcode fixes',
  },
  {
    id: 'win98-crash',
    name: 'Windows 98 Blue Screen Demo',
    year: 1998,
    description: 'BSOD during live demo at COMDEX by Bill Gates',
    impact: 'Public embarrassment, highlighted Windows stability issues',
    solution: 'Windows 2000/XP improved stability with NT kernel',
  },
];

const SOFTWARE_CATALOG: SoftwareCatalog[] = [
  {
    name: 'Microsoft Office 95',
    year: 1995,
    category: 'Productivity Suite',
    price: '$499',
    description: 'Word, Excel, PowerPoint, Schedule+',
  },
  {
    name: 'Adobe Photoshop 3.0',
    year: 1994,
    category: 'Graphics',
    price: '$895',
    description: 'Professional image editing software',
  },
  {
    name: 'Norton Utilities',
    year: 1992,
    category: 'System Utilities',
    price: '$149',
    description: 'Disk optimization and system maintenance',
  },
  {
    name: 'Netscape Navigator 2.0',
    year: 1995,
    category: 'Web Browser',
    price: '$49',
    description: 'Leading web browser with SSL support',
  },
  {
    name: 'Doom II',
    year: 1994,
    category: 'Gaming',
    price: '$50',
    description: 'Revolutionary first-person shooter',
  },
  {
    name: 'Windows 95',
    year: 1995,
    category: 'Operating System',
    price: '$210',
    description: 'Revolutionary OS with Start Menu',
  },
];

const DigitalArchaeology = () => {
  const [activeTab, setActiveTab] = useState<'bugs' | 'catalog' | 'timeline'>('bugs');
  const [selectedBug, setSelectedBug] = useState<BugSimulation | null>(null);

  const renderBugSimulator = () => (
    <div>
      {selectedBug ? (
        <div className="p-6">
          <button
            onClick={() => setSelectedBug(null)}
            className="mb-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded font-semibold text-sm"
          >
            Back to Bugs
          </button>

          <div className="bg-gradient-to-br from-red-900/30 to-orange-900/30 border-2 border-red-500 rounded-lg p-6">
            <div className="text-3xl font-bold mb-2 text-red-400">{selectedBug.name}</div>
            <div className="text-lg text-gray-300 mb-4">Discovered: {selectedBug.year}</div>

            <div className="space-y-4">
              <div>
                <div className="text-sm font-semibold text-orange-400 mb-2">Description:</div>
                <div className="text-gray-300">{selectedBug.description}</div>
              </div>

              <div>
                <div className="text-sm font-semibold text-red-400 mb-2">Impact:</div>
                <div className="text-gray-300">{selectedBug.impact}</div>
              </div>

              <div>
                <div className="text-sm font-semibold text-green-400 mb-2">Solution:</div>
                <div className="text-gray-300">{selectedBug.solution}</div>
              </div>

              <button className="w-full py-3 bg-red-600 hover:bg-red-700 rounded font-semibold">
                Simulate Bug Scenario
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-6">
          <div className="text-lg font-bold mb-4">Historic Computing Bugs</div>
          <div className="grid grid-cols-2 gap-4">
            {RETRO_BUGS.map((bug) => (
              <button
                key={bug.id}
                onClick={() => setSelectedBug(bug)}
                className="text-left p-4 bg-slate-800 rounded-lg border-2 border-slate-600 hover:border-red-400 hover:bg-slate-700 transition-all"
              >
                <div className="text-xl mb-2">⚠️</div>
                <div className="font-bold mb-1">{bug.name}</div>
                <div className="text-sm text-gray-400 mb-2">{bug.year}</div>
                <div className="text-sm text-gray-300 line-clamp-2">{bug.description}</div>
                <div className="mt-3 text-xs text-red-400 font-semibold">Simulate →</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderSoftwareCatalog = () => (
    <div className="p-6">
      <div className="text-lg font-bold mb-4">Vintage Software Catalog</div>
      <div className="grid grid-cols-3 gap-4">
        {SOFTWARE_CATALOG.map((software, idx) => (
          <div
            key={idx}
            className="p-4 bg-slate-800 rounded-lg border-2 border-slate-600"
          >
            <div className="text-4xl mb-3 text-center">💿</div>
            <div className="font-bold mb-1">{software.name}</div>
            <div className="text-sm text-gray-400 mb-2">{software.category}</div>
            <div className="text-sm text-gray-300 mb-3">{software.description}</div>
            <div className="flex items-center justify-between">
              <div className="text-lg font-bold text-green-400">{software.price}</div>
              <div className="text-xs text-gray-500">{software.year}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderTimeline = () => (
    <div className="p-6">
      <div className="text-lg font-bold mb-4">Computing History Timeline</div>
      <div className="space-y-4">
        {[
          { year: 1981, event: 'IBM PC Released', impact: 'Personal computing begins' },
          { year: 1984, event: 'Apple Macintosh', impact: 'GUI becomes mainstream' },
          { year: 1991, event: 'World Wide Web', impact: 'Internet revolution starts' },
          { year: 1995, event: 'Windows 95', impact: 'Start Menu and Plug-and-Play' },
          { year: 1998, event: 'Google Founded', impact: 'Search becomes essential' },
          { year: 2001, event: 'Windows XP', impact: 'NT kernel for consumers' },
          { year: 2007, event: 'iPhone Released', impact: 'Mobile computing era' },
          { year: 2010, event: 'iPad Launch', impact: 'Tablet computing mainstream' },
        ].map((item) => (
          <div
            key={item.year}
            className="flex items-start gap-4 p-4 bg-slate-800 rounded-lg border-2 border-slate-600"
          >
            <div className="text-2xl font-bold text-blue-400 min-w-[80px]">{item.year}</div>
            <div className="flex-1">
              <div className="font-bold mb-1">{item.event}</div>
              <div className="text-sm text-gray-400">{item.impact}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-slate-900 via-gray-900 to-slate-900 text-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-800 to-slate-800 px-6 py-4 border-b-2 border-gray-600">
        <div className="flex items-center gap-3">
          <div className="text-3xl">🏺</div>
          <div>
            <h1 className="text-xl font-bold">Digital Archaeology Suite</h1>
            <p className="text-sm text-gray-300">
              Explore historical technology, bugs, and software pricing
            </p>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-slate-800 px-6 border-b-2 border-slate-600">
        <div className="flex gap-4">
          {[
            { id: 'bugs', label: 'Retro Bugs', icon: '⚠️' },
            { id: 'catalog', label: 'Software Catalog', icon: '💿' },
            { id: 'timeline', label: 'History Timeline', icon: '📅' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-4 py-3 font-semibold transition-all border-b-4 ${
                activeTab === tab.id
                  ? 'text-blue-400 border-blue-400'
                  : 'text-gray-400 border-transparent hover:text-gray-300'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'bugs' && renderBugSimulator()}
        {activeTab === 'catalog' && renderSoftwareCatalog()}
        {activeTab === 'timeline' && renderTimeline()}
      </div>
    </div>
  );
};

export default DigitalArchaeology;
