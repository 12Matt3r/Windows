import { useState, useEffect } from 'react';
import { Home, RefreshCw, X, Search, Star, Settings, ChevronLeft, ChevronRight } from 'lucide-react';
import { dialupEngine } from '../engine/DialupEngine';
import DeadInternet3D from './DeadInternet3D';

interface Website {
  url: string;
  title: string;
  content: JSX.Element;
}

const InternetExplorer = () => {
  const [currentUrl, setCurrentUrl] = useState('about:blank');
  const [urlInput, setUrlInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<string[]>(['about:blank']);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [isOnline, setIsOnline] = useState(false);

  // Monitor dial-up connection status
  useEffect(() => {
    const unsubscribe = dialupEngine.onStatusChange((status) => {
      setIsOnline(status.isConnected);
    });

    // Check initial status
    setIsOnline(dialupEngine.getStatus().isConnected);

    return () => unsubscribe();
  }, []);

  const websites: Record<string, Website> = {
    'about:blank': {
      url: 'about:blank',
      title: 'Blank Page',
      content: <div className="p-8 text-center text-gray-400">about:blank</div>,
    },
    'dead-internet://exploration.3d': {
      url: 'dead-internet://exploration.3d',
      title: 'Dead Internet 3D Exploration',
      content: <DeadInternet3D />,
    },
    'google.com': {
      url: 'google.com',
      title: 'Google',
      content: <GoogleHomepage onSearch={handleSearch} />,
    },
    'yahoo.com': {
      url: 'yahoo.com',
      title: 'Yahoo!',
      content: <YahooHomepage />,
    },
    'geocities.com/mypage': {
      url: 'geocities.com/mypage',
      title: 'Welcome to My Homepage!',
      content: <GeocitiesPage />,
    },
    'altavista.com': {
      url: 'altavista.com',
      title: 'AltaVista - Search Engine',
      content: <AltaVistaPage onSearch={handleSearch} />,
    },
  };

  function handleSearch(query: string) {
    console.log('Search query:', query);
    // In a real implementation, this would navigate to search results
  }

  const navigateTo = (url: string) => {
    if (!isOnline && url !== 'about:blank') {
      alert('You need to be connected to the internet to view this page.\n\nPlease use Dial-Up Networking to connect first.');
      return;
    }

    setLoading(true);
    
    // Simulate loading delay (dial-up speed)
    setTimeout(() => {
      setCurrentUrl(url);
      setUrlInput(url);
      setLoading(false);
      
      // Update history
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(url);
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
    }, Math.random() * 1500 + 500); // 0.5-2 second loading
  };

  const goBack = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setCurrentUrl(history[newIndex]);
      setUrlInput(history[newIndex]);
    }
  };

  const goForward = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setCurrentUrl(history[newIndex]);
      setUrlInput(history[newIndex]);
    }
  };

  const refresh = () => {
    navigateTo(currentUrl);
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (urlInput.trim()) {
      navigateTo(urlInput.trim());
    }
  };

  const currentSite = websites[currentUrl] || websites['about:blank'];

  return (
    <div className="h-full flex flex-col bg-white">
      {/* IE6-style Title Bar (built-in) */}
      
      {/* Menu Bar */}
      <div className="bg-gray-100 border-b border-gray-300 px-2 py-1 text-xs flex gap-4">
        <span className="hover:bg-blue-100 px-2 py-1 cursor-pointer">File</span>
        <span className="hover:bg-blue-100 px-2 py-1 cursor-pointer">Edit</span>
        <span className="hover:bg-blue-100 px-2 py-1 cursor-pointer">View</span>
        <span className="hover:bg-blue-100 px-2 py-1 cursor-pointer">Favorites</span>
        <span className="hover:bg-blue-100 px-2 py-1 cursor-pointer">Tools</span>
        <span className="hover:bg-blue-100 px-2 py-1 cursor-pointer">Help</span>
      </div>

      {/* Toolbar */}
      <div className="bg-gray-100 border-b border-gray-300 p-2 flex items-center gap-2">
        <button
          onClick={goBack}
          disabled={historyIndex === 0}
          className="p-1 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed border border-gray-400"
          title="Back"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          onClick={goForward}
          disabled={historyIndex >= history.length - 1}
          className="p-1 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed border border-gray-400"
          title="Forward"
        >
          <ChevronRight size={20} />
        </button>
        <button
          onClick={refresh}
          className="p-1 hover:bg-gray-200 border border-gray-400"
          title="Refresh"
        >
          <RefreshCw size={16} />
        </button>
        <button
          onClick={() => navigateTo('about:blank')}
          className="p-1 hover:bg-gray-200 border border-gray-400"
          title="Home"
        >
          <Home size={16} />
        </button>
        
        <div className="h-6 w-px bg-gray-400 mx-1"></div>

        <button className="p-1 hover:bg-gray-200 border border-gray-400" title="Favorites">
          <Star size={16} />
        </button>
      </div>

      {/* Address Bar */}
      <div className="bg-gray-100 border-b border-gray-300 p-2 flex items-center gap-2">
        <span className="text-xs text-gray-700 font-semibold">Address</span>
        <form onSubmit={handleUrlSubmit} className="flex-1 flex gap-2">
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className="flex-1 px-2 py-1 border-2 border-gray-400 text-sm"
            placeholder="Enter web address"
          />
          <button
            type="submit"
            className="px-3 py-1 bg-gray-200 hover:bg-gray-300 border border-gray-400 text-xs font-bold"
          >
            Go
          </button>
        </form>
        
        {/* Online Status Indicator */}
        <div className={`text-xs px-2 py-1 rounded ${
          isOnline ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'
        }`}>
          {isOnline ? 'Online' : 'Offline'}
        </div>
      </div>

      {/* Quick Links Bar */}
      <div className="bg-blue-50 border-b border-gray-300 p-1 flex items-center gap-2 overflow-x-auto text-xs">
        <span className="text-gray-700 font-semibold whitespace-nowrap">Links:</span>
        <button 
          onClick={() => navigateTo('dead-internet://exploration.3d')} 
          className="px-2 py-1 hover:bg-purple-100 bg-purple-50 border border-purple-300 whitespace-nowrap font-semibold text-purple-700"
          title="Explore the abandoned digital landscape"
        >
          🕳️ Dead Internet 3D
        </button>
        <button onClick={() => navigateTo('google.com')} className="px-2 py-1 hover:bg-blue-100 whitespace-nowrap">
          Google
        </button>
        <button onClick={() => navigateTo('yahoo.com')} className="px-2 py-1 hover:bg-blue-100 whitespace-nowrap">
          Yahoo!
        </button>
        <button onClick={() => navigateTo('altavista.com')} className="px-2 py-1 hover:bg-blue-100 whitespace-nowrap">
          AltaVista
        </button>
        <button onClick={() => navigateTo('geocities.com/mypage')} className="px-2 py-1 hover:bg-blue-100 whitespace-nowrap">
          My Homepage
        </button>
      </div>

      {/* Browser Content */}
      <div className="flex-1 overflow-auto bg-white relative">
        {loading && (
          <div className="absolute inset-0 bg-white bg-opacity-90 flex items-center justify-center z-10">
            <div className="text-center">
              <RefreshCw size={48} className="animate-spin text-blue-600 mx-auto mb-2" />
              <p className="text-gray-700">Loading {currentUrl}...</p>
              <p className="text-xs text-gray-500 mt-1">Downloading at {dialupEngine.getStatus().speed}</p>
            </div>
          </div>
        )}
        
        {currentSite.content}
      </div>

      {/* Status Bar */}
      <div className="bg-gray-100 border-t border-gray-300 px-2 py-1 flex items-center justify-between text-xs">
        <span className="text-gray-700">{loading ? 'Opening page...' : 'Done'}</span>
        <div className="flex items-center gap-4">
          <span className="text-gray-600">Internet Zone</span>
          <span className="text-gray-600">|</span>
          <span className="text-gray-600">Protected Mode: Off</span>
        </div>
      </div>
    </div>
  );
};

