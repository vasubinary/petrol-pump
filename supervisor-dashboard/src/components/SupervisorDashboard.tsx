'use client';

import React, { useState, useEffect } from 'react';
import GiftManagement from './dashboard/GiftManagement';
import GiftRedemption from './dashboard/GiftRedemption';
import QRCodeGenerator from './QRCodeGenerator';
import UnifiedUserManagement from './UnifiedUserManagement';
import UserRegistration from './UserRegistration';
import { useSupervisor } from '../context/SupervisorContext';

interface SupervisorDashboardProps {
  onLogout: () => void;
}

export default function SupervisorDashboard({ onLogout }: SupervisorDashboardProps) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { currentSupervisor } = useSupervisor();

  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: '📊', path: '/' },
    { id: 'gifts', name: 'Gift Management', icon: '🎁', path: '/gifts' },
    { id: 'users', name: 'User Management', icon: '👥', path: '/users' },
    { id: 'redemption', name: 'Gift Redemption', icon: '🔄', path: '/redemption' },
    { id: 'qr', name: 'QR Generator', icon: '📱', path: '/qr' }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'gifts':
        return <GiftManagement onUpdate={() => {}} />;
      case 'users':
        return <UnifiedUserManagement />;
      case 'redemption':
        return <GiftRedemption onUpdate={() => {}} />;
      case 'qr':
        return <QRCodeGenerator />;
      default:
        return <DashboardOverview />;
    }
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Fixed Sidebar */}
      <div className="fixed left-0 top-0 bottom-0 w-64 bg-white shadow-lg z-50 flex flex-col">
        {/* Sidebar Header */}
        <div className="flex items-center justify-center h-16 px-4 bg-blue-600">
          <h2 className="text-lg font-semibold text-white">Supervisor Panel</h2>
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 overflow-y-auto">
          <div className="space-y-2">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 ${
                  activeTab === item.id
                    ? 'bg-blue-100 text-blue-700 border-r-2 border-blue-500'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <span className="mr-3 text-lg">{item.icon}</span>
                {item.name}
              </button>
            ))}
          </div>
        </nav>

        {/* Sidebar Footer - Fixed to Bottom */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="text-xs text-gray-500 text-center">
            <p>Supervisor Dashboard v1.0</p>
            <p>© 2024 MyFuel</p>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 ml-64 h-full flex flex-col">
        {/* Top Navigation Bar */}
        <div className="bg-white shadow-sm border-b fixed top-0 left-64 right-0 z-30">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 lg:hidden"
                >
                  <span className="sr-only">Open sidebar</span>
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
                <div className="flex-shrink-0 flex items-center ml-4 lg:ml-0">
                  <h1 className="text-xl font-semibold text-gray-900">Supervisor Dashboard</h1>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-medium">S</span>
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-sm font-medium text-gray-700">Supervisor</p>
                    <p className="text-xs text-gray-500">supervisor@myfuel.com</p>
                  </div>
                </div>
                <button
                  onClick={onLogout}
                  className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-md text-sm font-medium"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Page Content */}
        <div className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pt-24 overflow-hidden flex flex-col">
          {renderContent()}
        </div>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}

