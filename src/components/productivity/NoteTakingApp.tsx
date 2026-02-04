import React, { useState, useEffect, useRef } from 'react';
import { useThemeStore } from '../../store/themeStore';
import { StickyNote, Plus, Search, Tag, Calendar, Star, Trash2, Edit3, Save, Download, Upload, Folder, X } from 'lucide-react';

interface Note {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  created: string;
  modified: string;
  isFavorite: boolean;
  color: string;
  fontSize: number;
  isPinned: boolean;
}

interface Category {
  id: string;
  name: string;
  color: string;
  count: number;
}

const NoteTakingApp: React.FC = () => {
  const { theme } = useThemeStore();
  const [notes, setNotes] = useState<Note[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showNewNoteModal, setShowNewNoteModal] = useState(false);
  const [showCategoriesModal, setShowCategoriesModal] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newNoteCategory, setNewNoteCategory] = useState('personal');
  const [newNoteTags, setNewNoteTags] = useState('');
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const contentRef = useRef<HTMLTextAreaElement>(null);

  // Note colors
  const noteColors = [
    { bg: 'bg-yellow-100', border: 'border-yellow-300', text: 'text-yellow-900' },
    { bg: 'bg-blue-100', border: 'border-blue-300', text: 'text-blue-900' },
    { bg: 'bg-green-100', border: 'border-green-300', text: 'text-green-900' },
    { bg: 'bg-pink-100', border: 'border-pink-300', text: 'text-pink-900' },
    { bg: 'bg-purple-100', border: 'border-purple-300', text: 'text-purple-900' },
    { bg: 'bg-orange-100', border: 'border-orange-300', text: 'text-orange-900' },
    { bg: 'bg-gray-100', border: 'border-gray-300', text: 'text-gray-900' },
    { bg: 'bg-red-100', border: 'border-red-300', text: 'text-red-900' }
  ];

  // Default categories
  const defaultCategories: Category[] = [
    { id: 'work', name: 'Work', color: 'bg-blue-500', count: 0 },
    { id: 'personal', name: 'Personal', color: 'bg-green-500', count: 0 },
    { id: 'ideas', name: 'Ideas', color: 'bg-purple-500', count: 0 },
    { id: 'meetings', name: 'Meetings', color: 'bg-orange-500', count: 0 },
    { id: 'projects', name: 'Projects', color: 'bg-red-500', count: 0 },
    { id: 'archive', name: 'Archive', color: 'bg-gray-500', count: 0 }
  ];

  useEffect(() => {
    // Load notes from localStorage
    const savedNotes = localStorage.getItem('notes');
    const savedCategories = localStorage.getItem('noteCategories');
    
    if (savedNotes) {
      setNotes(JSON.parse(savedNotes));
    } else {
      // Create sample notes
      const sampleNotes: Note[] = [
        {
          id: '1',
          title: 'Project Ideas for Q1 2025',
          content: `Here are some project ideas I want to explore:

1. AI-powered file organizer
2. Advanced search with filters
3. Note-taking application with categories
4. Task management system
5. Calendar integration

Next steps:
- Research available APIs
- Create wireframes
- Set up development environment

**Priority:** High for items 1-3
**Budget:** TBD
**Timeline:** 3 months`,
          category: 'ideas',
          tags: ['ideas', 'projects', 'q1-2025'],
          created: '2025-11-30',
          modified: '2025-12-01',
          isFavorite: true,
          color: 'bg-purple-100',
          fontSize: 14,
          isPinned: true
        },
        {
          id: '2',
          title: 'Meeting Notes - Team Standup',
          content: `**Date:** November 29, 2025
**Attendees:** John, Sarah, Mike, Emma

**Agenda:**
1. Progress updates
2. Blockers discussion
3. Next sprint planning

**Notes:**
- John completed the user authentication module
- Sarah is working on the database optimization
- Mike encountered issues with the API integration
- Emma finished the UI mockups

**Action Items:**
- [ ] Mike: Fix API integration issues by Dec 2
- [ ] Sarah: Complete database optimization by Dec 4
- [ ] Emma: Prepare user testing scenarios
- [ ] John: Review code for security vulnerabilities

**Next Meeting:** December 6, 2025`,
          category: 'meetings',
          tags: ['meeting', 'standup', 'action-items'],
          created: '2025-11-29',
          modified: '2025-11-29',
          isFavorite: false,
          color: 'bg-blue-100',
          fontSize: 14,
          isPinned: false
        },
        {
          id: '3',
          title: 'Grocery List',
          content: `- [ ] Milk
- [ ] Eggs
- [ ] Bread
- [ ] Cheese
- [ ] Vegetables (carrots, broccoli, spinach)
- [ ] Fruits (apples, bananas, oranges)
- [ ] Meat (chicken breast, ground beef)
- [ ] Rice
- [ ] Pasta
- [ ] Coffee

**Budget:** $150
**Store:** SuperMart
**Date:** This weekend`,
          category: 'personal',
          tags: ['shopping', 'groceries', 'weekly'],
          created: '2025-11-28',
          modified: '2025-11-28',
          isFavorite: false,
          color: 'bg-green-100',
          fontSize: 14,
          isPinned: false
        }
      ];
      setNotes(sampleNotes);
    }

    if (savedCategories) {
      setCategories(JSON.parse(savedCategories));
    } else {
      setCategories(defaultCategories);
    }
  }, []);

  // Save notes to localStorage
  useEffect(() => {
    localStorage.setItem('notes', JSON.stringify(notes));
    updateCategoryCounts();
  }, [notes]);

  // Auto-save functionality
  useEffect(() => {
    if (selectedNote && isEditing) {
      const autoSaveTimer = setTimeout(() => {
        setIsAutoSaving(true);
        setTimeout(() => {
          setIsAutoSaving(false);
        }, 500);
      }, 2000);

      return () => clearTimeout(autoSaveTimer);
    }
  }, [selectedNote, isEditing]);

  const updateCategoryCounts = () => {
    setCategories(prev => prev.map(category => ({
      ...category,
      count: notes.filter(note => note.category === category.id).length
    })));
  };

  const createNewNote = () => {
    if (!newNoteTitle.trim()) return;

    const note: Note = {
      id: Date.now().toString(),
      title: newNoteTitle,
      content: newNoteContent,
      category: newNoteCategory,
      tags: newNoteTags.split(',').map(tag => tag.trim()).filter(tag => tag),
      created: new Date().toISOString().split('T')[0],
      modified: new Date().toISOString().split('T')[0],
      isFavorite: false,
      color: noteColors[Math.floor(Math.random() * noteColors.length)].bg,
      fontSize: 14,
      isPinned: false
    };

    setNotes(prev => [note, ...prev]);
    setSelectedNote(note);
    setIsEditing(true);
    setShowNewNoteModal(false);
    setNewNoteTitle('');
    setNewNoteContent('');
    setNewNoteTags('');
  };

  const updateNote = (updatedNote: Note) => {
    setNotes(prev => prev.map(note => 
      note.id === updatedNote.id 
        ? { ...updatedNote, modified: new Date().toISOString().split('T')[0] }
        : note
    ));
    setSelectedNote(updatedNote);
  };

  const deleteNote = (noteId: string) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      setNotes(prev => prev.filter(note => note.id !== noteId));
      if (selectedNote?.id === noteId) {
        setSelectedNote(null);
        setIsEditing(false);
      }
    }
  };

  const toggleFavorite = (noteId: string) => {
    setNotes(prev => prev.map(note => 
      note.id === noteId 
        ? { ...note, isFavorite: !note.isFavorite }
        : note
    ));
  };

  const togglePin = (noteId: string) => {
    setNotes(prev => prev.map(note => 
      note.id === noteId 
        ? { ...note, isPinned: !note.isPinned }
        : note
    ));
  };

  const filteredNotes = notes
    .filter(note => {
      const matchesSearch = note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           note.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesCategory = selectedCategory === 'all' || note.category === selectedCategory;
      
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      // Pinned notes first, then favorites, then by modified date
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      if (a.isFavorite && !b.isFavorite) return -1;
      if (!a.isFavorite && b.isFavorite) return 1;
      return new Date(b.modified).getTime() - new Date(a.modified).getTime();
    });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  return (
    <div className={`fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4`}>
      <div className={`${theme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'} 
                      border rounded-lg max-w-7xl w-full max-h-[95vh] overflow-hidden`}>
        
        {/* Header */}
        <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'} 
                        border-b p-4 flex items-center justify-between`}>
          <div className="flex items-center gap-2">
            <StickyNote className="w-6 h-6 text-yellow-500" />
            <h2 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Notes
            </h2>
            <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              {notes.length} notes
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCategoriesModal(true)}
              className="flex items-center gap-2 bg-gray-600 hover:bg-gray-700 text-white px-3 py-1.5 rounded text-sm"
            >
              <Folder className="w-4 h-4" />
              Categories
            </button>
            <button
              onClick={() => setShowNewNoteModal(true)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-sm"
            >
              <Plus className="w-4 h-4" />
              New Note
            </button>
            <button
              onClick={() => window.close()}
              className="p-1 hover:bg-gray-600 rounded"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>
        </div>

        <div className="flex h-[calc(95vh-80px)]">
          {/* Sidebar */}
          <div className={`w-80 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'} 
                         border-r p-4 overflow-y-auto`}>
            
            {/* Search */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes..."
                className={`w-full pl-9 pr-3 py-2 border rounded ${
                  theme === 'dark' 
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                }`}
              />
            </div>

            {/* Categories */}
            <div className="mb-4">
              <h3 className={`text-sm font-semibold mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Categories
              </h3>
              <div className="space-y-1">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`w-full text-left px-3 py-2 rounded text-sm flex items-center justify-between ${
                    selectedCategory === 'all'
                      ? 'bg-blue-600 text-white'
                      : theme === 'dark' 
                        ? 'hover:bg-gray-700 text-gray-300' 
                        : 'hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  <span>All Notes</span>
                  <span>{notes.length}</span>
                </button>
                {categories.map(category => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`w-full text-left px-3 py-2 rounded text-sm flex items-center justify-between ${
                      selectedCategory === category.id
                        ? 'bg-blue-600 text-white'
                        : theme === 'dark' 
                          ? 'hover:bg-gray-700 text-gray-300' 
                          : 'hover:bg-gray-200 text-gray-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${category.color}`} />
                      <span>{category.name}</span>
                    </div>
                    <span>{category.count}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Notes List */}
            <div className="space-y-2">
              {filteredNotes.map(note => (
                <div
                  key={note.id}
                  onClick={() => {
                    setSelectedNote(note);
                    setIsEditing(false);
                  }}
                  className={`p-3 rounded border cursor-pointer transition-colors ${
                    selectedNote?.id === note.id
                      ? 'bg-blue-600 text-white border-blue-600'
                      : theme === 'dark' 
                        ? 'bg-gray-700 border-gray-600 hover:bg-gray-600 text-gray-300' 
                        : 'bg-white border-gray-300 hover:bg-gray-50 text-gray-900'
                  } ${note.color}`}
                >
                  <div className="flex items-start justify-between mb-1">
                    <h4 className={`font-medium text-sm truncate pr-2 ${selectedNote?.id === note.id ? 'text-white' : ''}`}>
                      {note.title || 'Untitled Note'}
                    </h4>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {note.isPinned && <div className="w-2 h-2 bg-yellow-500 rounded-full" />}
                      {note.isFavorite && <Star className={`w-3 h-3 ${selectedNote?.id === note.id ? 'text-yellow-300' : 'text-yellow-500'}`} />}
                    </div>
                  </div>
                  
                  <p className={`text-xs mb-2 line-clamp-2 ${selectedNote?.id === note.id ? 'text-blue-100' : 'text-gray-600'}`}>
                    {note.content.replace(/\n/g, ' ').substring(0, 100)}...
                  </p>
                  
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1">
                      <div className={`w-2 h-2 rounded-full ${
                        categories.find(c => c.id === note.category)?.color || 'bg-gray-400'
                      }`} />
                      <span className={selectedNote?.id === note.id ? 'text-blue-100' : 'text-gray-500'}>
                        {categories.find(c => c.id === note.category)?.name || 'Unknown'}
                      </span>
                    </div>
                    <span className={selectedNote?.id === note.id ? 'text-blue-100' : 'text-gray-500'}>
                      {formatDate(note.modified)}
                    </span>
                  </div>
                  
                  {note.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {note.tags.slice(0, 3).map(tag => (
                        <span
                          key={tag}
                          className={`px-1 py-0.5 text-xs rounded ${
                            selectedNote?.id === note.id 
                              ? 'bg-blue-500 text-blue-100' 
                              : 'bg-gray-200 text-gray-600'
                          }`}
                        >
                          #{tag}
                        </span>
                      ))}
                      {note.tags.length > 3 && (
                        <span className={`text-xs ${selectedNote?.id === note.id ? 'text-blue-100' : 'text-gray-500'}`}>
                          +{note.tags.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 flex flex-col">
            {selectedNote ? (
              <>
                {/* Note Header */}
                <div className={`p-4 border-b ${theme === 'dark' ? 'border-gray-700' : 'border-gray-300'} flex items-center justify-between`}>
                  <div className="flex items-center gap-3">
                    {isAutoSaving && (
                      <div className="flex items-center gap-2 text-sm text-blue-500">
                        <div className="animate-spin w-3 h-3 border border-blue-500 border-t-transparent rounded-full" />
                        Saving...
                      </div>
                    )}
                    <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {selectedNote.title || 'Untitled Note'}
                    </h3>
                    <span className={`text-sm px-2 py-1 rounded ${
                      theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'
                    }`}>
                      {categories.find(c => c.id === selectedNote.category)?.name || 'Unknown'}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => togglePin(selectedNote.id)}
                      className={`p-2 rounded ${
                        selectedNote.isPinned 
                          ? 'bg-yellow-500 text-white' 
                          : theme === 'dark' 
                            ? 'hover:bg-gray-700 text-gray-400' 
                            : 'hover:bg-gray-200 text-gray-600'
                      }`}
                      title={selectedNote.isPinned ? 'Unpin note' : 'Pin note'}
                    >
                      📌
                    </button>
                    <button
                      onClick={() => toggleFavorite(selectedNote.id)}
                      className={`p-2 rounded ${
                        selectedNote.isFavorite 
                          ? 'bg-yellow-500 text-white' 
                          : theme === 'dark' 
                            ? 'hover:bg-gray-700 text-gray-400' 
                            : 'hover:bg-gray-200 text-gray-600'
                      }`}
                      title={selectedNote.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                    >
                      <Star className={`w-4 h-4 ${selectedNote.isFavorite ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      onClick={() => setIsEditing(!isEditing)}
                      className={`p-2 rounded ${
                        isEditing 
                          ? 'bg-green-600 text-white' 
                          : theme === 'dark' 
                            ? 'hover:bg-gray-700 text-gray-400' 
                            : 'hover:bg-gray-200 text-gray-600'
                      }`}
                      title={isEditing ? 'Save note' : 'Edit note'}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteNote(selectedNote.id)}
                      className="p-2 rounded text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                      title="Delete note"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Note Content */}
                <div className="flex-1 p-6 overflow-y-auto">
                  {isEditing ? (
                    <div className="space-y-4">
                      <input
                        type="text"
                        value={selectedNote.title}
                        onChange={(e) => updateNote({ ...selectedNote, title: e.target.value })}
                        placeholder="Note title..."
                        className={`w-full text-2xl font-bold border-none outline-none bg-transparent ${
                          theme === 'dark' ? 'text-white' : 'text-gray-900'
                        }`}
                      />
                      <textarea
                        ref={contentRef}
                        value={selectedNote.content}
                        onChange={(e) => updateNote({ ...selectedNote, content: e.target.value })}
                        placeholder="Start writing your note..."
                        className={`w-full h-96 p-4 border rounded resize-none ${
                          theme === 'dark' 
                            ? 'bg-gray-800 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        style={{ fontSize: `${selectedNote.fontSize}px` }}
                      />
                      
                      <div className="flex items-center gap-4">
                        <select
                          value={selectedNote.category}
                          onChange={(e) => updateNote({ ...selectedNote, category: e.target.value })}
                          className={`px-3 py-2 border rounded ${
                            theme === 'dark' 
                              ? 'bg-gray-800 border-gray-600 text-white' 
                              : 'bg-white border-gray-300 text-gray-900'
                          }`}
                        >
                          {categories.map(category => (
                            <option key={category.id} value={category.id}>
                              {category.name}
                            </option>
                          ))}
                        </select>
                        
                        <input
                          type="text"
                          value={selectedNote.tags.join(', ')}
                          onChange={(e) => updateNote({ ...selectedNote, tags: e.target.value.split(',').map(tag => tag.trim()) })}
                          placeholder="tags (comma separated)"
                          className={`flex-1 px-3 py-2 border rounded ${
                            theme === 'dark' 
                              ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400' 
                              : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                          }`}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="max-w-4xl">
                      <h1 className={`text-3xl font-bold mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {selectedNote.title || 'Untitled Note'}
                      </h1>
                      
                      <div 
                        className={`prose max-w-none ${theme === 'dark' ? 'prose-invert' : ''}`}
                        style={{ fontSize: `${selectedNote.fontSize}px` }}
                      >
                        {selectedNote.content.split('\n').map((paragraph, index) => {
                          if (paragraph.startsWith('- [ ]')) {
                            return <div key={index} className="flex items-center gap-2 mb-2">
                              <input type="checkbox" className="rounded" />
                              <span>{paragraph.substring(5)}</span>
                            </div>;
                          }
                          if (paragraph.startsWith('- [')) {
                            return <div key={index} className="flex items-center gap-2 mb-2">
                              <input type="checkbox" checked className="rounded" />
                              <span>{paragraph.substring(4)}</span>
                            </div>;
                          }
                          if (paragraph.startsWith('- ')) {
                            return <div key={index} className="flex items-center gap-2 mb-2">
                              <span className="w-2 h-2 bg-current rounded-full" />
                              <span>{paragraph.substring(2)}</span>
                            </div>;
                          }
                          if (paragraph.startsWith('**') && paragraph.endsWith('**')) {
                            return <h3 key={index} className="font-bold mb-2 mt-4">{paragraph.slice(2, -2)}</h3>;
                          }
                          if (paragraph.trim() === '') {
                            return <br key={index} />;
                          }
                          return <p key={index} className="mb-4">{paragraph}</p>;
                        })}
                      </div>
                      
                      {selectedNote.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-8 pt-4 border-t border-gray-300 dark:border-gray-600">
                          {selectedNote.tags.map(tag => (
                            <span
                              key={tag}
                              className={`px-2 py-1 text-sm rounded ${
                                theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'
                              }`}
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <StickyNote className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className={`text-lg font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} mb-2`}>
                    Select a note to read
                  </h3>
                  <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} mb-4`}>
                    Choose a note from the sidebar or create a new one
                  </p>
                  <button
                    onClick={() => setShowNewNoteModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
                  >
                    Create New Note
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* New Note Modal */}
      {showNewNoteModal && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-60">
          <div className={`${theme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'} 
                          border rounded-lg p-6 w-full max-w-2xl mx-4`}>
            <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Create New Note
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Title
                </label>
                <input
                  type="text"
                  value={newNoteTitle}
                  onChange={(e) => setNewNoteTitle(e.target.value)}
                  className={`w-full px-3 py-2 border rounded ${
                    theme === 'dark' 
                      ? 'bg-gray-800 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                  placeholder="Enter note title"
                />
              </div>
              
              <div>
                <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Content
                </label>
                <textarea
                  value={newNoteContent}
                  onChange={(e) => setNewNoteContent(e.target.value)}
                  className={`w-full px-3 py-2 border rounded h-32 resize-none ${
                    theme === 'dark' 
                      ? 'bg-gray-800 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                  placeholder="Start writing your note..."
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Category
                  </label>
                  <select
                    value={newNoteCategory}
                    onChange={(e) => setNewNoteCategory(e.target.value)}
                    className={`w-full px-3 py-2 border rounded ${
                      theme === 'dark' 
                        ? 'bg-gray-800 border-gray-600 text-white' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                  >
                    {categories.map(category => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Tags
                  </label>
                  <input
                    type="text"
                    value={newNoteTags}
                    onChange={(e) => setNewNoteTags(e.target.value)}
                    className={`w-full px-3 py-2 border rounded ${
                      theme === 'dark' 
                        ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400' 
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                    }`}
                    placeholder="tag1, tag2, tag3"
                  />
                </div>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={createNewNote}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded"
              >
                Create Note
              </button>
              <button
                onClick={() => {
                  setShowNewNoteModal(false);
                  setNewNoteTitle('');
                  setNewNoteContent('');
                  setNewNoteTags('');
                }}
                className={`flex-1 py-2 rounded border ${
                  theme === 'dark' 
                    ? 'border-gray-600 text-gray-300 hover:bg-gray-800' 
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NoteTakingApp;