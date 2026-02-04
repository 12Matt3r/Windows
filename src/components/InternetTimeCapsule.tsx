import { useState } from 'react';
import { useEraStore } from '../store/eraStore';

interface HistoricalSite {
  name: string;
  url: string;
  year: number;
  category: string;
  description: string;
  screenshot?: string;
}

const HISTORICAL_SITES: HistoricalSite[] = [
  // 1990s Era
  {
    name: 'Google (1998)',
    url: 'google-1998',
    year: 1998,
    category: 'Search Engine',
    description: 'Simple search interface with "I\'m Feeling Lucky" button',
  },
  {
    name: 'Yahoo! Portal (1996)',
    url: 'yahoo-1996',
    year: 1996,
    category: 'Portal',
    description: 'Web directory and portal with purple branding',
  },
  {
    name: 'GeoCities (1999)',
    url: 'geocities-1999',
    year: 1999,
    category: 'Web Hosting',
    description: 'Free web hosting with neighborhood themes',
  },
  {
    name: 'AltaVista (1995)',
    url: 'altavista-1995',
    year: 1995,
    category: 'Search Engine',
    description: 'Early search engine with advanced queries',
  },
  {
    name: 'Amazon (1995)',
    url: 'amazon-1995',
    year: 1995,
    category: 'E-commerce',
    description: 'Online bookstore with simple layout',
  },
  {
    name: 'eBay (1997)',
    url: 'ebay-1997',
    year: 1997,
    category: 'Auction',
    description: 'Person-to-person auction website',
  },

  // Early 2000s
  {
    name: 'Friendster (2002)',
    url: 'friendster-2002',
    year: 2002,
    category: 'Social Network',
    description: 'Early social networking site',
  },
  {
    name: 'MySpace (2003)',
    url: 'myspace-2003',
    year: 2003,
    category: 'Social Network',
    description: 'Customizable profiles with music players',
  },
  {
    name: 'LiveJournal (2001)',
    url: 'livejournal-2001',
    year: 2001,
    category: 'Blogging',
    description: 'Social blogging platform',
  },
  {
    name: 'Blogger (1999)',
    url: 'blogger-1999',
    year: 1999,
    category: 'Blogging',
    description: 'Simple blogging platform acquired by Google',
  },

  // Mid-2000s
  {
    name: 'Facebook (2004)',
    url: 'facebook-2004',
    year: 2004,
    category: 'Social Network',
    description: 'College student directory and social network',
  },
  {
    name: 'YouTube (2005)',
    url: 'youtube-2005',
    year: 2005,
    category: 'Video Sharing',
    description: 'Video uploading and sharing platform',
  },
  {
    name: 'Reddit (2005)',
    url: 'reddit-2005',
    year: 2005,
    category: 'Community',
    description: 'Social news aggregation site',
  },
  {
    name: 'Twitter (2006)',
    url: 'twitter-2006',
    year: 2006,
    category: 'Microblogging',
    description: 'Microblogging with 140-character limit',
  },

  // 2010s
  {
    name: 'Instagram (2010)',
    url: 'instagram-2010',
    year: 2010,
    category: 'Photo Sharing',
    description: 'Photo filtering and sharing app',
  },
  {
    name: 'Pinterest (2010)',
    url: 'pinterest-2010',
    year: 2010,
    category: 'Discovery',
    description: 'Visual discovery and bookmarking tool',
  },
];

const InternetTimeCapsule = () => {
  const { currentEra } = useEraStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedSite, setSelectedSite] = useState<HistoricalSite | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const categories = ['All', 'Search Engine', 'Portal', 'Social Network', 'E-commerce', 'Blogging', 'Video Sharing', 'Community'];

  const filteredSites = HISTORICAL_SITES.filter((site) => {
    const matchesCategory = selectedCategory === 'All' || site.category === selectedCategory;
    const matchesYear = site.year <= currentEra.year;
    const matchesSearch = site.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          site.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesYear && matchesSearch;
  });

  const renderWebsitePreview = (site: HistoricalSite) => {
    // Render simple historical website layouts
    switch (site.url) {
      case 'google-1998':
        return (
          <div className="bg-white p-8 text-center">
            <div className="text-6xl font-bold mb-4" style={{ fontFamily: 'Arial' }}>
              <span className="text-blue-600">G</span>
              <span className="text-red-600">o</span>
              <span className="text-yellow-600">o</span>
              <span className="text-blue-600">g</span>
              <span className="text-green-600">l</span>
              <span className="text-red-600">e</span>
              <span className="text-blue-600">!</span>
            </div>
            <div className="max-w-xl mx-auto">
              <input
                type="text"
                placeholder="Search the web using Google!"
                className="w-full border-2 border-blue-500 px-4 py-2 mb-3"
              />
              <div className="space-x-2">
                <button className="bg-gray-200 border border-gray-400 px-4 py-1 text-sm">
                  Google Search
                </button>
                <button className="bg-gray-200 border border-gray-400 px-4 py-1 text-sm">
                  I'm Feeling Lucky
                </button>
              </div>
            </div>
            <div className="mt-8 text-xs text-blue-600 underline">Advanced Search</div>
          </div>
        );

      case 'yahoo-1996':
        return (
          <div className="bg-white">
            <div className="bg-purple-700 text-white p-4 text-center">
              <div className="text-5xl font-bold" style={{ fontFamily: 'Arial Black' }}>
                Yahoo!
              </div>
              <div className="text-sm">Directory of the World Wide Web</div>
            </div>
            <div className="p-6 grid grid-cols-3 gap-4 text-sm">
              <div className="space-y-2">
                <div className="font-bold text-purple-700">• Arts & Humanities</div>
                <div className="font-bold text-purple-700">• Business & Economy</div>
                <div className="font-bold text-purple-700">• Computers & Internet</div>
              </div>
              <div className="space-y-2">
                <div className="font-bold text-purple-700">• Education</div>
                <div className="font-bold text-purple-700">• Entertainment</div>
                <div className="font-bold text-purple-700">• Government</div>
              </div>
              <div className="space-y-2">
                <div className="font-bold text-purple-700">• Health</div>
                <div className="font-bold text-purple-700">• News & Media</div>
                <div className="font-bold text-purple-700">• Recreation & Sports</div>
              </div>
            </div>
          </div>
        );

      case 'myspace-2003':
        return (
          <div className="bg-gradient-to-br from-blue-400 to-blue-600">
            <div className="bg-white/10 backdrop-blur p-4 text-white">
              <div className="text-4xl font-bold mb-2">MySpace</div>
              <div className="text-sm">A place for friends</div>
            </div>
            <div className="p-6 bg-white m-4 rounded shadow-lg">
              <div className="flex gap-4">
                <div className="w-32 h-32 bg-gray-300 flex items-center justify-center text-gray-600">
                  Profile Photo
                </div>
                <div className="flex-1">
                  <div className="text-2xl font-bold text-blue-600">Welcome to MySpace!</div>
                  <div className="text-sm text-gray-600 mt-2">
                    Customize your profile with HTML, add music, and connect with friends.
                  </div>
                  <div className="mt-4 space-x-2">
                    <button className="bg-blue-500 text-white px-4 py-1 text-sm rounded">
                      Add Friend
                    </button>
                    <button className="bg-gray-200 px-4 py-1 text-sm rounded">Send Message</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="bg-gray-100 p-8 text-center">
            <div className="text-6xl mb-4">🌐</div>
            <div className="text-2xl font-bold text-gray-700 mb-2">{site.name}</div>
            <div className="text-gray-600 max-w-md mx-auto">{site.description}</div>
            <div className="mt-6 text-sm text-gray-500">
              Original website layout from {site.year}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900 text-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-800 to-indigo-800 px-6 py-4 border-b-2 border-blue-500">
        <div className="flex items-center gap-3">
          <div className="text-3xl">🌍</div>
          <div>
            <h1 className="text-xl font-bold">Internet Time Capsule</h1>
            <p className="text-sm text-blue-200">
              Browse archived websites from {currentEra.year} and earlier
            </p>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-slate-800 px-6 py-4 border-b-2 border-slate-600">
        <div className="flex gap-4 items-center">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search historical websites..."
            className="flex-1 px-4 py-2 bg-slate-700 border-2 border-slate-600 rounded focus:border-blue-500 focus:outline-none"
          />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 bg-slate-700 border-2 border-slate-600 rounded focus:border-blue-500 focus:outline-none"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto">
        {selectedSite ? (
          /* Website Preview */
          <div className="h-full flex flex-col">
            <div className="bg-slate-800 px-6 py-3 border-b-2 border-slate-600 flex items-center justify-between">
              <div>
                <div className="font-bold">{selectedSite.name}</div>
                <div className="text-xs text-slate-400">{selectedSite.category} - {selectedSite.year}</div>
              </div>
              <button
                onClick={() => setSelectedSite(null)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded font-semibold text-sm"
              >
                Back to Archive
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {renderWebsitePreview(selectedSite)}
            </div>
          </div>
        ) : (
          /* Site Grid */
          <div className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="text-sm text-slate-300">
                Found {filteredSites.length} websites from {currentEra.name} era
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {filteredSites.map((site) => (
                <button
                  key={site.url}
                  onClick={() => setSelectedSite(site)}
                  className="text-left p-4 bg-slate-800 rounded-lg border-2 border-slate-600 hover:border-blue-400 hover:bg-slate-700 transition-all"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="text-lg font-bold">{site.name}</div>
                    <div className="text-sm text-blue-300">{site.year}</div>
                  </div>
                  <div className="text-xs text-slate-400 mb-2">{site.category}</div>
                  <div className="text-sm text-slate-300">{site.description}</div>
                  <div className="mt-3 text-xs text-blue-400 font-semibold">
                    View Archive →
                  </div>
                </button>
              ))}
            </div>

            {filteredSites.length === 0 && (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📭</div>
                <div className="text-xl text-slate-400">No websites found for this era</div>
                <div className="text-sm text-slate-500 mt-2">
                  Try changing the time period or search criteria
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default InternetTimeCapsule;