function DashboardOverview() {
  const { currentSupervisor } = useSupervisor();
  const [stats, setStats] = useState({
    totalGifts: 0,
    registeredUsers: 0,
    redemptionsToday: 0,
    pointsIssued: 0
  });
  
  // Form modal states
  const [showGiftForm, setShowGiftForm] = useState(false);
  const [showUserForm, setShowUserForm] = useState(false);
  const [showRedemptionForm, setShowRedemptionForm] = useState(false);

  useEffect(() => {
    // Fetch dashboard stats
    const fetchStats = async () => {
      try {
        const [giftsRes, usersRes, customersRes, redemptionsRes] = await Promise.all([
          fetch('http://localhost:8000/api/rewards'),
          fetch('http://localhost:8000/api/users'),
          fetch('http://localhost:8000/api/users?role=Customer'),
          fetch('http://localhost:8000/api/transactions')
        ]);

        const giftsData = await giftsRes.json();
        const usersData = await usersRes.json();
        const customersData = await customersRes.json();
        const redemptionsData = await redemptionsRes.json();

        // Filter data based on supervisor role
        let filteredUsers = usersData.success ? usersData.data : [];
        if (currentSupervisor && currentSupervisor.role === 'Supervisor') {
          // Filter to show only employees assigned to this supervisor and customers
          filteredUsers = usersData.success ? usersData.data.filter((user: any) => 
            (user.role === 'Employee' && user.supervisorId === currentSupervisor.id) ||
            user.role === 'Customer'
          ) : [];
        }

        setStats({
          totalGifts: giftsData.success ? giftsData.data.length : 0,
          registeredUsers: filteredUsers.length, // Show only supervisor's employees
          redemptionsToday: redemptionsData.success ? redemptionsData.data.length : 0,
          pointsIssued: customersData.success ? customersData.data.reduce((sum, c) => sum + (c.totalPoints || 0), 0) : 0
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="md:flex md:items-center md:justify-between">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
            Dashboard Overview
            {currentSupervisor && (
              <span className="text-lg font-normal text-blue-600 ml-2">
                - {currentSupervisor.firstName} {currentSupervisor.lastName}
              </span>
            )}
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {currentSupervisor && currentSupervisor.role === 'Supervisor' 
              ? "Monitor your assigned employees and gift management system"
              : "Monitor your gift management and customer loyalty system"
            }
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                  <span className="text-white text-sm">🎁</span>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Gifts</dt>
                  <dd className="text-lg font-medium text-gray-900">{stats.totalGifts}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                  <span className="text-white text-sm">👥</span>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    {currentSupervisor && currentSupervisor.role === 'Supervisor' ? 'My Employees' : 'System Users'}
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">{stats.registeredUsers}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-yellow-500 rounded-md flex items-center justify-center">
                  <span className="text-white text-sm">🔄</span>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Redemptions Today</dt>
                  <dd className="text-lg font-medium text-gray-900">{stats.redemptionsToday}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-purple-500 rounded-md flex items-center justify-center">
                  <span className="text-white text-sm">⭐</span>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Points Issued</dt>
                  <dd className="text-lg font-medium text-gray-900">{stats.pointsIssued.toLocaleString()}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

             {/* Quick Actions */}
             <div className="bg-white shadow rounded-lg">
               <div className="px-4 py-5 sm:p-6">
                 <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Quick Actions</h3>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                   <button 
                     onClick={() => setShowGiftForm(true)}
                     className="p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors group"
                   >
                     <div className="text-center">
                       <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">🎁</div>
                       <div className="font-medium text-gray-900 mb-1">Add New Gift</div>
                       <div className="text-sm text-gray-500">Create gift with image and points</div>
                     </div>
                   </button>

                   <button 
                     onClick={() => setShowUserForm(true)}
                     className="p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors group"
                   >
                     <div className="text-center">
                       <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">👤</div>
                       <div className="font-medium text-gray-900 mb-1">Register User</div>
                       <div className="text-sm text-gray-500">Add new customer with QR code</div>
                     </div>
                   </button>

                   <button 
                     onClick={() => setShowRedemptionForm(true)}
                     className="p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-yellow-500 hover:bg-yellow-50 transition-colors group"
                   >
                     <div className="text-center">
                       <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">🔄</div>
                       <div className="font-medium text-gray-900 mb-1">Process Redemption</div>
                       <div className="text-sm text-gray-500">Scan QR or search by mobile</div>
                     </div>
                   </button>
                 </div>
               </div>
             </div>

      {/* Recent Activity */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Recent Activity</h3>
          <div className="flow-root">
            <ul className="-mb-8">
              <li>
                <div className="relative pb-8">
                  <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true"></span>
                  <div className="relative flex space-x-3">
                    <div>
                      <span className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center ring-8 ring-white">
                        <span className="text-white text-xs">🎁</span>
                      </span>
                    </div>
                    <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                      <div>
                        <p className="text-sm text-gray-500">New gift <span className="font-medium text-gray-900">"Free Coffee"</span> added to inventory</p>
                      </div>
                      <div className="text-right text-sm whitespace-nowrap text-gray-500">
                        <time>2h ago</time>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
              <li>
                <div className="relative pb-8">
                  <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true"></span>
                  <div className="relative flex space-x-3">
                    <div>
                      <span className="h-8 w-8 rounded-full bg-green-500 flex items-center justify-center ring-8 ring-white">
                        <span className="text-white text-xs">👤</span>
                      </span>
                    </div>
                    <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                      <div>
                        <p className="text-sm text-gray-500">New user <span className="font-medium text-gray-900">"John Doe"</span> registered</p>
                      </div>
                      <div className="text-right text-sm whitespace-nowrap text-gray-500">
                        <time>4h ago</time>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
              <li>
                <div className="relative">
                  <div className="relative flex space-x-3">
                    <div>
                      <span className="h-8 w-8 rounded-full bg-yellow-500 flex items-center justify-center ring-8 ring-white">
                        <span className="text-white text-xs">🔄</span>
                      </span>
                    </div>
                    <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                      <div>
                        <p className="text-sm text-gray-500">Gift redemption processed for <span className="font-medium text-gray-900">"Jane Smith"</span></p>
                      </div>
                      <div className="text-right text-sm whitespace-nowrap text-gray-500">
                        <time>6h ago</time>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            </ul>
           </div>
         </div>
       </div>

       {/* Gift Form Modal - Using existing GiftManagement form */}
       {showGiftForm && (
         <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
           <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
             <div className="mt-3">
               <div className="flex justify-between items-center mb-4">
                 <h3 className="text-lg font-medium text-gray-900">Add New Gift</h3>
                 <button
                   onClick={() => setShowGiftForm(false)}
                   className="text-gray-400 hover:text-gray-600"
                 >
                   <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                   </svg>
                 </button>
               </div>
               
               {/* Render GiftManagement form content */}
               <GiftManagement />
             </div>
           </div>
         </div>
       )}

       {/* User Form Modal - Using existing UserRegistration form */}
       {showUserForm && (
         <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
           <div className="relative top-10 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white">
             <div className="mt-3">
               <div className="flex justify-between items-center mb-4">
                 <h3 className="text-lg font-medium text-gray-900">Register New User</h3>
                 <button
                   onClick={() => setShowUserForm(false)}
                   className="text-gray-400 hover:text-gray-600"
                 >
                   <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                   </svg>
                 </button>
               </div>
               
               {/* Render UserRegistration form content */}
               <UserRegistration />
             </div>
           </div>
         </div>
       )}

       {/* Redemption Form Modal - Using existing GiftRedemption form */}
       {showRedemptionForm && (
         <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
           <div className="relative top-10 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white">
             <div className="mt-3">
               <div className="flex justify-between items-center mb-4">
                 <h3 className="text-lg font-medium text-gray-900">Process Redemption</h3>
                 <button
                   onClick={() => setShowRedemptionForm(false)}
                   className="text-gray-400 hover:text-gray-600"
                 >
                   <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                   </svg>
                 </button>
               </div>
               
               {/* Render GiftRedemption form content */}
               <GiftRedemption />
             </div>
           </div>
         </div>
       )}
     </div>
   );
 }
