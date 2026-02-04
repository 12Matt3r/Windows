import { useState } from 'react';

interface VintageHardware {
  id: string;
  name: string;
  year: number;
  category: string;
  manufacturer: string;
  specs: {
    cpu?: string;
    ram?: string;
    storage?: string;
    graphics?: string;
    display?: string;
    os?: string;
    price?: string;
  };
  description: string;
  significance: string;
}

const HARDWARE_COLLECTION: VintageHardware[] = [
  {
    id: 'ibm-pc-5150',
    name: 'IBM PC 5150',
    year: 1981,
    category: 'Personal Computer',
    manufacturer: 'IBM',
    specs: {
      cpu: 'Intel 8088 @ 4.77 MHz',
      ram: '16 KB (expandable to 256 KB)',
      storage: '160 KB Floppy Drive',
      display: 'CGA - 4 colors',
      os: 'PC DOS 1.0',
      price: '$1,565 (1981)',
    },
    description: 'The computer that started the PC revolution',
    significance: 'Established the IBM PC standard that dominates today',
  },
  {
    id: 'apple-ii',
    name: 'Apple II',
    year: 1977,
    category: 'Personal Computer',
    manufacturer: 'Apple',
    specs: {
      cpu: 'MOS 6502 @ 1 MHz',
      ram: '4-48 KB',
      storage: 'Cassette tape',
      display: '280x192, 6 colors',
      os: 'Apple DOS',
      price: '$1,298 (1977)',
    },
    description: 'Revolutionary home computer with color graphics',
    significance: 'First mass-produced color graphics computer',
  },
  {
    id: 'commodore-64',
    name: 'Commodore 64',
    year: 1982,
    category: 'Home Computer',
    manufacturer: 'Commodore',
    specs: {
      cpu: 'MOS 6510 @ 1 MHz',
      ram: '64 KB',
      storage: '170 KB Floppy Drive',
      graphics: 'VIC-II',
      display: '320x200, 16 colors',
      os: 'Commodore BASIC',
      price: '$595 (1982)',
    },
    description: 'Best-selling single computer model of all time',
    significance: 'Sold 17 million units, dominated 1980s gaming',
  },
  {
    id: 'amiga-500',
    name: 'Amiga 500',
    year: 1987,
    category: 'Home Computer',
    manufacturer: 'Commodore',
    specs: {
      cpu: 'Motorola 68000 @ 7.16 MHz',
      ram: '512 KB (expandable to 9 MB)',
      storage: '880 KB Floppy Drive',
      graphics: 'OCS chipset, 4096 colors',
      display: '320x256',
      os: 'AmigaOS 1.2',
      price: '$699 (1987)',
    },
    description: 'Revolutionary multimedia computer',
    significance: 'Advanced graphics and sound, popular for gaming and video',
  },
  {
    id: 'macintosh-128k',
    name: 'Macintosh 128K',
    year: 1984,
    category: 'Personal Computer',
    manufacturer: 'Apple',
    specs: {
      cpu: 'Motorola 68000 @ 8 MHz',
      ram: '128 KB',
      storage: '400 KB Floppy Drive',
      display: '512x342, monochrome',
      os: 'System 1.0',
      price: '$2,495 (1984)',
    },
    description: 'First mass-market computer with GUI',
    significance: 'Introduced the modern graphical user interface',
  },
  {
    id: 'pentium-pc',
    name: 'Pentium PC',
    year: 1995,
    category: 'IBM Compatible PC',
    manufacturer: 'Various',
    specs: {
      cpu: 'Intel Pentium @ 60-200 MHz',
      ram: '8-64 MB',
      storage: '540 MB - 2 GB HDD',
      graphics: 'VGA/SVGA',
      display: '800x600',
      os: 'Windows 95',
      price: '$2,000-$3,000 (1995)',
    },
    description: 'The multimedia PC era begins',
    significance: 'Windows 95 launch, CD-ROM drives standard',
  },
  {
    id: 'imac-g3',
    name: 'iMac G3',
    year: 1998,
    category: 'All-in-One',
    manufacturer: 'Apple',
    specs: {
      cpu: 'PowerPC G3 @ 233 MHz',
      ram: '32 MB (expandable to 128 MB)',
      storage: '4 GB HDD',
      graphics: 'ATI Rage IIc',
      display: '15" CRT',
      os: 'Mac OS 8.1',
      price: '$1,299 (1998)',
    },
    description: 'Translucent design revolution',
    significance: 'Saved Apple, introduced USB, eliminated legacy ports',
  },
  {
    id: 'xbox',
    name: 'Xbox',
    year: 2001,
    category: 'Gaming Console',
    manufacturer: 'Microsoft',
    specs: {
      cpu: 'Intel Pentium III @ 733 MHz',
      ram: '64 MB DDR',
      storage: '8 GB HDD',
      graphics: 'NVidia NV2A',
      display: 'Up to 1080i',
      os: 'Custom Windows kernel',
      price: '$299 (2001)',
    },
    description: 'Microsoft enters console gaming',
    significance: 'First console with built-in hard drive, Xbox Live',
  },
];

