'use client';

import React, { useState, useEffect } from 'react';
import { SmartSearch, SearchResult } from '../utils/smartSearch';

interface User {
  id: string;
  name: string;
  phone: string;
  vehicleNumber: string;
  totalPoints: number;
  email?: string;
}

export default function QRCodeGenerator() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [searchResults, setSearchResults] = useState<SearchResult<User>[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchSuggestions, setSearchSuggestions] = useState<string[]>([]);
  const [qrCodeData, setQrCodeData] = useState<string>('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:3001/api/customers/location/Main%20Branch');
      const data = await response.json();
      
      if (data.success) {
        setUsers(data.data);
        
        // Generate search suggestions
        const suggestions = SmartSearch.getSearchSuggestions(data.data, ['name', 'phone', 'vehicleNumber', 'email']);
        setSearchSuggestions(suggestions);
        
        // Apply smart search if there's a search term
        if (searchTerm.trim()) {
          const results = SmartSearch.searchUsers(data.data, searchTerm);
          setSearchResults(results);
        } else {
          setSearchResults([]);
        }
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateQRCode = (user: User) => {
    setSelectedUser(user);
    // Generate QR code data with customer information
    const qrData = {
      customerId: user.id,
      name: user.name,
      phone: user.phone,
      vehicleNumber: user.vehicleNumber,
      totalPoints: user.totalPoints
    };
    setQrCodeData(JSON.stringify(qrData));
  };

  const downloadQRCode = () => {
    if (!selectedUser) return;
    
    // In a real app, you would generate an actual QR code image
    const qrData = {
      user: selectedUser.userName,
      mobile: selectedUser.mobileNumber,
      vehicle: selectedUser.vehicleNumber,
      points: selectedUser.loyaltyPoints,
      timestamp: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(qrData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedUser.name}_QR_Data.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const printQRCode = () => {
    if (!selectedUser) return;
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>QR Code - ${selectedUser.name}</title>
            <style>
              body { font-family: Arial, sans-serif; text-align: center; padding: 20px; }
              .qr-container { border: 2px solid #000; padding: 20px; margin: 20px auto; max-width: 300px; }
              .qr-placeholder { 
                width: 200px; height: 200px; 
                border: 2px dashed #ccc; 
                margin: 20px auto; 
                display: flex; 
                align-items: center; 
                justify-content: center;
                background: #f9f9f9;
              }
              .user-info { margin: 10px 0; }
              .qr-data { 
                background: #f5f5f5; 
                padding: 10px; 
                margin: 10px 0; 
                font-family: monospace; 
                font-size: 12px;
                word-break: break-all;
              }
            </style>
          </head>
          <body>
            <h2>Customer QR Code</h2>
            <div class="qr-container">
              <div class="qr-placeholder">
                <div>QR Code Placeholder</div>
              </div>
              <div class="user-info">
                <strong>Name:</strong> ${selectedUser.name}<br>
                <strong>Mobile:</strong> ${selectedUser.phone}<br>
                <strong>Vehicle:</strong> ${selectedUser.vehicleNumber}<br>
                <strong>Points:</strong> ${selectedUser.totalPoints}
              </div>
              <div class="qr-data">
                ${qrCodeData}
              </div>
            </div>
            <p><em>Scan this QR code for quick customer identification</em></p>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const filteredUsers = searchTerm && searchResults.length > 0 
    ? searchResults.map(result => result.item)
    : users;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="md:flex md:items-center md:justify-between">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
            QR Code Generator
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Generate QR codes for registered customers for quick identification
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User List */}
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">Select Customer</h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">
              Choose a customer to generate their QR code
            </p>
          </div>

          {/* Search */}
          <div className="px-4 pb-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Smart search: name, mobile, vehicle, email..."
                value={searchTerm}
                onChange={(e) => {
                  const value = e.target.value;
                  setSearchTerm(value);
                  setShowSuggestions(value.length > 0);
                  
                  // Trigger search when user types
                  if (value.trim()) {
                    const results = SmartSearch.searchUsers(users, value);
                    setSearchResults(results);
                  } else {
                    setSearchResults([]);
                  }
                }}
                onFocus={() => setShowSuggestions(searchTerm.length > 0)}
                onBlur={(e) => {
                  // Only hide suggestions if the blur is not caused by clicking on a suggestion
                  if (!e.relatedTarget || !e.relatedTarget.closest('.suggestion-dropdown')) {
                    setTimeout(() => setShowSuggestions(false), 150);
                  }
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
              
              {/* Search Suggestions Dropdown */}
              {showSuggestions && searchSuggestions.length > 0 && (
                <div className="suggestion-dropdown absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
                  {searchSuggestions
                    .filter(suggestion => 
                      suggestion.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .slice(0, 8)
                    .map((suggestion, index) => (
                      <div
                        key={index}
                        className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                        onMouseDown={(e) => {
                          e.preventDefault(); // Prevent input blur
                          setSearchTerm(suggestion);
                          setShowSuggestions(false);
                        }}
                      >
                        {suggestion}
                      </div>
                    ))}
                </div>
              )}
              
              {/* Search Results Info */}
              {searchTerm && searchResults.length > 0 && (
                <div className="mt-2 text-sm text-gray-600">
                  Found {searchResults.length} result(s) for "{searchTerm}"
                </div>
              )}
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {filteredUsers.map((user) => {
              const searchResult = searchResults.find(r => r.item.id === user.id);
              return (
                <div
                  key={user.id}
                  className={`px-4 py-3 border-b border-gray-200 cursor-pointer hover:bg-gray-50 ${
                    selectedUser?.id === user.id ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => generateQRCode(user)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {searchResult?.highlights?.name ? (
                          <span dangerouslySetInnerHTML={{ __html: searchResult.highlights.name }} />
                        ) : (
                          user.name
                        )}
                      </div>
                      <div className="text-sm text-gray-500">
                        {searchResult?.highlights?.phone ? (
                          <span dangerouslySetInnerHTML={{ __html: searchResult.highlights.phone }} />
                        ) : (
                          user.phone
                        )} • {searchResult?.highlights?.vehicleNumber ? (
                          <span dangerouslySetInnerHTML={{ __html: searchResult.highlights.vehicleNumber }} />
                        ) : (
                          user.vehicleNumber
                        )}
                      </div>
                    </div>
                    <div className="text-sm text-blue-600 font-medium">
                      {user.totalPoints} pts
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* QR Code Display */}
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">QR Code</h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">
              Customer QR code for quick identification
            </p>
          </div>

          <div className="px-4 pb-4">
            {selectedUser ? (
              <div className="text-center">
                {/* QR Code Placeholder */}
                <div className="mx-auto w-48 h-48 bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center mb-4">
                  <div className="text-center">
                    <div className="text-4xl mb-2">📱</div>
                    <div className="text-sm text-gray-600">QR Code</div>
                    <div className="text-xs text-gray-500">200x200px</div>
                  </div>
                </div>

                {/* User Info */}
                <div className="bg-gray-50 p-4 rounded-lg mb-4">
                  <h4 className="font-medium text-gray-900 mb-2">Customer Information</h4>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p><strong>Name:</strong> {selectedUser.name}</p>
                    <p><strong>Mobile:</strong> {selectedUser.phone}</p>
                    <p><strong>Vehicle:</strong> {selectedUser.vehicleNumber}</p>
                    <p><strong>Loyalty Points:</strong> {selectedUser.totalPoints}</p>
                  </div>
                </div>

                {/* QR Data */}
                <div className="bg-gray-100 p-3 rounded-lg mb-4">
                  <h5 className="text-sm font-medium text-gray-700 mb-2">QR Code Data:</h5>
                  <div className="text-xs text-gray-600 font-mono break-all">
                    {qrCodeData}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex space-x-3">
                  <button
                    onClick={downloadQRCode}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                  >
                    Download Data
                  </button>
                  <button
                    onClick={printQRCode}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                  >
                    Print QR
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-4xl mb-4">📱</div>
                <h4 className="text-lg font-medium text-gray-900 mb-2">No Customer Selected</h4>
                <p className="text-gray-600">Select a customer from the list to generate their QR code</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* QR Code Usage Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-blue-900 mb-3">How to Use QR Codes</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
          <div>
            <h4 className="font-medium mb-2">For Gift Redemption:</h4>
            <ul className="space-y-1 list-disc list-inside">
              <li>Customer shows QR code to supervisor</li>
              <li>Supervisor scans QR code to identify customer</li>
              <li>System automatically loads customer details</li>
              <li>Process gift redemption with customer's points</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-2">For Customer App:</h4>
            <ul className="space-y-1 list-disc list-inside">
              <li>Customer can scan QR code in their app</li>
              <li>Quick access to their loyalty points</li>
              <li>View available gifts for redemption</li>
              <li>Track redemption history</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
