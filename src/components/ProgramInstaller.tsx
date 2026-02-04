import { useState, useRef } from 'react';
import { Upload, FileArchive, CheckCircle, XCircle, Loader, Package, Info } from 'lucide-react';
import { installerEngine, type InstallProgress, type InstalledProgram } from '../engine/InstallerEngine';

interface ProgramInstallerProps {
  onInstallComplete?: (program: InstalledProgram) => void;
}

const ProgramInstaller = ({ onInstallComplete }: ProgramInstallerProps) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [installProgress, setInstallProgress] = useState<InstallProgress | null>(null);
  const [installerInfo, setInstallerInfo] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (!['exe', 'msi', 'cab'].includes(extension || '')) {
      setError('Unsupported file type. Please select .exe, .msi, or .cab files.');
      return;
    }

    setSelectedFile(file);
    setError(null);
    setInstallerInfo(null);
    setInstallProgress(null);

    // Analyze installer
    setAnalyzing(true);
    try {
      const metadata = await installerEngine.analyzeInstaller(file);
      setInstallerInfo(metadata);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze installer');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleInstall = async () => {
    if (!selectedFile || !installerInfo) return;

    setInstalling(true);
    setError(null);

    try {
      const program = await installerEngine.installProgram(
        selectedFile,
        installerInfo,
        (progress) => {
          setInstallProgress(progress);
        }
      );

      // Installation complete
      if (onInstallComplete) {
        onInstallComplete(program);
      }

      // Reset after 2 seconds
      setTimeout(() => {
        resetInstaller();
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Installation failed');
    } finally {
      setInstalling(false);
    }
  };

  const resetInstaller = () => {
    setSelectedFile(null);
    setInstallerInfo(null);
    setInstallProgress(null);
    setAnalyzing(false);
    setInstalling(false);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b-2 border-gray-300 bg-gradient-to-b from-blue-100 to-blue-200">
        <div className="flex items-center gap-3">
          <Package size={32} className="text-blue-600" />
          <div>
            <h2 className="text-xl font-bold text-gray-800">Program Installer</h2>
            <p className="text-sm text-gray-600">Install legacy Windows applications (.exe, .msi, .cab)</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {/* File Selection */}
        {!selectedFile && !installProgress && (
          <div className="mb-6">
            <div 
              className="border-4 border-dashed border-gray-300 rounded-lg p-12 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={64} className="mx-auto mb-4 text-gray-400" />
              <p className="text-lg font-semibold text-gray-700 mb-2">
                Drop installer file here or click to browse
              </p>
              <p className="text-sm text-gray-500">
                Supported formats: .exe, .msi, .cab
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".exe,.msi,.cab"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          </div>
        )}

        {/* Analyzing State */}
        {analyzing && (
          <div className="flex items-center justify-center py-12">
            <Loader size={48} className="animate-spin text-blue-600" />
            <span className="ml-3 text-lg text-gray-700">Analyzing installer...</span>
          </div>
        )}

        {/* Installer Information */}
        {installerInfo && !installing && !installProgress && (
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded">
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                <Info size={20} />
                Installer Information
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Program Name:</span>
                  <span className="font-semibold">{installerInfo.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Version:</span>
                  <span className="font-semibold">{installerInfo.version}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Publisher:</span>
                  <span className="font-semibold">{installerInfo.publisher}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Installer Size:</span>
                  <span className="font-semibold">{formatFileSize(installerInfo.installSize)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Required Space:</span>
                  <span className="font-semibold">{formatFileSize(installerInfo.requiredSpace)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Target Directory:</span>
                  <span className="font-semibold text-xs">{installerInfo.targetDirectory}</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-green-50 border-2 border-green-200 rounded">
              <h4 className="font-bold text-gray-800 mb-2">Installation Details</h4>
              <div className="text-sm space-y-1">
                <p className="text-gray-700">{installerInfo.description}</p>
                <p className="text-gray-600 mt-2">
                  <strong>Files to be installed:</strong> {installerInfo.fileList.length} file(s)
                </p>
                <p className="text-gray-600">
                  <strong>Registry keys:</strong> {installerInfo.registryKeys.length} key(s)
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleInstall}
                className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold border-2 border-blue-800 shadow-md hover:shadow-lg transition-all"
              >
                Install Program
              </button>
              <button
                onClick={resetInstaller}
                className="px-6 py-3 bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold border-2 border-gray-500 shadow-md hover:shadow-lg transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Installation Progress */}
        {installProgress && (
          <div className="space-y-4">
            <div className="p-6 bg-white border-2 border-gray-300 rounded">
              <h3 className="font-bold text-gray-800 mb-4 text-center text-lg">
                {installProgress.stage === 'complete' ? 'Installation Complete!' : 'Installing...'}
              </h3>

              {/* Progress Bar */}
              <div className="w-full h-8 bg-gray-200 border-2 border-gray-400 mb-4">
                <div
                  className={`h-full transition-all duration-500 flex items-center justify-center ${
                    installProgress.stage === 'complete'
                      ? 'bg-gradient-to-r from-green-400 to-green-600'
                      : installProgress.stage === 'error'
                      ? 'bg-gradient-to-r from-red-400 to-red-600'
                      : 'bg-gradient-to-r from-blue-400 to-blue-600'
                  }`}
                  style={{ width: `${installProgress.progress}%` }}
                >
                  <span className="text-white font-bold text-sm">
                    {installProgress.progress}%
                  </span>
                </div>
              </div>

              {/* Status Message */}
              <div className="flex items-center justify-center gap-2 text-gray-700">
                {installProgress.stage === 'complete' && (
                  <CheckCircle size={24} className="text-green-600" />
                )}
                {installProgress.stage === 'error' && (
                  <XCircle size={24} className="text-red-600" />
                )}
                {installProgress.stage !== 'complete' && installProgress.stage !== 'error' && (
                  <Loader size={24} className="animate-spin text-blue-600" />
                )}
                <span className="font-semibold">{installProgress.message}</span>
              </div>

              {installProgress.error && (
                <div className="mt-4 p-3 bg-red-100 border-2 border-red-300 rounded">
                  <p className="text-red-800 text-sm">{installProgress.error}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="p-4 bg-red-50 border-2 border-red-300 rounded flex items-start gap-3">
            <XCircle size={24} className="text-red-600 flex-shrink-0 mt-1" />
            <div>
              <h4 className="font-bold text-red-800 mb-1">Installation Error</h4>
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Info Box */}
        {!selectedFile && !installProgress && (
          <div className="mt-6 p-4 bg-yellow-50 border-2 border-yellow-200 rounded">
            <h4 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
              <FileArchive size={20} />
              Supported Formats
            </h4>
            <ul className="text-sm text-gray-700 space-y-1 ml-6 list-disc">
              <li><strong>.EXE</strong> - Windows executable installers (NSIS, Inno Setup, InstallShield)</li>
              <li><strong>.MSI</strong> - Microsoft Windows Installer packages</li>
              <li><strong>.CAB</strong> - Cabinet archive files with system libraries</li>
            </ul>
            <p className="mt-3 text-xs text-gray-600">
              Note: Compatibility mode must be enabled in Control Panel for best results.
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t-2 border-gray-300 bg-gray-100 text-xs text-gray-600 text-center">
        Windows 97 Ultimate Program Installer - Supports legacy Windows XP/Vista applications
      </div>
    </div>
  );
};

export default ProgramInstaller;