const HardwareMuseum = () => {
  const [selectedHardware, setSelectedHardware] = useState<VintageHardware | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('All');

  const categories = ['All', 'Personal Computer', 'Home Computer', 'All-in-One', 'Gaming Console'];

  const filteredHardware = HARDWARE_COLLECTION.filter(
    (hw) => filterCategory === 'All' || hw.category === filterCategory
  );

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 text-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-700 to-gray-700 px-6 py-4 border-b-2 border-gray-600">
        <div className="flex items-center gap-3">
          <div className="text-3xl">🖥️</div>
          <div>
            <h1 className="text-xl font-bold">Virtual Hardware Museum</h1>
            <p className="text-sm text-gray-300">
              Explore authentic specifications of vintage computing hardware
            </p>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-slate-800 px-6 py-3 border-b-2 border-slate-600">
        <div className="flex items-center gap-4">
          <span className="text-sm font-semibold">Category:</span>
          <div className="flex gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1 text-sm rounded transition-all ${
                  filterCategory === cat
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {selectedHardware ? (
          /* Detail View */
          <div className="p-6">
            <button
              onClick={() => setSelectedHardware(null)}
              className="mb-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded font-semibold text-sm"
            >
              Back to Museum
            </button>

            <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-lg p-6 border-2 border-gray-600 shadow-xl">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <div className="text-3xl font-bold mb-2">{selectedHardware.name}</div>
                  <div className="text-lg text-gray-400 mb-4">
                    {selectedHardware.manufacturer} - {selectedHardware.year}
                  </div>
                  <div className="mb-4">
                    <span className="inline-block bg-blue-600 text-white px-3 py-1 rounded-full text-sm">
                      {selectedHardware.category}
                    </span>
                  </div>
                  <p className="text-gray-300 mb-4">{selectedHardware.description}</p>
                  
                  <div className="bg-blue-900/30 border border-blue-500/50 rounded p-4 mb-4">
                    <div className="text-sm font-semibold text-blue-300 mb-2">Historical Significance:</div>
                    <div className="text-sm text-gray-300">{selectedHardware.significance}</div>
                  </div>

                  {selectedHardware.specs.price && (
                    <div className="text-2xl font-bold text-green-400">
                      {selectedHardware.specs.price}
                    </div>
                  )}
                </div>

                <div>
                  <div className="text-xl font-bold mb-4 text-gray-300">Technical Specifications</div>
                  <div className="space-y-3">
                    {Object.entries(selectedHardware.specs).map(([key, value]) => {
                      if (key === 'price') return null;
                      return (
                        <div key={key} className="bg-slate-900/50 rounded p-3">
                          <div className="text-xs font-semibold text-gray-400 uppercase mb-1">
                            {key.replace(/([A-Z])/g, ' $1').trim()}
                          </div>
                          <div className="text-sm text-white">{value}</div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-6 p-4 bg-yellow-900/30 border border-yellow-500/50 rounded">
                    <div className="text-xs font-semibold text-yellow-300 mb-2">Try Before You Buy</div>
                    <div className="text-xs text-gray-300 mb-3">
                      Experience this hardware's authentic performance characteristics
                    </div>
                    <button className="w-full py-2 bg-yellow-600 hover:bg-yellow-700 rounded font-semibold text-sm">
                      Emulate Hardware
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Grid View */
          <div className="p-6">
            <div className="mb-4 text-sm text-gray-400">
              Showing {filteredHardware.length} vintage computers
            </div>

            <div className="grid grid-cols-3 gap-4">
              {filteredHardware.map((hardware) => (
                <button
                  key={hardware.id}
                  onClick={() => setSelectedHardware(hardware)}
                  className="text-left p-4 bg-slate-800 rounded-lg border-2 border-slate-600 hover:border-blue-400 hover:bg-slate-700 transition-all"
                >
                  <div className="text-6xl mb-3 text-center">🖥️</div>
                  <div className="text-lg font-bold mb-1">{hardware.name}</div>
                  <div className="text-sm text-gray-400 mb-2">
                    {hardware.manufacturer} - {hardware.year}
                  </div>
                  <div className="text-xs text-gray-500 mb-3">{hardware.category}</div>
                  <div className="text-sm text-gray-300 line-clamp-2 mb-3">
                    {hardware.description}
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-semibold text-blue-400">View Details →</div>
                    {hardware.specs.price && (
                      <div className="text-xs text-green-400">{hardware.specs.price}</div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HardwareMuseum;
