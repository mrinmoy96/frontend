// src/app/page.tsx (if using Next.js App Router)
// OR src/App.tsx (if using Create React App)

'use client'; // Required for Next.js App Router when using client components

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { WebSocketProvider } from '@/components/providers/WebSocketProvider';
import { Layout } from '@/components/layout/Layout';
import { LoadingScreen } from '@/components/common/LoadingScreen';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { MaintenanceMode } from '@/components/common/MaintenanceMode';
import '@/styles/globals.css';

// Initialize QueryClient
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      refetchOnWindowFocus: false,
    },
  },
});

// Main App Component
export default function App() {
  const router = useRouter();
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(true);
  const [isMaintenance, setIsMaintenance] = useState(false);
  const [appVersion, setAppVersion] = useState('1.0.0');

  // Check for maintenance mode and app version on mount
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Check maintenance mode
        const maintenanceResponse = await fetch('/api/health');
        if (maintenanceResponse.status === 503) {
          setIsMaintenance(true);
          return;
        }

        // Check for app updates
        const storedVersion = localStorage.getItem('app_version');
        const currentVersion = process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0';
        
        if (storedVersion !== currentVersion) {
          // Clear cache and update version
          localStorage.setItem('app_version', currentVersion);
          sessionStorage.clear();
          
          // Notify user about update
          console.log(`App updated from ${storedVersion || 'unknown'} to ${currentVersion}`);
        }
        
        setAppVersion(currentVersion);

        // Load user preferences
        const loadPreferences = () => {
          const theme = localStorage.getItem('theme') || 'light';
          document.documentElement.setAttribute('data-theme', theme);
        };

        loadPreferences();

        // Simulate initial loading
        setTimeout(() => setIsLoading(false), 1000);

      } catch (error) {
        console.error('Failed to initialize app:', error);
        setIsLoading(false);
      }
    };

    initializeApp();

    // Handle offline/online status
    const handleOnline = () => {
      console.log('App is back online');
      queryClient.refetchQueries();
    };

    const handleOffline = () => {
      console.warn('App is offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Cleanup
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Handle route changes
  useEffect(() => {
    const handleRouteChange = () => {
      // Scroll to top on route change
      window.scrollTo(0, 0);
      
      // Track page view (if analytics enabled)
      if (typeof window !== 'undefined' && (window as any).gtag) {
        (window as any).gtag('config', process.env.NEXT_PUBLIC_GA_TRACKING_ID, {
          page_path: pathname,
        });
      }
    };

    handleRouteChange();
  }, [pathname]);

  // Handle beforeunload to save state
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      // Save any unsaved data
      const hasUnsavedChanges = false; // Implement your logic here
      
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
        return e.returnValue;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  // Show loading screen
  if (isLoading) {
    return <LoadingScreen message="Loading ReachInbox..." />;
  }

  // Show maintenance mode
  if (isMaintenance) {
    return <MaintenanceMode />;
  }

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <WebSocketProvider>
              <div className="app-container" data-version={appVersion}>
                {/* Global Toaster/Notifications */}
                <Toaster
                  position="top-right"
                  toastOptions={{
                    duration: 5000,
                    style: {
                      background: '#363636',
                      color: '#fff',
                    },
                    success: {
                      duration: 3000,
                      iconTheme: {
                        primary: '#10b981',
                        secondary: '#fff',
                      },
                    },
                    error: {
                      duration: 5000,
                      iconTheme: {
                        primary: '#ef4444',
                        secondary: '#fff',
                      },
                    },
                  }}
                />

                {/* Main Layout */}
                <Layout>
                  {/* Render children via Next.js App Router */}
                  {/* This is where your pages will be rendered */}
                </Layout>

                {/* Developer Tools (only in development) */}
                {process.env.NODE_ENV === 'development' && (
                  <>
                    <ReactQueryDevtools initialIsOpen={false} />
                    <div className="dev-indicator">
                      <span className="env-badge">DEV</span>
                      <span className="version-badge">v{appVersion}</span>
                    </div>
                  </>
                )}

                {/* Analytics Script (if enabled) */}
                {process.env.NEXT_PUBLIC_ENABLE_ANALYTICS && (
                  <script
                    async
                    src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_TRACKING_ID}`}
                  />
                )}
              </div>
            </WebSocketProvider>
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

// If using Create React App instead of Next.js, use this structure:
/*
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Schedule from './pages/Schedule';
import Campaigns from './pages/Campaigns';
import Templates from './pages/Templates';
import Analytics from './pages/Analytics';
import Login from './pages/Login';
import ProtectedRoute from './components/auth/ProtectedRoute';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/schedule" element={
          <ProtectedRoute>
            <Schedule />
          </ProtectedRoute>
        } />
        <Route path="/campaigns" element={
          <ProtectedRoute>
            <Campaigns />
          </ProtectedRoute>
        } />
        <Route path="/templates" element={
          <ProtectedRoute>
            <Templates />
          </ProtectedRoute>
        } />
        <Route path="/analytics" element={
          <ProtectedRoute>
            <Analytics />
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;
*/