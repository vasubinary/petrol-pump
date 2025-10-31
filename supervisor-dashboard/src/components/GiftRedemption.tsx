'use client';

import React, { useState, useEffect } from 'react';
import { SmartSearch, SearchResult } from '../utils/smartSearch';

interface Gift {
  id: string;
  name: string;
  description: string;
  pointsRequired: number;
  stock: number;
  value: number;
  category: string;
  isActive: boolean;
}

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  vehicleNumber: string;
  totalPoints: number;
}

interface Redemption {
  id: string;
  customer: User;
  gift: Gift;
  pointsUsed: number;
  redeemedBy: string;
  status: string;
  createdAt: string;
}

export default function GiftRedemption() {
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [redemptions, setRedemptions] = useState<Redemption[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [searchResults, setSearchResults] = useState<SearchResult<User>[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchSuggestions, setSearchSuggestions] = useState<string[]>([]);
  const [selectedGift, setSelectedGift] = useState<Gift | null>(null);
  const [showRedemptionModal, setShowRedemptionModal] = useState(false);
  const [notes, setNotes] = useState('');
  
  // Gift giving states
  const [showGiveGiftModal, setShowGiveGiftModal] = useState(false);
  const [giftNotes, setGiftNotes] = useState('');
  
  // Search debounce timer
  const [searchTimer, setSearchTimer] = useState<NodeJS.Timeout | null>(null);
  

  useEffect(() => {
    fetchData();
  }, []);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (searchTimer) {
        clearTimeout(searchTimer);
      }
    };
  }, [searchTimer]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('authToken');
      const headers = {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
      };
      
      const [giftsRes, redemptionsRes, usersRes] = await Promise.all([
        fetch('http://localhost:8000/api/rewards'), // Use rewards endpoint
        fetch('http://localhost:8000/api/transactions'), // Use transactions endpoint for redemptions
        fetch('http://localhost:8000/api/users?role=Customer') // Use users endpoint for customers
      ]);
      
      const giftsData = await giftsRes.json();
      const redemptionsData = await redemptionsRes.json();
      const usersData = await usersRes.json();
      
      if (giftsData.success) {
        setGifts(giftsData.data);
      }
      
      if (redemptionsData.success) {
        setRedemptions(redemptionsData.data);
      }
      
      if (usersData.success) {
        setUsers(usersData.data);
        console.log('Loaded users:', usersData.data.length, usersData.data);
        
        // Generate search suggestions
        const suggestions = SmartSearch.getSearchSuggestions(usersData.data, ['name', 'phone', 'vehicleNumber', 'email']);
        setSearchSuggestions(suggestions);
      } else {
        console.error('Failed to fetch users:', usersData.message);
        alert('Failed to fetch users: ' + usersData.message);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Error fetching data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const searchUser = async () => {
    if (!searchTerm.trim()) {
      setSearchResults([]);
      setSelectedUser(null);
      return;
    }
    
    try {
      console.log('🔍 Searching for:', searchTerm);
      console.log('📊 Available users:', users.length, users.map(u => ({ name: u.name, email: u.email, vehicle: u.vehicleNumber })));
      
      // Use smart search on all users
      const results = SmartSearch.searchUsers(users, searchTerm);
      console.log('✅ Search results:', results.length, results.map(r => ({ name: r.item.name, score: r.score, matched: r.matchedFields })));
      
      setSearchResults(results);
      
      // Don't auto-select the first result - let user choose
      // setSelectedUser(null); // Keep current selection if any
    } catch (error) {
      console.error('❌ Error searching user:', error);
      setSearchResults([]);
      setSelectedUser(null);
    }
  };

  const handleGiftSelection = (gift: Gift) => {
    if (!selectedUser) {
      alert('Please search and select a user first');
      return;
    }
    
    if (selectedUser.totalPoints < gift.pointsRequired) {
      alert('User has insufficient points');
      return;
    }
    
    if (gift.stock <= 0) {
      alert('Gift is out of stock');
      return;
    }
    
    setSelectedGift(gift);
    setShowRedemptionModal(true);
  };

  const handleGiveGift = (gift: Gift) => {
    if (!selectedUser) {
      alert('Please search and select a user first');
      return;
    }
    
    if (gift.stock <= 0) {
      alert('Gift is out of stock');
      return;
    }
    
    setSelectedGift(gift);
    setShowGiveGiftModal(true);
  };

  const processGiveGift = async () => {
    if (!selectedUser || !selectedGift) return;
    
    try {
      const token = localStorage.getItem('authToken');
      
      // Create gift giving record (no points deducted)
      const response = await fetch('http://localhost:3001/api/gift-redemptions/public', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          customerId: selectedUser.id,
          giftId: selectedGift.id,
          pointsUsed: 0, // No points used for gift giving
          redeemedBy: 'Supervisor',
          notes: `Gift given by supervisor: ${giftNotes}`,
          status: 'COMPLETED'
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Update gift stock (reduce stock by 1)
        const updateGiftResponse = await fetch(`http://localhost:3001/api/gifts/${selectedGift.id}`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            stock: selectedGift.stock - 1
          })
        });
        
        const updateGiftData = await updateGiftResponse.json();
        
        if (updateGiftData.success) {
          // Refresh data
          await fetchData();
          setShowGiveGiftModal(false);
          setSelectedGift(null);
          setGiftNotes('');
          
          alert(`✅ Gift given successfully!\n\n👤 Customer: ${selectedUser.name}\n🎁 Gift: ${selectedGift.name}\n📝 Notes: ${giftNotes}`);
        } else {
          alert('❌ Error updating gift stock: ' + updateGiftData.message);
        }
      } else {
        alert('❌ Error giving gift: ' + data.message);
      }
    } catch (error) {
      console.error('Error giving gift:', error);
      alert('❌ Error giving gift: ' + error.message);
    }
  };


  const processRedemption = async () => {
    if (!selectedUser || !selectedGift) return;
    
    // Check if user has enough points
    if (selectedUser.totalPoints < selectedGift.pointsRequired) {
      alert(`❌ Insufficient points!\n\nUser has ${selectedUser.totalPoints} points but needs ${selectedGift.pointsRequired} points for this gift.`);
      return;
    }
    
    // Check if gift is in stock
    if (selectedGift.stock <= 0) {
      alert('❌ This gift is out of stock!');
      return;
    }
    
    try {
      const token = localStorage.getItem('authToken');
      
      // Create redemption record
      const redemptionResponse = await fetch('http://localhost:3001/api/gift-redemptions', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          customerId: selectedUser.id,
          giftId: selectedGift.id,
          pointsUsed: selectedGift.pointsRequired,
          redeemedBy: 'Supervisor', // In real app, get from auth context
          notes: notes,
          status: 'COMPLETED'
        })
      });
      
      const redemptionData = await redemptionResponse.json();
      
      if (redemptionData.success) {
        // Update user's loyalty points (reduce points)
        const updateUserResponse = await fetch(`http://localhost:3001/api/customers/${selectedUser.id}`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            totalPoints: selectedUser.totalPoints - selectedGift.pointsRequired
          })
        });
        
        const updateUserData = await updateUserResponse.json();
        
        if (updateUserData.success) {
          // Update gift stock (reduce stock by 1)
          const updateGiftResponse = await fetch(`http://localhost:3001/api/gifts/${selectedGift.id}`, {
            method: 'PUT',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              stock: selectedGift.stock - 1
            })
          });
          
          const updateGiftData = await updateGiftResponse.json();
          
          if (updateGiftData.success) {
            // Refresh data to show updated points and stock
            await fetchData();
            setShowRedemptionModal(false);
            setSelectedUser(null);
            setSelectedGift(null);
            setNotes('');
            setSearchTerm('');
            setSearchResults([]);
            
            // Show success message with details
            alert(`✅ Gift redeemed successfully!\n\n👤 User: ${selectedUser.name}\n🎁 Gift: ${selectedGift.name}\n⭐ Points used: ${selectedGift.pointsRequired}\n💰 Remaining points: ${selectedUser.totalPoints - selectedGift.pointsRequired}\n📦 Stock remaining: ${selectedGift.stock - 1}`);
          } else {
            alert('❌ Error updating gift stock: ' + updateGiftData.message);
          }
        } else {
          alert('❌ Error updating user points: ' + updateUserData.message);
        }
      } else {
        alert('❌ Redemption failed: ' + redemptionData.message);
      }
    } catch (error) {
      console.error('Error processing redemption:', error);
      alert('❌ Error processing redemption: ' + error.message);
    }
  };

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
            Gift Redemption
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Process gift redemptions by scanning QR codes or searching customers
          </p>
        </div>
      </div>

      {/* User Search */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Find Customer</h3>
        
        <p className="text-sm text-gray-600 mb-6">
          Search by name, mobile number, vehicle number, email, or any other user details
        </p>
        
        {/* Clear Search Button */}
        {searchTerm && (
          <div className="mb-4">
            <button
              onClick={() => {
                setSearchTerm('');
                setSearchResults([]);
                setSelectedUser(null);
              }}
              className="inline-flex items-center px-3 py-1 border border-gray-300 text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
            >
              🗑️ Clear Search
            </button>
          </div>
        )}

        <div className="relative">
          <input
            type="text"
            placeholder="Smart search: name, mobile, vehicle, email, city..."
            value={searchTerm}
            onChange={(e) => {
              const value = e.target.value;
              setSearchTerm(value);
              setShowSuggestions(value.length > 0);
              
              // Clear existing timer
              if (searchTimer) {
                clearTimeout(searchTimer);
              }
              
              // Auto-search as user types (with debounce)
              if (value.length > 1) {
                const timer = setTimeout(() => {
                  searchUser();
                }, 300);
                setSearchTimer(timer);
              } else if (value.length === 0) {
                // Clear results immediately when search is empty
                setSearchResults([]);
                setSelectedUser(null);
              }
            }}
            onFocus={() => setShowSuggestions(searchTerm.length > 0)}
            onBlur={(e) => {
              // Only hide suggestions if the blur is not caused by clicking on a suggestion
              if (!e.relatedTarget || !e.relatedTarget.closest('.suggestion-dropdown')) {
                setTimeout(() => setShowSuggestions(false), 150);
              }
            }}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
          />
          
          {/* Search Icon */}
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          
          {/* Search Suggestions Dropdown */}
          {showSuggestions && searchSuggestions.length > 0 && (
            <div className="suggestion-dropdown absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
              {searchSuggestions
                .filter(suggestion => 
                  suggestion.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .slice(0, 8)
                .map((suggestion, index) => (
                  <div
                    key={index}
                    className="px-4 py-3 hover:bg-gray-100 cursor-pointer text-sm border-b border-gray-100 last:border-b-0"
                    onMouseDown={(e) => {
                      e.preventDefault(); // Prevent input blur
                      setSearchTerm(suggestion);
                      setShowSuggestions(false);
                      // Auto-search when suggestion is selected
                      setTimeout(() => searchUser(), 100);
                    }}
                  >
                    <div className="flex items-center">
                      <svg className="h-4 w-4 text-gray-400 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      {suggestion}
                    </div>
                  </div>
                ))}
            </div>
          )}
          
          {/* Search Results */}
          {searchTerm && searchResults.length > 0 && (
            <div className="mt-3 space-y-2">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center">
                  <svg className="h-5 w-5 text-blue-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-sm text-blue-700">
                    Found {searchResults.length} result(s) for "{searchTerm}"
                  </span>
                </div>
              </div>
              
              {/* Display all search results */}
              <div className="space-y-2">
                {searchResults.map((result, index) => (
                  <div 
                    key={result.item.id || index}
                    onClick={() => setSelectedUser(result.item)}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      selectedUser?.id === result.item.id 
                        ? 'bg-green-50 border-green-300' 
                        : 'bg-white border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                            <span className="text-sm font-medium text-blue-600">
                              {result.item.name?.charAt(0)?.toUpperCase() || 'U'}
                            </span>
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-gray-900">{result.item.name}</h4>
                            <p className="text-xs text-gray-500">{result.item.email}</p>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">{result.item.totalPoints || 0} pts</div>
                        <div className="text-xs text-gray-500">{result.item.phone}</div>
                      </div>
                    </div>
                    {result.matchedFields.length > 0 && (
                      <div className="mt-2 text-xs text-gray-600">
                        Matched: {result.matchedFields.join(', ')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* No Results Message */}
          {searchTerm && searchResults.length === 0 && searchTerm.length > 1 && (
            <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center">
                <svg className="h-5 w-5 text-yellow-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <span className="text-sm text-yellow-700">
                  No users found for "{searchTerm}". Try a different search term.
                </span>
              </div>
            </div>
          )}
        </div>

        {selectedUser && (
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-md">
            <h4 className="font-medium text-green-800">Customer Found</h4>
            <div className="mt-2 text-sm text-green-700">
              <p><strong>Name:</strong> {selectedUser.name}</p>
              <p><strong>Email:</strong> {selectedUser.email}</p>
              <p><strong>Phone:</strong> {selectedUser.phone}</p>
              <p><strong>Vehicle:</strong> {selectedUser.vehicleNumber}</p>
              <p><strong>Points:</strong> {selectedUser.totalPoints}</p>
            </div>
          </div>
        )}
      </div>

      {/* Available Gifts */}
      {selectedUser && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Available Gifts</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {gifts.filter(gift => gift.isActive && gift.stock > 0).map((gift) => (
              <div key={gift.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <h4 className="font-medium text-gray-900">{gift.name}</h4>
                <p className="text-sm text-gray-600 mt-1">{gift.description}</p>
                <div className="mt-3 flex justify-between items-center">
                  <div className="text-sm">
                    <span className="text-gray-500">Points:</span>
                    <span className="font-medium text-blue-600 ml-1">{gift.pointsRequired}</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-gray-500">Stock:</span>
                    <span className="font-medium text-green-600 ml-1">{gift.stock}</span>
                  </div>
                </div>
                <div className="mt-3 space-y-2">
                  <button
                    onClick={() => handleGiftSelection(gift)}
                    disabled={selectedUser.totalPoints < gift.pointsRequired}
                    className={`w-full py-2 px-4 rounded-md text-sm font-medium ${
                      selectedUser.totalPoints >= gift.pointsRequired
                        ? 'bg-blue-600 hover:bg-blue-700 text-white'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {selectedUser.totalPoints >= gift.pointsRequired ? 'Redeem (Use Points)' : 'Insufficient Points'}
                  </button>
                  
                  <button
                    onClick={() => handleGiveGift(gift)}
                    disabled={gift.stock <= 0}
                    className={`w-full py-2 px-4 rounded-md text-sm font-medium ${
                      gift.stock > 0
                        ? 'bg-green-600 hover:bg-green-700 text-white'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {gift.stock > 0 ? '🎁 Give Gift (Free)' : 'Out of Stock'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Redemptions */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Redemptions</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Gift
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Points Used
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Remaining Points
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {redemptions.slice(0, 10).map((redemption) => (
                <tr key={redemption.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{redemption.customer?.name || 'N/A'}</div>
                      <div className="text-sm text-gray-500">{redemption.customer?.phone || 'N/A'}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{redemption.gift?.name || 'N/A'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-blue-600">{redemption.pointsUsed}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-green-600">
                      {redemption.customer?.totalPoints || 0}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      redemption.status === 'COMPLETED' 
                        ? 'bg-green-100 text-green-800' 
                        : redemption.status === 'PENDING'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {redemption.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(redemption.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => {
                        // View redemption details
                        alert(`Redemption Details:\n\nCustomer: ${redemption.customer?.name || 'N/A'}\nGift: ${redemption.gift?.name || 'N/A'}\nPoints Used: ${redemption.pointsUsed}\nStatus: ${redemption.status}\nDate: ${new Date(redemption.createdAt).toLocaleDateString()}`);
                      }}
                      className="inline-flex items-center px-3 py-1 border border-gray-300 text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                    >
                      👁️ View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Redemption Modal */}
      {showRedemptionModal && selectedUser && selectedGift && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">🎁 Confirm Gift Redemption</h3>
              
              <div className="space-y-4">
                {/* Customer Details */}
                <div className="bg-blue-50 p-4 rounded-md border border-blue-200">
                  <h4 className="font-medium text-blue-900 flex items-center mb-2">
                    👤 Customer Details
                  </h4>
                  <div className="space-y-1">
                    <p className="text-sm text-blue-800"><strong>Name:</strong> {selectedUser.name}</p>
                    <p className="text-sm text-blue-800"><strong>Email:</strong> {selectedUser.email}</p>
                    <p className="text-sm text-blue-800"><strong>Phone:</strong> {selectedUser.phone}</p>
                    <p className="text-sm text-blue-800"><strong>Vehicle:</strong> {selectedUser.vehicleNumber}</p>
                    <p className="text-sm text-blue-800 font-semibold">
                      💰 Current Points: <span className="text-blue-600">{selectedUser.totalPoints}</span>
                    </p>
                  </div>
                </div>

                {/* Gift Details */}
                <div className="bg-green-50 p-4 rounded-md border border-green-200">
                  <h4 className="font-medium text-green-900 flex items-center mb-2">
                    🎁 Gift Details
                  </h4>
                  <div className="space-y-1">
                    <p className="text-sm text-green-800"><strong>Gift:</strong> {selectedGift.name}</p>
                    <p className="text-sm text-green-800"><strong>Description:</strong> {selectedGift.description}</p>
                    <p className="text-sm text-green-800 font-semibold">
                      ⭐ Points Required: <span className="text-green-600">{selectedGift.pointsRequired}</span>
                    </p>
                    <p className="text-sm text-green-800 font-semibold">
                      📦 Stock Available: <span className="text-green-600">{selectedGift.stock}</span>
                    </p>
                  </div>
                </div>

                {/* Points Calculation */}
                <div className="bg-yellow-50 p-4 rounded-md border border-yellow-200">
                  <h4 className="font-medium text-yellow-900 flex items-center mb-2">
                    🧮 Points Calculation
                  </h4>
                  <div className="space-y-1">
                    <p className="text-sm text-yellow-800">
                      Current Points: <span className="font-semibold">{selectedUser.totalPoints}</span>
                    </p>
                    <p className="text-sm text-yellow-800">
                      Points to Deduct: <span className="font-semibold text-red-600">-{selectedGift.pointsRequired}</span>
                    </p>
                    <hr className="border-yellow-300" />
                    <p className="text-sm text-yellow-800 font-bold">
                      Remaining Points: <span className="text-blue-600">{selectedUser.totalPoints - selectedGift.pointsRequired}</span>
                    </p>
                  </div>
                </div>

                {/* Validation Messages */}
                {selectedUser.totalPoints < selectedGift.pointsRequired && (
                  <div className="bg-red-50 p-4 rounded-md border border-red-200">
                    <div className="flex items-center">
                      <span className="text-red-500 mr-2">❌</span>
                      <p className="text-sm text-red-800 font-semibold">
                        Insufficient Points! User needs {selectedGift.pointsRequired - selectedUser.totalPoints} more points.
                      </p>
                    </div>
                  </div>
                )}

                {selectedGift.stock <= 0 && (
                  <div className="bg-red-50 p-4 rounded-md border border-red-200">
                    <div className="flex items-center">
                      <span className="text-red-500 mr-2">❌</span>
                      <p className="text-sm text-red-800 font-semibold">
                        Gift is out of stock!
                      </p>
                    </div>
                  </div>
                )}

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">📝 Notes (Optional)</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    rows={3}
                    placeholder="Add any notes about this redemption..."
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    onClick={() => setShowRedemptionModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
                  >
                    ❌ Cancel
                  </button>
                  <button
                    onClick={processRedemption}
                    disabled={selectedUser.totalPoints < selectedGift.pointsRequired || selectedGift.stock <= 0}
                    className={`px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-green-500 ${
                      selectedUser.totalPoints < selectedGift.pointsRequired || selectedGift.stock <= 0
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-green-600 hover:bg-green-700'
                    }`}
                  >
                    ✅ Process Redemption
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Give Gift Modal */}
      {showGiveGiftModal && selectedUser && selectedGift && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">🎁 Give Gift to Customer</h3>
              
              <div className="space-y-4">
                {/* Customer Details */}
                <div className="bg-blue-50 p-4 rounded-md border border-blue-200">
                  <h4 className="font-medium text-blue-900 flex items-center mb-2">
                    👤 Customer Details
                  </h4>
                  <div className="space-y-1">
                    <p className="text-sm text-blue-800"><strong>Name:</strong> {selectedUser.name}</p>
                    <p className="text-sm text-blue-800"><strong>Email:</strong> {selectedUser.email}</p>
                    <p className="text-sm text-blue-800"><strong>Phone:</strong> {selectedUser.phone}</p>
                    <p className="text-sm text-blue-800"><strong>Vehicle:</strong> {selectedUser.vehicleNumber}</p>
                    <p className="text-sm text-blue-800 font-semibold">
                      💰 Current Points: <span className="text-blue-600">{selectedUser.totalPoints}</span>
                    </p>
                  </div>
                </div>

                {/* Gift Details */}
                <div className="bg-green-50 p-4 rounded-md border border-green-200">
                  <h4 className="font-medium text-green-900 flex items-center mb-2">
                    🎁 Gift Details
                  </h4>
                  <div className="space-y-1">
                    <p className="text-sm text-green-800"><strong>Gift:</strong> {selectedGift.name}</p>
                    <p className="text-sm text-green-800"><strong>Description:</strong> {selectedGift.description}</p>
                    <p className="text-sm text-green-800 font-semibold">
                      ⭐ Points Required: <span className="text-green-600">{selectedGift.pointsRequired}</span>
                    </p>
                    <p className="text-sm text-green-800 font-semibold">
                      📦 Stock Available: <span className="text-green-600">{selectedGift.stock}</span>
                    </p>
                    <div className="bg-green-100 p-2 rounded mt-2">
                      <p className="text-sm text-green-800 font-semibold">
                        💡 This gift will be given for FREE (no points deducted)
                      </p>
                    </div>
                  </div>
                </div>

                {/* Validation Messages */}
                {selectedGift.stock <= 0 && (
                  <div className="bg-red-50 p-4 rounded-md border border-red-200">
                    <div className="flex items-center">
                      <span className="text-red-500 mr-2">❌</span>
                      <p className="text-sm text-red-800 font-semibold">
                        This gift is out of stock!
                      </p>
                    </div>
                  </div>
                )}

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">📝 Notes (Optional)</label>
                  <textarea
                    value={giftNotes}
                    onChange={(e) => setGiftNotes(e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    rows={3}
                    placeholder="Add any notes about this gift giving..."
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    onClick={() => setShowGiveGiftModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
                  >
                    ❌ Cancel
                  </button>
                  <button
                    onClick={processGiveGift}
                    disabled={selectedGift.stock <= 0}
                    className={`px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-green-500 ${
                      selectedGift.stock <= 0
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-green-600 hover:bg-green-700'
                    }`}
                  >
                    🎁 Give Gift
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
