/**
 * Simple program windows for launched applications
 */

import { FileText, Image, Music, Bomb } from 'lucide-react';

// Notepad XP
export const NotepadXP = () => {
  return (
    <div className="h-full flex flex-col bg-white">
      <div className="flex-1 p-2">
        <textarea
          className="w-full h-full p-2 border-2 border-gray-300 font-mono text-sm resize-none focus:outline-none focus:border-blue-500"
          placeholder="Type your text here..."
          defaultValue="Windows 97 Ultimate - Notepad XP

This is a simulated Notepad application running in compatibility mode.

Features:
- Simple text editing
- Windows 97/XP compatible
- Monospace font
- Classic interface

Start typing to edit this document..."
        />
      </div>
      <div className="px-2 py-1 border-t-2 border-gray-300 bg-gray-100 text-xs text-gray-600">
        Ln 1, Col 1 | Windows (CRLF) | UTF-8
      </div>
    </div>
  );
};

// Paint Classic
export const PaintClassic = () => {
  return (
    <div className="h-full flex flex-col bg-white">
      <div className="p-4 border-b-2 border-gray-300 bg-gradient-to-b from-gray-100 to-gray-200">
        <div className="flex items-center gap-3">
          <Image size={32} className="text-blue-600" />
          <div>
            <h2 className="text-xl font-bold text-gray-800">Paint Classic</h2>
            <p className="text-sm text-gray-600">Simple drawing application</p>
          </div>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300">
        <div className="text-center">
          <Image size={64} className="mx-auto mb-4 text-gray-500" />
          <p className="text-gray-700 font-semibold mb-2">Paint Canvas</p>
          <p className="text-sm text-gray-600">Drawing tools would appear here</p>
          <p className="text-xs text-gray-500 mt-4">
            This is a simulated Paint application<br />
            Full drawing functionality would be available in a complete implementation
          </p>
        </div>
      </div>
      <div className="p-2 border-t-2 border-gray-300 bg-gray-100 text-xs text-gray-600">
        Tools: Brush, Pencil, Eraser, Fill, Text | Colors: 16 | Canvas: 640x480
      </div>
    </div>
  );
};

// Windows Media Player
export const MediaPlayer = () => {
  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-blue-900 to-purple-900 text-white">
      <div className="p-4 border-b border-blue-700">
        <div className="flex items-center gap-3">
          <Music size={32} className="text-blue-300" />
          <div>
            <h2 className="text-xl font-bold">Windows Media Player</h2>
            <p className="text-sm text-blue-200">Version 11.0</p>
          </div>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center">
          <Music size={96} className="mx-auto mb-6 text-blue-300" />
          <p className="text-lg font-semibold mb-3">No Media Loaded</p>
          <p className="text-sm text-blue-200 mb-6">
            Select a file to play music or videos
          </p>
          <div className="space-y-2 text-left bg-blue-900/50 p-4 rounded-lg">
            <p className="text-xs text-blue-200">Supported formats:</p>
            <p className="text-xs text-blue-300">Audio: MP3, WAV, WMA</p>
            <p className="text-xs text-blue-300">Video: AVI, MPEG, WMV</p>
          </div>
        </div>
      </div>
      <div className="p-3 border-t border-blue-700 bg-blue-950/50">
        <div className="flex justify-center gap-3">
          <button className="px-4 py-2 bg-blue-700 hover:bg-blue-600 rounded text-sm font-semibold">
            ⏮ Previous
          </button>
          <button className="px-4 py-2 bg-blue-500 hover:bg-blue-400 rounded text-sm font-semibold">
            ▶ Play
          </button>
          <button className="px-4 py-2 bg-blue-700 hover:bg-blue-600 rounded text-sm font-semibold">
            ⏭ Next
          </button>
        </div>
      </div>
    </div>
  );
};

// Minesweeper XP
export const MinesweeperXP = () => {
  const createGrid = () => {
    const rows = 9;
    const cols = 9;
    const grid = [];
    
    for (let i = 0; i < rows; i++) {
      const row = [];
      for (let j = 0; j < cols; j++) {
        row.push(
          <div
            key={`${i}-${j}`}
            className="w-8 h-8 border-2 border-gray-400 bg-gradient-to-br from-gray-200 to-gray-300 hover:from-gray-300 hover:to-gray-400 cursor-pointer flex items-center justify-center text-xs font-bold"
          >
            {/* Cell content would be revealed on click */}
          </div>
        );
      }
      grid.push(
        <div key={i} className="flex">
          {row}
        </div>
      );
    }
    
    return grid;
  };

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="p-4 border-b-2 border-gray-300 bg-gradient-to-b from-gray-100 to-gray-200">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Bomb size={32} className="text-red-600" />
            <div>
              <h2 className="text-xl font-bold text-gray-800">Minesweeper XP</h2>
              <p className="text-sm text-gray-600">Classic puzzle game</p>
            </div>
          </div>
          <div className="flex gap-4 text-sm">
            <div className="px-3 py-1 bg-black text-red-500 font-mono font-bold border-2 border-gray-400">
              010
            </div>
            <button className="px-3 py-1 bg-gradient-to-b from-yellow-400 to-yellow-500 border-2 border-gray-400 hover:from-yellow-500 hover:to-yellow-600 font-bold">
              🙂
            </button>
            <div className="px-3 py-1 bg-black text-red-500 font-mono font-bold border-2 border-gray-400">
              000
            </div>
          </div>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300 p-4">
        <div className="border-4 border-gray-400 p-2 bg-gray-300">
          {createGrid()}
        </div>
      </div>
      <div className="p-2 border-t-2 border-gray-300 bg-gray-100 text-xs text-gray-600">
        Left-click to reveal | Right-click to flag | Beginner: 9x9 grid, 10 mines
      </div>
    </div>
  );
};

// Generic program window for unknown programs
export const GenericProgram = ({ name, icon }: { name: string; icon: string }) => {
  return (
    <div className="h-full flex flex-col bg-white">
      <div className="p-4 border-b-2 border-gray-300 bg-gradient-to-b from-blue-100 to-blue-200">
        <div className="flex items-center gap-3">
          <div className="text-4xl">{icon}</div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">{name}</h2>
            <p className="text-sm text-gray-600">Legacy Application</p>
          </div>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4">{icon}</div>
          <p className="text-lg font-semibold text-gray-800 mb-2">{name}</p>
          <p className="text-sm text-gray-600 mb-4">
            This program is running in Windows 97 Ultimate compatibility mode.
          </p>
          <div className="bg-white border-2 border-gray-300 p-4 text-left">
            <p className="text-xs text-gray-700 font-semibold mb-2">Program Information:</p>
            <p className="text-xs text-gray-600">
              • Running in compatibility layer<br />
              • Supports Windows 97/XP/Vista<br />
              • Full functionality would be available in complete implementation
            </p>
          </div>
        </div>
      </div>
      <div className="p-2 border-t-2 border-gray-300 bg-gray-100 text-xs text-gray-600 text-center">
        Windows 97 Ultimate - Program Compatibility Mode
      </div>
    </div>
  );
};
