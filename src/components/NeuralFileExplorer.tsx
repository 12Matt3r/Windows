import { useState, useEffect } from 'react';

interface FileItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  size: string;
  modified: Date;
  category: string;
  tags: string[];
  preview?: string;
  semanticScore?: number;
}

const NeuralFileExplorer = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'list' | 'grid' | 'timeline'>('grid');
  const [isIndexing, setIsIndexing] = useState(false);

  // Sample file database with semantic metadata
  const [files, setFiles] = useState<FileItem[]>([
    {
      id: '1',
      name: 'Vacation Photos 2024',
      type: 'folder',
      size: '1.2 GB',
      modified: new Date('2024-07-15'),
      category: 'Media',
      tags: ['photos', 'travel', 'summer', 'vacation'],
      preview: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    },
    {
      id: '2',
      name: 'Project Proposal.docx',
      type: 'file',
      size: '245 KB',
      modified: new Date('2024-10-28'),
      category: 'Documents',
      tags: ['work', 'proposal', 'business', 'important'],
      preview: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    },
    {
      id: '3',
      name: 'Game ROMs',
      type: 'folder',
      size: '850 MB',
      modified: new Date('2024-09-12'),
      category: 'Games',
      tags: ['games', 'retro', 'emulator', 'roms'],
      preview: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    },
    {
      id: '4',
      name: 'Budget_2024.xlsx',
      type: 'file',
      size: '98 KB',
      modified: new Date('2024-11-01'),
      category: 'Documents',
      tags: ['finance', 'budget', 'spreadsheet', 'important'],
      preview: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    },
    {
      id: '5',
      name: 'Music Collection',
      type: 'folder',
      size: '3.4 GB',
      modified: new Date('2024-08-20'),
      category: 'Media',
      tags: ['music', 'audio', 'mp3', 'collection'],
      preview: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    },
    {
      id: '6',
      name: 'Website_Backup.zip',
      type: 'file',
      size: '512 MB',
      modified: new Date('2024-10-15'),
      category: 'Archives',
      tags: ['backup', 'website', 'archive', 'important'],
      preview: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
    },
    {
      id: '7',
      name: 'Meeting_Notes.txt',
      type: 'file',
      size: '12 KB',
      modified: new Date('2024-11-03'),
      category: 'Documents',
      tags: ['notes', 'meeting', 'work', 'recent'],
      preview: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
    },
    {
      id: '8',
      name: 'Downloads',
      type: 'folder',
      size: '2.1 GB',
      modified: new Date('2024-11-04'),
      category: 'System',
      tags: ['downloads', 'temporary', 'misc'],
      preview: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
    },
  ]);

  const categories = ['all', 'Media', 'Documents', 'Games', 'Archives', 'System'];

  // Semantic search algorithm
  const semanticSearch = (query: string, items: FileItem[]): FileItem[] => {
    if (!query.trim()) return items;

    const searchTerms = query.toLowerCase().split(' ');
    
    return items
      .map((item) => {
        let score = 0;
        const searchableText = `${item.name} ${item.category} ${item.tags.join(' ')}`.toLowerCase();

        // Calculate relevance score
        searchTerms.forEach((term) => {
          // Exact name match - highest score
          if (item.name.toLowerCase().includes(term)) score += 10;
          // Tag match - high score
          if (item.tags.some((tag) => tag.includes(term))) score += 5;
          // Category match - medium score
          if (item.category.toLowerCase().includes(term)) score += 3;
          // Partial match - low score
          if (searchableText.includes(term)) score += 1;
        });

        // Recency boost
        const daysOld = (Date.now() - item.modified.getTime()) / (1000 * 60 * 60 * 24);
        if (daysOld < 7) score += 2;
        if (daysOld < 30) score += 1;

        return { ...item, semanticScore: score };
      })
      .filter((item) => (item.semanticScore || 0) > 0)
      .sort((a, b) => (b.semanticScore || 0) - (a.semanticScore || 0));
  };

  const filteredFiles = semanticSearch(
    searchQuery,
    selectedCategory === 'all'
      ? files
      : files.filter((f) => f.category === selectedCategory)
  );

  const handleReindex = () => {
    setIsIndexing(true);
    setTimeout(() => {
      setIsIndexing(false);
    }, 2000);
  };

  return (
    <div className="flex h-full bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r-2 border-indigo-200 p-4">
        <div className="mb-6">
          <div className="font-bold text-indigo-900 mb-2">Neural File OS</div>
          <div className="text-xs text-gray-600">AI-Powered File System</div>
        </div>

        {/* Categories */}
        <div className="mb-6">
          <div className="text-xs font-bold text-gray-700 mb-2">CATEGORIES</div>
          <div className="space-y-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`w-full text-left px-3 py-2 rounded text-sm ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white'
                    : 'hover:bg-indigo-50 text-gray-700'
                }`}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
                {cat !== 'all' && (
                  <span className="float-right text-xs opacity-70">
                    {files.filter((f) => f.category === cat).length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Smart Features */}
        <div className="border-t-2 border-gray-200 pt-4">
          <div className="text-xs font-bold text-gray-700 mb-2">SMART FEATURES</div>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2 text-green-600">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              Semantic Index Active
            </div>
            <div className="flex items-center gap-2 text-blue-600">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              Auto-categorization On
            </div>
            <div className="flex items-center gap-2 text-purple-600">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              Duplicate Detection
            </div>
          </div>
          <button
            onClick={handleReindex}
            disabled={isIndexing}
            className="mt-3 w-full px-3 py-2 bg-indigo-600 text-white rounded text-xs hover:bg-indigo-700 disabled:opacity-50"
          >
            {isIndexing ? 'Reindexing...' : 'Reindex Files'}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Search and Controls */}
        <div className="bg-white border-b-2 border-indigo-200 p-4">
          <div className="flex gap-3 mb-3">
            <div className="flex-1 relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search with natural language... (e.g., 'recent work documents', 'photos from summer')"
                className="w-full px-4 py-2 border-2 border-indigo-300 rounded-lg focus:border-indigo-500 focus:outline-none"
              />
              {searchQuery && (
                <div className="absolute right-3 top-2 text-xs text-indigo-600">
                  {filteredFiles.length} results
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-2 rounded ${
                  viewMode === 'grid' ? 'bg-indigo-600 text-white' : 'bg-gray-200'
                }`}
              >
                Grid
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-2 rounded ${
                  viewMode === 'list' ? 'bg-indigo-600 text-white' : 'bg-gray-200'
                }`}
              >
                List
              </button>
              <button
                onClick={() => setViewMode('timeline')}
                className={`px-3 py-2 rounded ${
                  viewMode === 'timeline' ? 'bg-indigo-600 text-white' : 'bg-gray-200'
                }`}
              >
                Timeline
              </button>
            </div>
          </div>

          {/* Smart Suggestions */}
          {!searchQuery && (
            <div className="flex gap-2 flex-wrap">
              <div className="text-xs text-gray-600">Quick search:</div>
              {['recent files', 'important docs', 'media files', 'work projects'].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => setSearchQuery(suggestion)}
                  className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs hover:bg-indigo-200"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* File Display */}
        <div className="flex-1 overflow-y-auto p-6">
          {viewMode === 'grid' && (
            <div className="grid grid-cols-4 gap-4">
              {filteredFiles.map((file) => (
                <div
                  key={file.id}
                  className="bg-white border-2 border-indigo-200 rounded-lg p-4 hover:border-indigo-500 cursor-pointer transition-all hover:shadow-lg group"
                >
                  <div
                    className="w-full h-32 rounded mb-3"
                    style={{ background: file.preview }}
                  >
                    {file.semanticScore && (
                      <div className="bg-green-500 text-white text-xs px-2 py-1 rounded m-2 inline-block">
                        {Math.round(file.semanticScore * 10)}% match
                      </div>
                    )}
                  </div>
                  <div className="font-semibold text-sm mb-1 truncate">{file.name}</div>
                  <div className="text-xs text-gray-600">
                    {file.size} • {file.modified.toLocaleDateString()}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {file.tags.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {viewMode === 'list' && (
            <div className="space-y-2">
              {filteredFiles.map((file) => (
                <div
                  key={file.id}
                  className="bg-white border-2 border-indigo-200 rounded-lg p-3 hover:border-indigo-500 cursor-pointer transition-all flex items-center gap-4"
                >
                  <div
                    className="w-12 h-12 rounded"
                    style={{ background: file.preview }}
                  ></div>
                  <div className="flex-1">
                    <div className="font-semibold">{file.name}</div>
                    <div className="text-xs text-gray-600">
                      {file.category} • {file.size} • {file.modified.toLocaleDateString()}
                    </div>
                  </div>
                  {file.semanticScore && (
                    <div className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded">
                      {Math.round(file.semanticScore * 10)}% relevant
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {viewMode === 'timeline' && (
            <div className="space-y-6">
              <div>
                <div className="text-sm font-bold text-gray-700 mb-3">Today</div>
                {filteredFiles
                  .filter((f) => {
                    const days = (Date.now() - f.modified.getTime()) / (1000 * 60 * 60 * 24);
                    return days < 1;
                  })
                  .map((file) => (
                    <div
                      key={file.id}
                      className="bg-white border-2 border-indigo-200 rounded-lg p-3 mb-2 hover:border-indigo-500 cursor-pointer"
                    >
                      {file.name}
                    </div>
                  ))}
              </div>
              <div>
                <div className="text-sm font-bold text-gray-700 mb-3">This Week</div>
                {filteredFiles
                  .filter((f) => {
                    const days = (Date.now() - f.modified.getTime()) / (1000 * 60 * 60 * 24);
                    return days >= 1 && days < 7;
                  })
                  .map((file) => (
                    <div
                      key={file.id}
                      className="bg-white border-2 border-indigo-200 rounded-lg p-3 mb-2 hover:border-indigo-500 cursor-pointer"
                    >
                      {file.name}
                    </div>
                  ))}
              </div>
              <div>
                <div className="text-sm font-bold text-gray-700 mb-3">Earlier</div>
                {filteredFiles
                  .filter((f) => {
                    const days = (Date.now() - f.modified.getTime()) / (1000 * 60 * 60 * 24);
                    return days >= 7;
                  })
                  .map((file) => (
                    <div
                      key={file.id}
                      className="bg-white border-2 border-indigo-200 rounded-lg p-3 mb-2 hover:border-indigo-500 cursor-pointer"
                    >
                      {file.name}
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NeuralFileExplorer;
