import React, { useState, useEffect } from 'react';
import { useThemeStore } from '../../store/themeStore';
import { Search, Filter, Calendar, FileText, Image, Music, Video, Clock, Star, X, ChevronDown, ChevronUp } from 'lucide-react';

interface SearchResult {
  id: string;
  name: string;
  type: 'file' | 'folder' | 'document' | 'image' | 'music' | 'video';
  path: string;
  snippet: string;
  score: number;
  modified: string;
  tags: string[];
  preview?: string;
}

interface SearchFilters {
  type: 'all' | 'files' | 'folders' | 'documents' | 'images' | 'music' | 'videos';
  dateRange: 'all' | 'today' | 'week' | 'month' | 'year';
  size: 'all' | 'small' | 'medium' | 'large';
  tags: string[];
  location: string;
}

interface SearchSuggestion {
  text: string;
  type: 'recent' | 'popular' | 'ai';
  icon: React.ReactNode;
}

const AdvancedSearch: React.FC = () => {
  const { theme } = useThemeStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({
    type: 'all',
    dateRange: 'all',
    size: 'all',
    tags: [],
    location: 'all'
  });
  const [showFilters, setShowFilters] = useState(false);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'relevance' | 'date' | 'name' | 'size'>('relevance');

  // Mock search suggestions
  useEffect(() => {
    const mockSuggestions: SearchSuggestion[] = [
      { text: 'project proposal', type: 'recent', icon: <FileText className="w-4 h-4" /> },
      { text: 'vacation photos', type: 'recent', icon: <Image className="w-4 h-4" /> },
      { text: 'budget analysis', type: 'popular', icon: <FileText className="w-4 h-4" /> },
      { text: 'meeting notes', type: 'recent', icon: <FileText className="w-4 h-4" /> },
      { text: 'tax documents', type: 'ai', icon: <FileText className="w-4 h-4" /> }
    ];
    setSuggestions(mockSuggestions);

    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);

  // Mock search results
  const performSearch = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    
    // Simulate search delay
    await new Promise(resolve => setTimeout(resolve, 800));

    const mockResults: SearchResult[] = [
      {
        id: '1',
        name: 'Project_Proposal_Final.docx',
        type: 'document',
        path: '/Documents/Work/Project_Proposal_Final.docx',
        snippet: 'This proposal outlines the strategic initiatives for Q1 2025, including budget allocation, timeline milestones, and expected outcomes...',
        score: 95,
        modified: '2025-11-30',
        tags: ['work', 'proposal', 'important', 'q1-2025'],
        preview: 'Main project proposal with strategic initiatives and budget details'
      },
      {
        id: '2',
        name: 'Budget_Analysis_Spreadsheet.xlsx',
        type: 'document',
        path: '/Documents/Work/Budget_Analysis_Spreadsheet.xlsx',
        snippet: 'Comprehensive budget analysis showing revenue projections, expense breakdowns, and profit margins for the upcoming fiscal year...',
        score: 88,
        modified: '2025-11-29',
        tags: ['budget', 'analysis', 'financial'],
        preview: 'Financial analysis with revenue projections and expense tracking'
      },
      {
        id: '3',
        name: 'Team_Meeting_Notes_1129.txt',
        type: 'document',
        path: '/Documents/Work/Team_Meeting_Notes_1129.txt',
        snippet: 'Meeting discussion: Project timeline review, resource allocation, and upcoming deliverables. Action items assigned to team members...',
        score: 82,
        modified: '2025-11-29',
        tags: ['meeting', 'notes', 'team', 'action-items'],
        preview: 'Weekly team meeting notes with action items and deliverables'
      },
      {
        id: '4',
        name: 'beach_sunset_vacation.jpg',
        type: 'image',
        path: '/Pictures/Vacation_Photos/beach_sunset_vacation.jpg',
        snippet: 'Beautiful sunset beach scene from Hawaii vacation 2025. Location: Waikiki Beach, captured at golden hour...',
        score: 76,
        modified: '2025-11-25',
        tags: ['vacation', 'beach', 'sunset', 'hawaii'],
        preview: 'High-resolution sunset beach photo from Hawaii'
      },
      {
        id: '5',
        name: 'Weekly_Report_Compilation.mp4',
        type: 'video',
        path: '/Videos/Reports/Weekly_Report_Compilation.mp4',
        snippet: 'Weekly progress report compilation video covering key achievements, challenges, and next week\'s objectives...',
        score: 71,
        modified: '2025-11-28',
        tags: ['report', 'weekly', 'progress', 'video'],
        preview: 'MP4 video file containing weekly progress updates'
      }
    ];

    // Apply filters
    let filteredResults = mockResults.filter(result => {
      // Text match
      const matchesQuery = result.name.toLowerCase().includes(query.toLowerCase()) ||
                          result.snippet.toLowerCase().includes(query.toLowerCase()) ||
                          result.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()));

      if (!matchesQuery) return false;

      // Type filter
      if (filters.type !== 'all') {
        const typeMap = {
          'files': ['document', 'image', 'music', 'video'],
          'folders': ['folder'],
          'documents': ['document'],
          'images': ['image'],
          'music': ['music'],
          'videos': ['video']
        };
        if (!typeMap[filters.type].includes(result.type)) return false;
      }

      // Date range filter
      if (filters.dateRange !== 'all') {
        const modifiedDate = new Date(result.modified);
        const now = new Date();
        const daysDiff = Math.floor((now.getTime() - modifiedDate.getTime()) / (1000 * 60 * 60 * 24));
        
        const dateLimits = {
          'today': 1,
          'week': 7,
          'month': 30,
          'year': 365
        };
        
        if (daysDiff > dateLimits[filters.dateRange as keyof typeof dateLimits]) return false;
      }

      // Tags filter
      if (filters.tags.length > 0) {
        const hasMatchingTag = filters.tags.some(tag => 
          result.tags.some(resultTag => 
            resultTag.toLowerCase().includes(tag.toLowerCase())
          )
        );
        if (!hasMatchingTag) return false;
      }

      // Location filter
      if (filters.location !== 'all' && !result.path.toLowerCase().includes(filters.location.toLowerCase())) {
        return false;
      }

      return true;
    });

    // Sort results
    filteredResults.sort((a, b) => {
      switch (sortBy) {
        case 'relevance': return b.score - a.score;
        case 'date': return new Date(b.modified).getTime() - new Date(a.modified).getTime();
        case 'name': return a.name.localeCompare(b.name);
        case 'size': return 0; // Size sorting would need size data
        default: return 0;
      }
    });

    setSearchResults(filteredResults);
    setIsSearching(false);

    // Add to recent searches
    if (!recentSearches.includes(query)) {
      const newRecent = [query, ...recentSearches.slice(0, 9)];
      setRecentSearches(newRecent);
      localStorage.setItem('recentSearches', JSON.stringify(newRecent));
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    performSearch(query);
  };

  const clearFilters = () => {
    setFilters({
      type: 'all',
      dateRange: 'all',
      size: 'all',
      tags: [],
      location: 'all'
    });
    if (searchQuery) {
      performSearch(searchQuery);
    }
  };

  const getResultIcon = (type: string) => {
    switch (type) {
      case 'document': return <FileText className="w-5 h-5 text-blue-500" />;
      case 'image': return <Image className="w-5 h-5 text-green-500" />;
      case 'music': return <Music className="w-5 h-5 text-purple-500" />;
      case 'video': return <Video className="w-5 h-5 text-red-500" />;
      case 'folder': return <Search className="w-5 h-5 text-yellow-500" />;
      default: return <FileText className="w-5 h-5 text-gray-500" />;
    }
  };

  const highlightText = (text: string, query: string) => {
    if (!query) return text;
    
    const regex = new RegExp(`(${query})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, index) => 
      regex.test(part) ? 
        <mark key={index} className="bg-yellow-200 dark:bg-yellow-800">{part}</mark> : 
        part
    );
  };

  return (
    <div className={`fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4`}>
      <div className={`${theme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'} 
                      border rounded-lg max-w-6xl w-full max-h-[90vh] overflow-hidden`}>
        
        {/* Header */}
        <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'} 
                        border-b p-4`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Search className="w-6 h-6 text-blue-500" />
              <h2 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Advanced Search
              </h2>
            </div>
            <button
              onClick={() => window.close()}
              className="p-1 hover:bg-gray-600 rounded"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch(searchQuery)}
                  placeholder="Search files, folders, and content..."
                  className={`w-full pl-10 pr-4 py-3 border rounded-lg ${
                    theme === 'dark' 
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  }`}
                />
                {isSearching && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <div className="animate-spin w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full" />
                  </div>
                )}
              </div>
              
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-4 py-3 border rounded-lg ${
                  showFilters ? 'bg-blue-600 text-white border-blue-600' : 
                  theme === 'dark' 
                    ? 'bg-gray-700 border-gray-600 text-white hover:bg-gray-600' 
                    : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Filter className="w-4 h-4" />
                Filters
                {showFilters ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className={`p-4 border-b ${theme === 'dark' ? 'border-gray-700' : 'border-gray-300'}`}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Type
                </label>
                <select
                  value={filters.type}
                  onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value as any }))}
                  className={`w-full px-3 py-2 border rounded ${
                    theme === 'dark' 
                      ? 'bg-gray-800 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="all">All Types</option>
                  <option value="files">Files</option>
                  <option value="folders">Folders</option>
                  <option value="documents">Documents</option>
                  <option value="images">Images</option>
                  <option value="music">Music</option>
                  <option value="videos">Videos</option>
                </select>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Date Range
                </label>
                <select
                  value={filters.dateRange}
                  onChange={(e) => setFilters(prev => ({ ...prev, dateRange: e.target.value as any }))}
                  className={`w-full px-3 py-2 border rounded ${
                    theme === 'dark' 
                      ? 'bg-gray-800 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                  <option value="year">This Year</option>
                </select>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Size
                </label>
                <select
                  value={filters.size}
                  onChange={(e) => setFilters(prev => ({ ...prev, size: e.target.value as any }))}
                  className={`w-full px-3 py-2 border rounded ${
                    theme === 'dark' 
                      ? 'bg-gray-800 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="all">All Sizes</option>
                  <option value="small">Small (&lt; 1MB)</option>
                  <option value="medium">Medium (1-100MB)</option>
                  <option value="large">Large (&gt; 100MB)</option>
                </select>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Sort By
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className={`w-full px-3 py-2 border rounded ${
                    theme === 'dark' 
                      ? 'bg-gray-800 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="relevance">Relevance</option>
                  <option value="date">Date Modified</option>
                  <option value="name">Name</option>
                  <option value="size">File Size</option>
                </select>
              </div>
            </div>

            <div className="flex justify-between items-center mt-4">
              <button
                onClick={clearFilters}
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                Clear All Filters
              </button>
              <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                {searchResults.length} results found
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto max-h-[calc(90vh-200px)]">
          {!searchQuery && (
            <div className="p-8">
              {/* Search Suggestions */}
              <div className="mb-8">
                <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Quick Suggestions
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSearch(suggestion.text)}
                      className={`flex items-center gap-3 p-3 rounded border text-left transition-colors ${
                        theme === 'dark' 
                          ? 'bg-gray-800 border-gray-700 hover:bg-gray-700' 
                          : 'bg-white border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        {suggestion.icon}
                      </div>
                      <span className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>
                        {suggestion.text}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded ${
                        suggestion.type === 'recent' ? 'bg-blue-100 text-blue-700' :
                        suggestion.type === 'popular' ? 'bg-green-100 text-green-700' :
                        'bg-purple-100 text-purple-700'
                      }`}>
                        {suggestion.type}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Recent Searches */}
              {recentSearches.length > 0 && (
                <div>
                  <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    Recent Searches
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((search, index) => (
                      <button
                        key={index}
                        onClick={() => handleSearch(search)}
                        className={`flex items-center gap-2 px-3 py-2 rounded border text-sm transition-colors ${
                          theme === 'dark' 
                            ? 'bg-gray-800 border-gray-700 hover:bg-gray-700 text-white' 
                            : 'bg-white border-gray-300 hover:bg-gray-50 text-gray-900'
                        }`}
                      >
                        <Clock className="w-4 h-4" />
                        {search}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {searchQuery && (
            <div className="p-4">
              {isSearching ? (
                <div className="text-center py-12">
                  <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4" />
                  <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Searching for "{searchQuery}"...
                  </p>
                </div>
              ) : searchResults.length === 0 ? (
                <div className="text-center py-12">
                  <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className={`text-lg font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} mb-2`}>
                    No results found
                  </h3>
                  <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} mb-4`}>
                    Try adjusting your search terms or filters
                  </p>
                  <button
                    onClick={clearFilters}
                    className="text-blue-600 hover:text-blue-700 text-sm"
                  >
                    Clear all filters
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {searchResults.map(result => (
                    <div
                      key={result.id}
                      className={`p-4 rounded border cursor-pointer transition-colors ${
                        theme === 'dark' 
                          ? 'bg-gray-800 border-gray-700 hover:bg-gray-750' 
                          : 'bg-white border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-3">
                          {getResultIcon(result.type)}
                          <div>
                            <h4 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                              {highlightText(result.name, searchQuery)}
                            </h4>
                            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                              {result.path}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm">
                          <div className={`flex items-center gap-1 ${getResultScoreColor(result.score)}`}>
                            <Star className="w-4 h-4" />
                            <span>{result.score}%</span>
                          </div>
                          <div className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            {result.modified}
                          </div>
                        </div>
                      </div>
                      
                      <p className={`text-sm mb-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        {highlightText(result.snippet, searchQuery)}
                      </p>
                      
                      {result.preview && (
                        <p className={`text-xs mb-2 italic ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          {result.preview}
                        </p>
                      )}
                      
                      <div className="flex flex-wrap gap-1">
                        {result.tags.map(tag => (
                          <span
                            key={tag}
                            className={`px-2 py-1 text-xs rounded ${
                              theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const getResultScoreColor = (score: number) => {
  if (score >= 90) return 'text-green-500';
  if (score >= 70) return 'text-yellow-500';
  return 'text-orange-500';
};

export default AdvancedSearch;