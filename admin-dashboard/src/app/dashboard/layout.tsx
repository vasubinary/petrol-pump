'use client';

import React, { useState, useEffect } from 'react';
import { useSimpleAuth } from '../../context/SimpleAuthContext';
import { useRouter } from 'next/navigation';
import Sidebar from '../../components/layout/Sidebar';
import TopNavigation from '../../components/layout/TopNavigation';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useSimpleAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Only redirect if we're sure the user is not authenticated
    // and we're not in the middle of loading
    if (!isLoading && !isAuthenticated && typeof window !== 'undefined') {
      const token = localStorage.getItem('authToken');
      if (!token) {
        router.push('/');
      }
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      {/* Top Navigation - FIXED AT TOP */}
      <TopNavigation onMenuClick={() => setSidebarOpen(true)} />
      
      {/* Sidebar - COMPLETELY INDEPENDENT */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      {/* Main Content - ULTRA STRICT Containment */}
      <div 
        className="main-content"
        style={{
          marginTop: '64px',
          height: 'calc(100vh - 64px)',
          overflowY: 'auto',
          overflowX: 'hidden',
          width: '100vw',
          maxWidth: '100vw',
          paddingLeft: '0px',
          paddingRight: '0px',
          position: 'relative',
          boxSizing: 'border-box'
        }}
      >
        <main 
          style={{
            width: '100%',
            maxWidth: '100%',
            overflowX: 'hidden',
            boxSizing: 'border-box',
            padding: '0',
            margin: '0'
          }}
        >
          <div 
            style={{
              width: '100%',
              maxWidth: '100%',
              overflowX: 'hidden',
              boxSizing: 'border-box',
              padding: '16px',
              margin: '0'
            }}
          >
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}