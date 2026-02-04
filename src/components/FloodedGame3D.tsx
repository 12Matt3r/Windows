import React, { useEffect, useRef, useState } from 'react';
import { Droplets, Sparkles, Puzzle, HelpCircle } from 'lucide-react';
import { AIGameAssetGenerator } from './AIGameAssetGenerator';
import { AITextAdventureEnhancer } from './AITextAdventureEnhancer';
import { UniversalAIAssistant } from './UniversalAIAssistant';

// Game content component - returns the inner content for the window
const FloodedGameContent: React.FC = () => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [showAssetGenerator, setShowAssetGenerator] = useState(false);
  const [showStoryEnhancer, setShowStoryEnhancer] = useState(false);
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    const handleLoad = () => {
      setIsLoading(false);
    };

    const handleError = () => {
      setHasError(true);
      setIsLoading(false);
    };

    iframe.addEventListener('load', handleLoad);
    iframe.addEventListener('error', handleError);

    return () => {
      iframe.removeEventListener('load', handleLoad);
      iframe.removeEventListener('error', handleError);
    };
  }, []);

  const handleFullscreen = () => {
    if (iframeRef.current) {
      if (iframeRef.current.requestFullscreen) {
        iframeRef.current.requestFullscreen();
      } else if ((iframeRef.current as any).webkitRequestFullscreen) {
        (iframeRef.current as any).webkitRequestFullscreen();
      } else if ((iframeRef.current as any).msRequestFullscreen) {
        (iframeRef.current as any).msRequestFullscreen();
      }
    }
  };

  return (
    <div style={{ 
      height: '100%', 
      width: '100%', 
      position: 'relative', 
      backgroundColor: '#000',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
        color: 'white',
        padding: '15px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '2px solid #333'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Droplets size={24} className="text-cyan-400" />
          <h1 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>FlooDead Horror Game</h1>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={handleFullscreen}
            style={{
              padding: '5px 10px',
              background: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: '4px',
              color: 'white',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            Fullscreen
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{
        flex: 1,
        display: 'flex',
        backgroundColor: '#222'
      }}>
        {/* Game Area */}
        <div style={{
          flex: 2,
          position: 'relative',
          backgroundColor: '#111'
        }}>
          {isLoading && (
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              color: 'white',
              textAlign: 'center'
            }}>
              <Droplets size={40} className="animate-spin mx-auto mb-4" />
              <p>Loading FlooDead Horror Game...</p>
            </div>
          )}
          
          {hasError && (
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              color: 'white',
              textAlign: 'center'
            }}>
              <p>Failed to load game. Please try refreshing the page.</p>
            </div>
          )}

          <iframe
            ref={iframeRef}
            src="/bbwithfriends/bbwithfriends-main/index.html"
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
              backgroundColor: '#000'
            }}
            title="FlooDead Horror Game"
          />
        </div>

        {/* AI Features Sidebar */}
        <div style={{
          width: '300px',
          backgroundColor: '#1a1a1a',
          borderLeft: '2px solid #333',
          padding: '15px',
          overflowY: 'auto'
        }}>
          <h3 style={{ color: 'white', margin: '0 0 15px 0', fontSize: '16px' }}>
            AI-Powered Features
          </h3>
          
          {/* Feature Buttons */}
          <div style={{ marginBottom: '20px' }}>
            <button
              onClick={() => setShowAssetGenerator(!showAssetGenerator)}
              style={{
                width: '100%',
                padding: '10px',
                marginBottom: '8px',
                background: showAssetGenerator ? '#2a5298' : 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.3)',
                borderRadius: '4px',
                color: 'white',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <Sparkles size={16} />
              Asset Generator
            </button>
            
            <button
              onClick={() => setShowStoryEnhancer(!showStoryEnhancer)}
              style={{
                width: '100%',
                padding: '10px',
                marginBottom: '8px',
                background: showStoryEnhancer ? '#2a5298' : 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.3)',
                borderRadius: '4px',
                color: 'white',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <Puzzle size={16} />
              Story Enhancer
            </button>
            
            <button
              onClick={() => setShowAIAssistant(!showAIAssistant)}
              style={{
                width: '100%',
                padding: '10px',
                marginBottom: '8px',
                background: showAIAssistant ? '#2a5298' : 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.3)',
                borderRadius: '4px',
                color: 'white',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <HelpCircle size={16} />
              AI Assistant
            </button>
          </div>

          {/* AI Content Area */}
          <div style={{
            flex: 1,
            overflow: 'auto',
            backgroundColor: '#222'
          }}>
            {showAssetGenerator && (
              <AIGameAssetGenerator context="flooded_horror_survival" />
            )}
            {showStoryEnhancer && (
              <AITextAdventureEnhancer context="flooded_office_horror" />
            )}
            {showAIAssistant && (
              <UniversalAIAssistant context="FlooDead Horror Game" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Main game component (for compatibility)
const FloodedGame3D: React.FC = () => {
  return <FloodedGameContent />;
};

// Utility function to launch the game from anywhere
export const launchFloodedGame = () => {
  const event = new CustomEvent('openFloodedGame');
  window.dispatchEvent(event);
};

export { FloodedGameContent };
export default FloodedGame3D;