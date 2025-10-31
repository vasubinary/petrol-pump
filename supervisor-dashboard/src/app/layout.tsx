import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Petrol Pump Management - Supervisor Dashboard',
  description: 'Modern supervisor dashboard for petrol pump management system',
  keywords: 'petrol pump, management, supervisor, dashboard, fuel station',
  authors: [{ name: 'Petrol Pump Management System' }],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} h-full bg-gray-50 antialiased`}>
        <Providers>
        <div className="min-h-full">
          {children}
        </div>
        </Providers>
      </body>
    </html>
  );
}