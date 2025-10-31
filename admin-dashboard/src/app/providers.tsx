'use client';

import React from 'react';
import { SimpleAuthProvider } from '../context/SimpleAuthContext';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SimpleAuthProvider>
      {children}
    </SimpleAuthProvider>
  );
}