// Classic Google Homepage (early 2000s style)
const GoogleHomepage = ({ onSearch }: { onSearch: (query: string) => void }) => {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="min-h-full bg-white flex flex-col items-center justify-center p-8">
      <img 
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 272 92'%3E%3Ctext x='10' y='70' font-family='Arial' font-size='70' font-weight='bold'%3E%3Ctspan fill='%234285F4'%3EG%3C/tspan%3E%3Ctspan fill='%23EA4335'%3Eo%3C/tspan%3E%3Ctspan fill='%23FBBC04'%3Eo%3C/tspan%3E%3Ctspan fill='%234285F4'%3Eg%3C/tspan%3E%3Ctspan fill='%2334A853'%3El%3C/tspan%3E%3Ctspan fill='%23EA4335'%3Ee%3C/tspan%3E%3C/text%3E%3C/svg%3E"
        alt="Google"
        className="w-64 mb-8"
      />
      
      {/* Featured: Dead Internet 3D Exploration */}
      <div className="mb-8 p-6 bg-gradient-to-r from-purple-900 via-black to-purple-900 border-2 border-purple-500 rounded-lg shadow-lg max-w-2xl">
        <div className="text-center text-white">
          <h2 className="text-2xl font-bold mb-2 flex items-center justify-center gap-2">
            🕳️ <span className="text-purple-300">FEATURED:</span> Dead Internet 3D Exploration
          </h2>
          <p className="text-purple-200 mb-4 text-sm">
            Journey into the abandoned digital wasteland of the Dead Internet - a mysterious 3D world where cyber remnants dwell
          </p>
          <button 
            onClick={() => window.location.href = '#dead-internet://exploration.3d'}
            className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded border border-purple-400 transition-all duration-200 hover:scale-105"
          >
            🕳️ Explore the Dead Internet Now
          </button>
        </div>
      </div>
      
      <form onSubmit={(e) => { e.preventDefault(); onSearch(searchQuery); }} className="w-full max-w-md">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-4 py-2 border-2 border-blue-400 text-lg mb-4"
          placeholder="Search the web"
        />
        <div className="flex gap-3 justify-center">
          <button type="submit" className="px-6 py-2 bg-gray-200 hover:bg-gray-300 border border-gray-400 font-semibold">
            Google Search
          </button>
          <button type="button" className="px-6 py-2 bg-gray-200 hover:bg-gray-300 border border-gray-400 font-semibold">
            I'm Feeling Lucky
          </button>
        </div>
      </form>

      <div className="mt-8 text-center text-sm text-blue-600">
        <a href="#" className="hover:underline">Advanced Search</a>
        {' | '}
        <a href="#" className="hover:underline">Preferences</a>
        {' | '}
        <a href="#" className="hover:underline">Language Tools</a>
      </div>
    </div>
  );
};

