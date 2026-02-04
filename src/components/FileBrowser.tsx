import { useState, useEffect, useRef } from 'react';
import { fileStorage, type StoredFile, type Folder } from '../engines/FileStorageEngine';

interface FileBrowserProps {
  onClose?: () => void;
}

type ViewMode = 'grid' | 'list';
type SortBy = 'name' | 'date' | 'size' | 'type';

interface ContextMenu {
  x: number;
  y: number;
  item: (StoredFile | Folder) & { isFolder: boolean };
}

const FileBrowser = ({ onClose }: FileBrowserProps) => {
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortBy, setSortBy] = useState<SortBy>('name');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [showNewFolderDialog, setShowNewFolderDialog] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [breadcrumbs, setBreadcrumbs] = useState<Array<{ id: string | null; name: string }>>([]);
  const [storageInfo, setStorageInfo] = useState({ used: 0, total: 0, percentage: 0 });
  const [showUploadZone, setShowUploadZone] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [contextMenu, setContextMenu] = useState<ContextMenu | null>(null);
  const [renameItem, setRenameItem] = useState<{ id: string; name: string; isFolder: boolean } | null>(null);
  const [draggedItem, setDraggedItem] = useState<{ id: string; isFolder: boolean } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadFolder(currentFolderId);
    loadBreadcrumbs();
    loadStorageInfo();
  }, [currentFolderId]);

  // Close context menu on click anywhere
  useEffect(() => {
    const handleClick = () => setContextMenu(null);
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const loadFolder = async (folderId: string | null) => {
    try {
      setLoading(true);
      setError(null);
      const loadedFiles = await fileStorage.getFilesInFolder(folderId || 'root');
      const loadedFolders = await fileStorage.getFoldersInFolder(folderId);
      setFiles(loadedFiles);
      setFolders(loadedFolders);
    } catch (err) {
      setError('Failed to load folder contents');
      console.error('Error loading folder:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadBreadcrumbs = async () => {
    const crumbs: Array<{ id: string | null; name: string }> = [
      { id: null, name: 'My Files' }
    ];

    let folderId = currentFolderId;
    while (folderId) {
      const folder = await fileStorage.getFolder(folderId);
      if (folder) {
        crumbs.splice(1, 0, { id: folder.id, name: folder.name });
        folderId = folder.parentId;
      } else {
        break;
      }
    }

    setBreadcrumbs(crumbs);
  };

  const loadStorageInfo = async () => {
    const info = await fileStorage.getStorageInfo();
    setStorageInfo(info);
  };

  const handleFileUpload = async (uploadedFiles: FileList | null) => {
    if (!uploadedFiles || uploadedFiles.length === 0) return;

    setUploading(true);
    setUploadProgress(0);

    try {
      const totalFiles = uploadedFiles.length;
      for (let i = 0; i < totalFiles; i++) {
        await fileStorage.saveFile(uploadedFiles[i], currentFolderId || 'root');
        setUploadProgress(((i + 1) / totalFiles) * 100);
      }

      await loadFolder(currentFolderId);
      await loadStorageInfo();
      setShowUploadZone(false);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;

    try {
      await fileStorage.createFolder(newFolderName, currentFolderId);
      await loadFolder(currentFolderId);
      setShowNewFolderDialog(false);
      setNewFolderName('');
    } catch (error) {
      alert('Failed to create folder');
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedItems.size === 0) return;
    if (!confirm(`Delete ${selectedItems.size} item(s)?`)) return;

    try {
      for (const id of selectedItems) {
        const file = files.find(f => f.id === id);
        const folder = folders.find(f => f.id === id);

        if (file) {
          await fileStorage.deleteFile(id);
        } else if (folder) {
          await fileStorage.deleteFolder(id);
        }
      }

      setSelectedItems(new Set());
      await loadFolder(currentFolderId);
      await loadStorageInfo();
    } catch (error) {
      alert('Failed to delete items');
    }
  };

  const handleRename = async () => {
    if (!renameItem || !renameItem.name.trim()) return;

    try {
      if (renameItem.isFolder) {
        await fileStorage.renameFolder(renameItem.id, renameItem.name);
      } else {
        await fileStorage.renameFile(renameItem.id, renameItem.name);
      }
      await loadFolder(currentFolderId);
      setRenameItem(null);
    } catch (error) {
      alert('Failed to rename item');
    }
  };

  const handleMove = async (itemId: string, isFolder: boolean, targetFolderId: string | null) => {
    try {
      if (isFolder) {
        await fileStorage.moveFolder(itemId, targetFolderId);
      } else {
        await fileStorage.updateFile(itemId, { folderId: targetFolderId || 'root' });
      }
      await loadFolder(currentFolderId);
    } catch (error) {
      alert('Failed to move item');
    }
  };

  const handleCopy = async (itemId: string, isFolder: boolean) => {
    try {
      if (!isFolder) {
        const file = await fileStorage.getFile(itemId);
        if (file) {
          const blob = new Blob([file.data], { type: file.type });
          const newFile = new File([blob], `Copy of ${file.name}`, { type: file.type });
          await fileStorage.saveFile(newFile, currentFolderId || 'root');
          await loadFolder(currentFolderId);
        }
      }
    } catch (error) {
      alert('Failed to copy item');
    }
  };

  const handleOpenFile = (file: StoredFile) => {
    const blob = new Blob([file.data], { type: file.type });
    const url = URL.createObjectURL(blob);
    
    if (file.type.startsWith('image/')) {
      window.open(url, '_blank');
    } else if (file.type.startsWith('video/')) {
      window.open(url, '_blank');
    } else if (file.type.startsWith('audio/')) {
      const audio = new Audio(url);
      audio.play();
    }
  };

  const handleContextMenu = (e: React.MouseEvent, item: any) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      item
    });
  };

  const handleDragStart = (e: React.DragEvent, itemId: string, isFolder: boolean) => {
    setDraggedItem({ id: itemId, isFolder });
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e: React.DragEvent, targetFolderId: string | null) => {
    e.preventDefault();
    e.stopPropagation();

    if (!draggedItem) return;

    // Don't allow dropping into itself
    if (draggedItem.id === targetFolderId) return;

    await handleMove(draggedItem.id, draggedItem.isFolder, targetFolderId);
    setDraggedItem(null);
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const getSortedItems = () => {
    const allItems = [
      ...folders.map(f => ({ ...f, isFolder: true as const })),
      ...files.map(f => ({ ...f, isFolder: false as const }))
    ];

    return allItems
      .filter(item => 
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'date') {
          const aDate = a.isFolder ? a.createdAt : (a as any).uploadedAt;
          const bDate = b.isFolder ? b.createdAt : (b as any).uploadedAt;
          return new Date(bDate).getTime() - new Date(aDate).getTime();
        }
        if (sortBy === 'size') {
          const aSize = a.isFolder ? 0 : (a as any).size;
          const bSize = b.isFolder ? 0 : (b as any).size;
          return bSize - aSize;
        }
        if (sortBy === 'type') {
          const aType = a.isFolder ? 'Folder' : (a as any).type;
          const bType = b.isFolder ? 'Folder' : (b as any).type;
          return aType.localeCompare(bType);
        }
        return 0;
      });
  };

  return (
    <div ref={containerRef} className="flex flex-col h-full bg-white">
      {/* Toolbar */}
      <div className="border-b border-gray-300 p-2 bg-gray-100">
        <div className="flex items-center gap-2 mb-2">
          <button
            onClick={() => setShowUploadZone(!showUploadZone)}
            className="px-3 py-1 bg-blue-500 text-white text-sm hover:bg-blue-600 border border-gray-400"
          >
            Upload Files
          </button>
          <button
            onClick={() => setShowNewFolderDialog(true)}
            className="px-3 py-1 bg-green-500 text-white text-sm hover:bg-green-600 border border-gray-400"
          >
            New Folder
          </button>
          <button
            onClick={handleDeleteSelected}
            disabled={selectedItems.size === 0}
            className="px-3 py-1 bg-red-500 text-white text-sm hover:bg-red-600 border border-gray-400 disabled:opacity-50"
          >
            Delete
          </button>
          <div className="flex-1"></div>
          <div className="flex gap-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-2 py-1 text-sm border ${viewMode === 'grid' ? 'bg-gray-300' : 'bg-white'}`}
            >
              Grid
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-2 py-1 text-sm border ${viewMode === 'list' ? 'bg-gray-300' : 'bg-white'}`}
            >
              List
            </button>
          </div>
        </div>

        {/* Breadcrumbs */}
        <div className="flex items-center gap-1 text-sm mb-2">
          {breadcrumbs.map((crumb, index) => (
            <div key={crumb.id || 'root'} className="flex items-center gap-1">
              {index > 0 && <span className="text-gray-500">/</span>}
              <button
                onClick={() => setCurrentFolderId(crumb.id)}
                className="text-blue-600 hover:underline"
              >
                {crumb.name}
              </button>
            </div>
          ))}
        </div>

        {/* Search and Sort */}
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 px-2 py-1 border border-gray-400 text-sm"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortBy)}
            className="px-2 py-1 border border-gray-400 text-sm"
          >
            <option value="name">Sort by Name</option>
            <option value="date">Sort by Date</option>
            <option value="size">Sort by Size</option>
            <option value="type">Sort by Type</option>
          </select>
        </div>
      </div>

      {/* Upload Zone */}
      {showUploadZone && (
        <div 
          className="p-4 bg-blue-50 border-b border-blue-200"
          onDrop={(e) => {
            e.preventDefault();
            handleFileUpload(e.dataTransfer.files);
          }}
          onDragOver={handleDragOver}
        >
          <label className="block w-full p-8 border-2 border-dashed border-blue-400 rounded text-center cursor-pointer hover:bg-blue-100">
            <input
              type="file"
              multiple
              className="hidden"
              onChange={(e) => handleFileUpload(e.target.files)}
              accept="image/*,video/*,audio/*"
            />
            <div className="text-blue-600 font-bold mb-2">Click or drag files here to upload</div>
            <div className="text-xs text-gray-600">Supports: Images, Videos, Audio</div>
          </label>
          {uploading && (
            <div className="mt-2">
              <div className="text-sm text-gray-700 mb-1">Uploading... {uploadProgress.toFixed(0)}%</div>
              <div className="w-full bg-gray-200 h-2">
                <div className="bg-blue-500 h-2" style={{ width: `${uploadProgress}%` }}></div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* File/Folder Grid */}
      <div className="flex-1 overflow-auto p-4" onClick={() => setSelectedItems(new Set())}>
        {loading && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <div className="text-gray-600">Loading files...</div>
            </div>
          </div>
        )}
        
        {error && (
          <div className="bg-red-50 border border-red-300 rounded p-4 m-4">
            <div className="text-red-700 font-bold mb-2">Error</div>
            <div className="text-red-600">{error}</div>
            <button 
              onClick={() => loadFolder(currentFolderId)}
              className="mt-3 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        )}
        
        {!loading && !error && (
          <>
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-4 gap-4">
            {getSortedItems().map((item: any) => (
              <div
                key={item.id}
                draggable
                onDragStart={(e) => handleDragStart(e, item.id, item.isFolder)}
                onDragOver={item.isFolder ? handleDragOver : undefined}
                onDrop={item.isFolder ? (e) => handleDrop(e, item.id) : undefined}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  if (item.isFolder) {
                    setCurrentFolderId(item.id);
                  } else {
                    handleOpenFile(item);
                  }
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  const newSelected = new Set(selectedItems);
                  if (newSelected.has(item.id)) {
                    newSelected.delete(item.id);
                  } else {
                    newSelected.add(item.id);
                  }
                  setSelectedItems(newSelected);
                }}
                onContextMenu={(e) => handleContextMenu(e, item)}
                className={`flex flex-col items-center p-2 border cursor-pointer hover:bg-blue-50 ${
                  selectedItems.has(item.id) ? 'bg-blue-100 border-blue-500' : 'bg-white border-gray-300'
                } ${draggedItem?.id === item.id ? 'opacity-50' : ''}`}
              >
                <div className="w-16 h-16 flex items-center justify-center mb-2">
                  {item.isFolder ? (
                    <div className="text-5xl">📁</div>
                  ) : item.thumbnail ? (
                    <img src={item.thumbnail} alt={item.name} className="max-w-full max-h-full" />
                  ) : (
                    <div className="text-5xl">
                      {item.type.startsWith('video/') ? '🎬' : item.type.startsWith('audio/') ? '🎵' : '📄'}
                    </div>
                  )}
                </div>
                <div className="text-xs text-center break-words w-full">{item.name}</div>
                {!item.isFolder && (
                  <div className="text-xs text-gray-500">{formatBytes(item.size)}</div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-100 border-b">
                <th className="text-left p-2">Name</th>
                <th className="text-left p-2">Type</th>
                <th className="text-left p-2">Size</th>
                <th className="text-left p-2">Modified</th>
              </tr>
            </thead>
            <tbody>
              {getSortedItems().map((item: any) => (
                <tr
                  key={item.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, item.id, item.isFolder)}
                  onDragOver={item.isFolder ? handleDragOver : undefined}
                  onDrop={item.isFolder ? (e) => handleDrop(e, item.id) : undefined}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    if (item.isFolder) {
                      setCurrentFolderId(item.id);
                    } else {
                      handleOpenFile(item);
                    }
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    const newSelected = new Set(selectedItems);
                    if (newSelected.has(item.id)) {
                      newSelected.delete(item.id);
                    } else {
                      newSelected.add(item.id);
                    }
                    setSelectedItems(newSelected);
                  }}
                  onContextMenu={(e) => handleContextMenu(e, item)}
                  className={`cursor-pointer hover:bg-blue-50 ${
                    selectedItems.has(item.id) ? 'bg-blue-100' : ''
                  } ${draggedItem?.id === item.id ? 'opacity-50' : ''}`}
                >
                  <td className="p-2 border-b flex items-center gap-2">
                    <span className="text-xl">{item.isFolder ? '📁' : '📄'}</span>
                    {item.name}
                  </td>
                  <td className="p-2 border-b">{item.isFolder ? 'Folder' : item.type}</td>
                  <td className="p-2 border-b">{item.isFolder ? '-' : formatBytes(item.size)}</td>
                  <td className="p-2 border-b">
                    {new Date(item.modifiedAt || item.uploadedAt || item.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        </>
        )}
      </div>

      {/* Status Bar */}
      <div className="border-t border-gray-300 p-2 bg-gray-100 text-xs flex items-center justify-between">
        <div>{files.length + folders.length} items</div>
        <div>
          Storage: {formatBytes(storageInfo.used)} / {formatBytes(storageInfo.total)} ({storageInfo.percentage.toFixed(1)}%)
        </div>
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <div
          className="absolute bg-white border border-gray-400 shadow-lg z-50"
          style={{ left: contextMenu.x, top: contextMenu.y }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => {
              setRenameItem({
                id: contextMenu.item.id,
                name: contextMenu.item.name,
                isFolder: contextMenu.item.isFolder
              });
              setContextMenu(null);
            }}
            className="w-full px-4 py-2 text-left text-sm hover:bg-blue-100 flex items-center gap-2"
          >
            ✏️ Rename
          </button>
          {!contextMenu.item.isFolder && (
            <button
              onClick={() => {
                handleCopy(contextMenu.item.id, false);
                setContextMenu(null);
              }}
              className="w-full px-4 py-2 text-left text-sm hover:bg-blue-100 flex items-center gap-2"
            >
              📋 Copy
            </button>
          )}
          <button
            onClick={async () => {
              if (contextMenu.item.isFolder) {
                await fileStorage.deleteFolder(contextMenu.item.id);
              } else {
                await fileStorage.deleteFile(contextMenu.item.id);
              }
              await loadFolder(currentFolderId);
              await loadStorageInfo();
              setContextMenu(null);
            }}
            className="w-full px-4 py-2 text-left text-sm hover:bg-red-100 flex items-center gap-2 text-red-600"
          >
            🗑️ Delete
          </button>
        </div>
      )}

      {/* New Folder Dialog */}
      {showNewFolderDialog && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white border-2 border-gray-400 p-4 w-80">
            <div className="font-bold mb-4">Create New Folder</div>
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Folder name"
              className="w-full px-2 py-1 border border-gray-400 mb-4"
              onKeyDown={(e) => e.key === 'Enter' && handleCreateFolder()}
              autoFocus
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => {
                  setShowNewFolderDialog(false);
                  setNewFolderName('');
                }}
                className="px-4 py-1 border border-gray-400 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateFolder}
                className="px-4 py-1 bg-blue-500 text-white hover:bg-blue-600"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rename Dialog */}
      {renameItem && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white border-2 border-gray-400 p-4 w-80">
            <div className="font-bold mb-4">Rename {renameItem.isFolder ? 'Folder' : 'File'}</div>
            <input
              type="text"
              value={renameItem.name}
              onChange={(e) => setRenameItem({ ...renameItem, name: e.target.value })}
              className="w-full px-2 py-1 border border-gray-400 mb-4"
              onKeyDown={(e) => e.key === 'Enter' && handleRename()}
              autoFocus
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setRenameItem(null)}
                className="px-4 py-1 border border-gray-400 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleRename}
                className="px-4 py-1 bg-blue-500 text-white hover:bg-blue-600"
              >
                Rename
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileBrowser;
