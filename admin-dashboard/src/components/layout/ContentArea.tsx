'use client';

import React from 'react';

interface ContentAreaProps {
  children: React.ReactNode;
  className?: string;
}

export default function ContentArea({ children, className = '' }: ContentAreaProps) {
  return (
    <div className={`flex-1 lg:ml-64 ${className}`}>
      <main className="p-4 lg:p-6">
        {children}
      </main>
    </div>
  );
}