// Yahoo! Homepage (early 2000s style)
const YahooHomepage = () => {
  return (
    <div className="min-h-full bg-white">
      <div className="bg-purple-700 text-white p-4">
        <h1 className="text-4xl font-bold mb-2">Yahoo!</h1>
        <input
          type="text"
          className="w-full max-w-md px-3 py-2 text-black"
          placeholder="Search the Web"
        />
      </div>
      
      <div className="p-6 grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-4">
          <div className="border-2 border-gray-300 p-4">
            <h2 className="text-xl font-bold text-blue-700 mb-3">News Headlines</h2>
            <ul className="space-y-2 text-sm">
              <li className="text-blue-600 hover:underline cursor-pointer">Breaking: Internet Explorer 6 Released</li>
              <li className="text-blue-600 hover:underline cursor-pointer">New Windows XP Features Announced</li>
              <li className="text-blue-600 hover:underline cursor-pointer">Napster Files for Bankruptcy</li>
              <li className="text-blue-600 hover:underline cursor-pointer">Google Introduces New Search Algorithm</li>
            </ul>
          </div>
          
          <div className="border-2 border-gray-300 p-4">
            <h2 className="text-xl font-bold text-blue-700 mb-3">Featured Services</h2>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="text-blue-600 hover:underline cursor-pointer">Yahoo! Mail</div>
              <div className="text-blue-600 hover:underline cursor-pointer">Yahoo! Messenger</div>
              <div className="text-blue-600 hover:underline cursor-pointer">Yahoo! Groups</div>
              <div className="text-blue-600 hover:underline cursor-pointer">Yahoo! Games</div>
            </div>
          </div>
        </div>
        
        <div className="space-y-4">
          <div className="border-2 border-gray-300 p-4">
            <h3 className="font-bold text-blue-700 mb-2">Weather</h3>
            <p className="text-2xl">72°F</p>
            <p className="text-sm text-gray-600">Partly Cloudy</p>
          </div>
          
          <div className="border-2 border-gray-300 p-4">
            <h3 className="font-bold text-blue-700 mb-2">Stock Quotes</h3>
            <div className="text-sm space-y-1">
              <div>NASDAQ: 2,087</div>
              <div className="text-green-600">↑ +15.2</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Geocities Personal Page (late 90s/early 2000s style)
const GeocitiesPage = () => {
  return (
    <div className="min-h-full" style={{ 
      background: 'linear-gradient(45deg, #000080 0%, #4169E1 100%)',
      fontFamily: 'Comic Sans MS, cursive'
    }}>
      <div className="text-center py-8">
        <h1 className="text-5xl font-bold text-yellow-300 animate-pulse" style={{ textShadow: '2px 2px 4px #000' }}>
          Welcome to My Homepage!
        </h1>
        <div className="text-white text-xl mt-4 overflow-hidden whitespace-nowrap">
          <div className="inline-block animate-marquee">
            Under Construction! Come Back Soon!
          </div>
        </div>
      </div>
      
      <div className="max-w-4xl mx-auto p-6 bg-white bg-opacity-90 border-4 border-yellow-400">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-32 h-32 bg-gray-300 flex items-center justify-center border-2 border-black">
            <span className="text-4xl">👤</span>
          </div>
          <div>
            <h2 className="text-3xl font-bold text-red-600 mb-2">About Me</h2>
            <p className="text-lg">Hi! I'm a web enthusiast from the year 2001!</p>
            <p className="text-lg">This is my personal homepage on GeoCities.</p>
          </div>
        </div>

        <hr className="border-2 border-red-600 my-6" />

        <h3 className="text-2xl font-bold text-blue-600 mb-3">My Interests:</h3>
        <ul className="text-lg space-y-1 list-disc list-inside">
          <li>Playing NES and SNES games</li>
          <li>Chatting on IRC</li>
          <li>Downloading MP3s on Napster</li>
          <li>Building cool websites</li>
        </ul>

        <hr className="border-2 border-red-600 my-6" />

        <div className="text-center">
          <img 
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='88' height='31'%3E%3Crect fill='%23FF4500' width='88' height='31'/%3E%3Ctext x='44' y='20' font-family='Arial' font-size='12' fill='white' text-anchor='middle'%3EUNDER%3C/text%3E%3Ctext x='44' y='30' font-family='Arial' font-size='8' fill='white' text-anchor='middle'%3ECONSTRUCTION%3C/text%3E%3C/svg%3E"
            alt="Under Construction"
            className="inline-block animate-bounce"
          />
          <p className="mt-4 text-sm">
            <img 
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Ccircle cx='8' cy='8' r='7' fill='%23FFD700'/%3E%3C/svg%3E"
              alt="bullet"
              className="inline mr-2"
            />
            Visitor Count: 000042
          </p>
        </div>
      </div>
    </div>
  );
};

// AltaVista Search Page
const AltaVistaPage = ({ onSearch }: { onSearch: (query: string) => void }) => {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="min-h-full bg-white">
      <div className="bg-gradient-to-r from-blue-900 to-blue-700 text-white p-6">
        <h1 className="text-5xl font-bold mb-4">AltaVista</h1>
        <p className="text-lg mb-4">Search and ye shall find.</p>
        
        <form onSubmit={(e) => { e.preventDefault(); onSearch(searchQuery); }} className="flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 max-w-2xl px-4 py-2 text-black text-lg"
            placeholder="Enter search terms"
          />
          <button type="submit" className="px-8 py-2 bg-yellow-500 hover:bg-yellow-600 text-black font-bold">
            SEARCH
          </button>
        </form>
      </div>
      
      <div className="p-6">
        <div className="flex gap-6">
          <div className="flex-1">
            <h2 className="text-xl font-bold text-blue-700 mb-4">Categories</h2>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="text-blue-600 hover:underline cursor-pointer">Arts & Entertainment</div>
              <div className="text-blue-600 hover:underline cursor-pointer">Business & Finance</div>
              <div className="text-blue-600 hover:underline cursor-pointer">Computers & Internet</div>
              <div className="text-blue-600 hover:underline cursor-pointer">Games & Recreation</div>
              <div className="text-blue-600 hover:underline cursor-pointer">Health & Fitness</div>
              <div className="text-blue-600 hover:underline cursor-pointer">News & Media</div>
              <div className="text-blue-600 hover:underline cursor-pointer">Science & Technology</div>
              <div className="text-blue-600 hover:underline cursor-pointer">Sports & Recreation</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InternetExplorer;
