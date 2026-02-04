import React, { useState, useEffect } from 'react';
import { useThemeStore } from '../../store/themeStore';
import { Brain, Search, Folder, FileText, Image, Music, Video, Archive, Star, Clock, Tag, Filter, Sparkles } from 'lucide-react';

interface FileItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  path: string;
  size?: string;
  modified: string;
  tags: string[];
  description: string;
  aiCategory: string;
  importance: number;
  recentAccess: string;
  relatedFiles: string[];
}

interface OrganizationSuggestion {
  type: 'move' | 'tag' | 'delete' | 'favorite';
  fileId: string;
  confidence: number;
  reason: string;
  suggestedLocation?: string;
  suggestedTags?: string[];
}

const AIFileOrganizer: React.FC = () => {
  const { theme } = useThemeStore();
  const [files, setFiles] = useState<FileItem[]>([]);
  const [suggestions, setSuggestions] = useState<OrganizationSuggestion[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [filter, setFilter] = useState<'all' | 'documents' | 'images' | 'videos' | 'music' | 'archives' | 'recent'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'modified' | 'size' | 'importance'>('importance');

  // Mock file data - in real implementation this would connect to actual file system
  useEffect(() => {
    const mockFiles: FileItem[] = [
      {
        id: '1',
        name: 'Project_Proposal.docx',
        type: 'file',
        path: '/Documents/Work/Project_Proposal.docx',
        size: '2.4 MB',
        modified: '2025-11-30',
        tags: ['work', 'proposal', 'important'],
        description: 'Main project proposal document with budget and timeline',
        aiCategory: 'Work Document',
        importance: 9,
        recentAccess: '2025-12-01',
        relatedFiles: ['2', '3']
      },
      {
        id: '2',
        name: 'Budget_Analysis.xlsx',
        type: 'file',
        path: '/Documents/Work/Budget_Analysis.xlsx',
        size: '1.8 MB',
        modified: '2025-11-29',
        tags: ['work', 'budget', 'analysis'],
        description: 'Financial analysis and budget breakdown',
        aiCategory: 'Work Document',
        importance: 8,
        recentAccess: '2025-12-01',
        relatedFiles: ['1']
      },
      {
        id: '3',
        name: 'Team_Meeting_Notes.txt',
        type: 'file',
        path: '/Documents/Work/Team_Meeting_Notes.txt',
        size: '45 KB',
        modified: '2025-11-28',
        tags: ['meeting', 'notes', 'team'],
        description: 'Meeting notes from weekly team standup',
        aiCategory: 'Meeting Notes',
        importance: 6,
        recentAccess: '2025-11-30',
        relatedFiles: ['1']
      },
      {
        id: '4',
        name: 'Vacation_Photos',
        type: 'folder',
        path: '/Pictures/Vacation_Photos',
        modified: '2025-11-25',
        tags: ['vacation', 'photos', 'personal'],
        description: 'Photos from Hawaii vacation 2025',
        aiCategory: 'Personal Media',
        importance: 7,
        recentAccess: '2025-11-26',
        relatedFiles: ['5']
      },
      {
        id: '5',
        name: 'beach_sunset.jpg',
        type: 'file',
        path: '/Pictures/Vacation_Photos/beach_sunset.jpg',
        size: '3.2 MB',
        modified: '2025-11-25',
        tags: ['vacation', 'photo', 'sunset', 'beach'],
        description: 'Beautiful sunset beach photo from Hawaii',
        aiCategory: 'Personal Media',
        importance: 8,
        recentAccess: '2025-11-26',
        relatedFiles: ['4']
      },
      {
        id: '6',
        name: 'Music_Collection',
        type: 'folder',
        path: '/Music/Music_Collection',
        modified: '2025-11-20',
        tags: ['music', 'collection', 'personal'],
        description: 'Personal music collection and playlists',
        aiCategory: 'Entertainment',
        importance: 5,
        recentAccess: '2025-11-22',
        relatedFiles: []
      },
      {
        id: '7',
        name: 'game_saves',
        type: 'folder',
        path: '/Games/game_saves',
        modified: '2025-11-15',
        tags: ['gaming', 'saves', 'backup'],
        description: 'Game save files and backups',
        aiCategory: 'Gaming Data',
        importance: 4,
        recentAccess: '2025-11-30',
        relatedFiles: []
      },
      {
        id: '8',
        name: 'Work_Backup.zip',
        type: 'file',
        path: '/Backup/Work_Backup.zip',
        size: '156 MB',
        modified: '2025-11-10',
        tags: ['backup', 'work', 'important'],
        description: 'Compressed backup of work files',
        aiCategory: 'Backup',
        importance: 9,
        recentAccess: '2025-11-10',
        relatedFiles: ['1', '2']
      },
      {
        id: '9',
        name: 'Tax_Documents_2025',
        type: 'folder',
        path: '/Documents/Tax/Tax_Documents_2025',
        modified: '2025-11-01',
        tags: ['tax', 'documents', 'important', 'finance'],
        description: 'Tax documents for fiscal year 2025',
        aiCategory: 'Financial Documents',
        importance: 10,
        recentAccess: '2025-11-15',
        relatedFiles: []
      },
      {
        id: '10',
        name: 'recipe_collection.pdf',
        type: 'file',
        path: '/Documents/Personal/recipe_collection.pdf',
        size: '8.7 MB',
        modified: '2025-10-20',
        tags: ['recipes', 'cooking', 'personal'],
        description: 'Collection of favorite recipes and cooking tips',
        aiCategory: 'Personal Documents',
        importance: 6,
        recentAccess: '2025-11-20',
        relatedFiles: []
      }
    ];

    setFiles(mockFiles);
    generateAISuggestions(mockFiles);
  }, []);

  const generateAISuggestions = (fileList: FileItem[]) => {
    const aiSuggestions: OrganizationSuggestion[] = [];

    fileList.forEach(file => {
      // High importance files that should be backed up
      if (file.importance >= 8 && !file.tags.includes('backup')) {
        aiSuggestions.push({
          type: 'tag',
          fileId: file.id,
          confidence: 0.9,
          reason: 'High importance file should be tagged for backup',
          suggestedTags: [...file.tags, 'backup-needed']
        });
      }

      // Recently accessed files
      const daysSinceAccess = Math.floor((Date.now() - new Date(file.recentAccess).getTime()) / (1000 * 60 * 60 * 24));
      if (daysSinceAccess <= 3) {
        aiSuggestions.push({
          type: 'move',
          fileId: file.id,
          confidence: 0.8,
          reason: 'Recently accessed file might benefit from moving to quick access folder',
          suggestedLocation: '/Quick_Access'
        });
      }

      // Duplicate or similar files
      const relatedFiles = fileList.filter(f => 
        f.id !== file.id && 
        (f.name.includes(file.name.split('.')[0]) || 
         f.tags.some(tag => file.tags.includes(tag)))
      );
      
      if (relatedFiles.length > 0) {
        aiSuggestions.push({
          type: 'move',
          fileId: file.id,
          confidence: 0.7,
          reason: 'Similar files detected, consider organizing together',
          suggestedLocation: '/Organized'
        });
      }

      // Untagged important files
      if (file.importance >= 7 && file.tags.length === 0) {
        aiSuggestions.push({
          type: 'tag',
          fileId: file.id,
          confidence: 0.85,
          reason: 'Important file should have descriptive tags',
          suggestedTags: ['important', file.aiCategory.toLowerCase().replace(' ', '-')]
        });
      }
    });

    setSuggestions(aiSuggestions.sort((a, b) => b.confidence - a.confidence));
  };

  const applySuggestion = (suggestion: OrganizationSuggestion) => {
    setFiles(prevFiles => 
      prevFiles.map(file => {
        if (file.id === suggestion.fileId) {
          if (suggestion.type === 'tag' && suggestion.suggestedTags) {
            return {
              ...file,
              tags: [...new Set([...file.tags, ...suggestion.suggestedTags])]
            };
          }
          if (suggestion.type === 'move' && suggestion.suggestedLocation) {
            return {
              ...file,
              path: `${suggestion.suggestedLocation}/${file.name}`
            };
          }
        }
        return file;
      })
    );

    setSuggestions(prev => prev.filter(s => s !== suggestion));
  };

  const runAIAnalysis = async () => {
    setIsAnalyzing(true);
    // Simulate AI analysis
    await new Promise(resolve => setTimeout(resolve, 2000));
    generateAISuggestions(files);
    setIsAnalyzing(false);
  };

  const filteredFiles = files
    .filter(file => {
      if (filter === 'recent') {
        const daysSinceAccess = Math.floor((Date.now() - new Date(file.recentAccess).getTime()) / (1000 * 60 * 60 * 24));
        return daysSinceAccess <= 7;
      }
      if (filter === 'documents') return file.type === 'file' && (file.path.includes('/Documents/'));
      if (filter === 'images') return file.aiCategory === 'Personal Media';
      if (filter === 'videos') return file.aiCategory === 'Entertainment' && file.name.includes('.mp4');
      if (filter === 'music') return file.aiCategory === 'Entertainment' && file.name.includes('.mp3');
      if (filter === 'archives') return file.name.includes('.zip') || file.name.includes('.rar');
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name': return a.name.localeCompare(b.name);
        case 'modified': return new Date(b.modified).getTime() - new Date(a.modified).getTime();
        case 'size': return (parseFloat(b.size || '0') || 0) - (parseFloat(a.size || '0') || 0);
        case 'importance': return b.importance - a.importance;
        default: return 0;
      }
    });

  const getFileIcon = (file: FileItem) => {
    if (file.type === 'folder') return <Folder className="w-5 h-5" />;
    if (file.aiCategory === 'Personal Media') return <Image className="w-5 h-5" />;
    if (file.aiCategory === 'Entertainment') return <Music className="w-5 h-5" />;
    if (file.name.includes('.zip') || file.name.includes('.rar')) return <Archive className="w-5 h-5" />;
    return <FileText className="w-5 h-5" />;
  };

  const getImportanceColor = (importance: number) => {
    if (importance >= 9) return 'text-red-500';
    if (importance >= 7) return 'text-orange-500';
    if (importance >= 5) return 'text-yellow-500';
    return 'text-green-500';
  };

  return (
    <div className={`fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4`}>
      <div className={`${theme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'} 
                      border rounded-lg max-w-7xl w-full max-h-[95vh] overflow-hidden`}>
        
        {/* Header */}
        <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'} 
                        border-b p-4 flex items-center justify-between`}>
          <div className="flex items-center gap-2">
            <Brain className="w-6 h-6 text-purple-500" />
            <h2 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              AI File Organizer
            </h2>
            <div className="flex items-center gap-2 ml-4">
              <Sparkles className="w-4 h-4 text-yellow-500" />
              <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Intelligent file management powered by AI
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={runAIAnalysis}
              disabled={isAnalyzing}
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white px-3 py-1.5 rounded text-sm"
            >
              <Brain className={`w-4 h-4 ${isAnalyzing ? 'animate-pulse' : ''}`} />
              {isAnalyzing ? 'Analyzing...' : 'AI Analysis'}
            </button>
            <button
              onClick={() => window.close()}
              className="p-1 hover:bg-gray-600 rounded"
            >
              ×
            </button>
          </div>
        </div>

        <div className="flex h-[calc(95vh-80px)]">
          {/* AI Suggestions Sidebar */}
          <div className={`w-80 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'} 
                         border-r p-4 overflow-y-auto`}>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-yellow-500" />
              <h3 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                AI Suggestions
              </h3>
              <span className={`text-xs px-2 py-1 rounded ${
                theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'
              }`}>
                {suggestions.length}
              </span>
            </div>

            {suggestions.length === 0 ? (
              <div className="text-center py-8">
                <Brain className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  {isAnalyzing ? 'Analyzing your files...' : 'No suggestions yet. Run AI analysis to get recommendations.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {suggestions.slice(0, 10).map((suggestion, index) => {
                  const file = files.find(f => f.id === suggestion.fileId);
                  if (!file) return null;

                  return (
                    <div
                      key={index}
                      className={`p-3 rounded border cursor-pointer transition-colors ${
                        theme === 'dark' 
                          ? 'bg-gray-700 border-gray-600 hover:bg-gray-600' 
                          : 'bg-white border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {getFileIcon(file)}
                          <span className={`text-sm font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                            {file.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className={`text-xs ${getImportanceColor(file.importance)}`}>
                            {file.importance}/10
                          </span>
                          <button
                            onClick={() => applySuggestion(suggestion)}
                            className="text-xs bg-purple-600 hover:bg-purple-700 text-white px-2 py-1 rounded"
                          >
                            Apply
                          </button>
                        </div>
                      </div>
                      <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} mb-2`}>
                        {suggestion.reason}
                      </p>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                          <span className={`w-2 h-2 rounded-full ${
                            suggestion.confidence >= 0.8 ? 'bg-green-500' :
                            suggestion.confidence >= 0.6 ? 'bg-yellow-500' : 'bg-red-500'
                          }`} />
                          <span className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            {Math.round(suggestion.confidence * 100)}% confidence
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="flex-1 flex flex-col">
            {/* Controls */}
            <div className={`p-4 border-b ${theme === 'dark' ? 'border-gray-700' : 'border-gray-300'} flex items-center gap-4`}>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as any)}
                  className={`px-3 py-1 border rounded text-sm ${
                    theme === 'dark' 
                      ? 'bg-gray-800 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="all">All Files</option>
                  <option value="documents">Documents</option>
                  <option value="images">Images</option>
                  <option value="music">Music</option>
                  <option value="videos">Videos</option>
                  <option value="archives">Archives</option>
                  <option value="recent">Recent (7 days)</option>
                </select>
              </div>
              
              <div className="flex items-center gap-2">
                <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className={`px-3 py-1 border rounded text-sm ${
                    theme === 'dark' 
                      ? 'bg-gray-800 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="importance">Importance</option>
                  <option value="name">Name</option>
                  <option value="modified">Modified Date</option>
                  <option value="size">File Size</option>
                </select>
              </div>

              <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                {filteredFiles.length} files
              </div>
            </div>

            {/* File List */}
            <div className="flex-1 overflow-y-auto p-4">
              {filteredFiles.length === 0 ? (
                <div className="text-center py-12">
                  <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className={`text-lg font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} mb-2`}>
                    No files match your filter
                  </h3>
                  <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    Try adjusting your filter or run AI analysis for suggestions
                  </p>
                </div>
              ) : (
                <div className="grid gap-2">
                  {filteredFiles.map(file => (
                    <div
                      key={file.id}
                      className={`p-3 rounded border cursor-pointer transition-colors ${
                        selectedFiles.includes(file.id)
                          ? theme === 'dark' ? 'bg-purple-900 border-purple-600' : 'bg-purple-50 border-purple-300'
                          : theme === 'dark' 
                            ? 'bg-gray-800 border-gray-700 hover:bg-gray-750' 
                            : 'bg-white border-gray-300 hover:bg-gray-50'
                      }`}
                      onClick={() => {
                        setSelectedFiles(prev => 
                          prev.includes(file.id) 
                            ? prev.filter(id => id !== file.id)
                            : [...prev, file.id]
                        );
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {getFileIcon(file)}
                          <div>
                            <div className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                              {file.name}
                            </div>
                            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                              {file.path}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-1">
                            <span className={getImportanceColor(file.importance)}>
                              {file.importance}/10
                            </span>
                          </div>
                          <div className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            {file.size || 'Folder'}
                          </div>
                          <div className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            {file.modified}
                          </div>
                        </div>
                      </div>
                      
                      {file.tags.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {file.tags.map(tag => (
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
                      )}
                      
                      <div className={`text-xs mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        <strong>AI Category:</strong> {file.aiCategory}
                      </div>
                      
                      {file.relatedFiles.length > 0 && (
                        <div className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          <strong>Related files:</strong> {file.relatedFiles.length}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIFileOrganizer;