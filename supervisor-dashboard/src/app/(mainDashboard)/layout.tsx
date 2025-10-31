"use client";

import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";

export default function MainDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // Only redirect if we're mounted and auth is definitely not loading
    // Give it more time for auth to initialize, especially after login
    if (mounted && !loading) {
      const timer = setTimeout(() => {
        // Only check localStorage on client side
        if (typeof window === "undefined") {
          return;
        }

        // Check both user state and localStorage to avoid race conditions
        const token = localStorage.getItem("authToken");
        const supervisorData = localStorage.getItem("supervisorData");

        // Only redirect if BOTH user state is null AND localStorage is empty
        // If localStorage has data but user is null, it means AuthContext is still loading
        // Don't redirect in that case - wait for AuthContext to initialize
        if (!user && !token && !supervisorData) {
          console.log("Dashboard: No auth data found, redirecting to login");
          router.push("/");
        } else if (!user && (token || supervisorData)) {
          // We have localStorage data but user state isn't loaded yet
          // This is normal after login - AuthContext is still initializing
          console.log(
            "Dashboard: Has localStorage data but user state not loaded yet, waiting..."
          );
        }
      }, 800); // Increased delay to allow auth context to fully initialize after login

      return () => clearTimeout(timer);
    }
  }, [user, loading, router, mounted]);

  // Show loading while initializing or not mounted yet
  if (!mounted || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Check if we have auth data in localStorage (even if user state hasn't loaded yet)
  // This prevents redirect loops after login
  let hasAuthData = false;
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("authToken");
    const supervisorData = localStorage.getItem("supervisorData");
    hasAuthData = !!(token && supervisorData);
  }

  // If no user after loading AND no localStorage data, show redirecting message
  // But if we have localStorage data, wait a bit longer for user state to load
  if (!user && !hasAuthData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Redirecting...</p>
        </div>
      </div>
    );
  }

  // If we have localStorage data but user state isn't loaded yet, show loading
  // This gives AuthContext time to initialize the user from localStorage
  if (!user && hasAuthData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading user data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <div className="lg:pl-64">
        <Header />
        <main className="py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
