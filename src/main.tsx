import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ErrorBoundary } from './components/ErrorBoundary.tsx'
import { pwaManager } from './utils/pwa/pwaManager.ts'
import './index.css'
import App from './App.tsx'

// Initialize PWA features
const initializePWA = async () => {
  try {
    // Register service worker
    await pwaManager.registerServiceWorker();
    console.log('PWA initialized successfully');
    
    // Request persistent storage
    if ('storage' in navigator && 'persist' in navigator.storage) {
      await pwaManager.requestPersistentStorage();
    }
    
    // Set up PWA event listeners
    window.addEventListener('online', () => {
      console.log('App is back online');
      // Trigger background sync if needed
      window.dispatchEvent(new CustomEvent('pwa-online'));
    });
    
    window.addEventListener('offline', () => {
      console.log('App is offline');
      window.dispatchEvent(new CustomEvent('pwa-offline'));
    });
    
  } catch (error) {
    console.warn('PWA initialization failed:', error);
    // Continue without PWA features
  }
};

// Initialize the app
const initializeApp = async () => {
  // Initialize PWA features
  await initializePWA();
  
  // Render the React app
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>,
  );
};

// Start the application
initializeApp();

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
  // Prevent the default browser behavior
  event.preventDefault();
});

// Handle uncaught errors
window.addEventListener('error', (event) => {
  console.error('Uncaught error:', event.error);
});

console.log('Windows 97 Ultimate - Stage 2 PWA Features Loading...');