'use client';

import React, { useState, useEffect } from 'react';
import { useSupervisor } from '../context/SupervisorContext';

// System User interface
interface SystemUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  status: string;
  totalPoints?: number;
  supervisorId?: string;
  createdAt: string;
  updatedAt: string;
}

export default function UnifiedUserManagement() {
  const { currentSupervisor } = useSupervisor();
  
  // State for system users only
  const [systemUsers, setSystemUsers] = useState<SystemUser[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<SystemUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // System user management states
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<SystemUser | null>(null);
  const [userFormData, setUserFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phone: '',
    role: 'Employee',
    status: 'ACTIVE',
    supervisorId: ''
  });
  
  // Supervisors for employee assignment
  const [supervisors, setSupervisors] = useState<SystemUser[]>([]);
  
  // Notification state
  const [notification, setNotification] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  // Search functionality
  useEffect(() => {
    if (searchTerm) {
      const filtered = systemUsers.filter(user => 
        user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.role.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredUsers(filtered);
    } else {
      setFilteredUsers(systemUsers);
    }
  }, [searchTerm, systemUsers]);

  // Fetch system users (filtered by supervisor)
  const fetchSystemUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8000/api/users');
      const data = await response.json();
      
      if (data.success) {
        let filteredData = data.data;
        
        // Debug logging
        console.log('Current supervisor:', currentSupervisor);
        console.log('All users from API:', data.data);
        
        // Get supervisor data directly from localStorage as fallback
        const supervisorData = localStorage.getItem('supervisorData');
        let actualSupervisor = currentSupervisor;
        
        if (supervisorData && !currentSupervisor) {
          try {
            actualSupervisor = JSON.parse(supervisorData);
            console.log('Using supervisor data from localStorage as fallback:', actualSupervisor);
          } catch (error) {
            console.error('Error parsing supervisor data from localStorage:', error);
          }
        }
        
        // If current user is a supervisor (not admin), filter to show only their employees and customers
        if (actualSupervisor && actualSupervisor.role === 'Supervisor') {
          filteredData = data.data.filter((user: SystemUser) => {
            // Show only employees assigned to this supervisor OR customers
            // Hide all supervisors (including the current one) and admins
            const isEmployeeAssignedToMe = user.role === 'Employee' && user.supervisorId === actualSupervisor.id;
            const isCustomer = user.role === 'Customer';
            const isNotSupervisor = user.role !== 'Supervisor';
            const isNotAdmin = user.role !== 'Admin';
            const shouldShow = (isEmployeeAssignedToMe || isCustomer) && isNotSupervisor && isNotAdmin;
            
            console.log(`User ${user.firstName} ${user.lastName} (${user.role}):`, {
              supervisorId: user.supervisorId,
              currentSupervisorId: actualSupervisor.id,
              isEmployeeAssignedToMe,
              isCustomer,
              isNotSupervisor,
              isNotAdmin,
              shouldShow
            });
            
            return shouldShow;
          });
          console.log(`Filtered users for supervisor ${actualSupervisor.firstName}:`, filteredData.length);
        } else if (actualSupervisor && actualSupervisor.role === 'Admin') {
          // Admin can see all users
          console.log('Admin view - showing all users:', data.data.length);
        } else {
          // If no supervisor data, show only customers and employees (fallback for debugging)
          console.log('No supervisor data found, showing only customers and employees as fallback');
          filteredData = data.data.filter((user: SystemUser) => 
            user.role === 'Customer' || user.role === 'Employee'
          );
        }
        
        setSystemUsers(filteredData);
        setFilteredUsers(filteredData);
        console.log('Fetched users:', filteredData.length);
      } else {
        showNotification('error', data.message || 'Failed to fetch system users');
      }
    } catch (error) {
      console.error('Error fetching system users:', error);
      showNotification('error', 'Failed to fetch system users');
    } finally {
      setLoading(false);
    }
  };

  // Fetch supervisors for employee assignment
  const fetchSupervisors = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/users?role=Supervisor');
      const data = await response.json();
      
      if (data.success) {
        setSupervisors(data.data);
        console.log('Fetched supervisors:', data.data.length);
      } else {
        console.error('Failed to fetch supervisors:', data.message);
      }
    } catch (error) {
      console.error('Error fetching supervisors:', error);
    }
  };

  // Load data on component mount
  useEffect(() => {
    fetchSystemUsers();
    fetchSupervisors();
  }, [currentSupervisor]);

  // Notification helper
  const showNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  // User management functions
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('authToken');
      console.log('Creating user with form data:', userFormData);
      console.log('Current supervisor:', currentSupervisor);
      
      // Prepare user data
      const userData = {
        firstName: userFormData.firstName,
        lastName: userFormData.lastName,
        email: userFormData.email,
        password: userFormData.password,
        phone: userFormData.phone,
        role: userFormData.role,
        status: userFormData.status,
        ...(userFormData.role === 'Employee' && currentSupervisor && currentSupervisor.role === 'Supervisor' && { supervisorId: currentSupervisor.id })
      };
      
      // Debug: Check if supervisor assignment is working
      if (userFormData.role === 'Employee' && currentSupervisor && currentSupervisor.role === 'Supervisor') {
        console.log('Assigning employee to supervisor:', {
          employeeRole: userFormData.role,
          supervisorId: currentSupervisor.id,
          supervisorName: currentSupervisor.firstName + ' ' + currentSupervisor.lastName
        });
      }
      
      console.log('Prepared user data for API:', userData);
      
      // Create system user
      const userResponse = await fetch('http://localhost:8000/api/users', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(userData)
      });
      
      const responseData = await userResponse.json();
      console.log('API response:', responseData);
      
      if (responseData.success) {
        console.log('User created successfully, refreshing user list');
        console.log('Created user data:', responseData.data);
        
        // Force refresh the user list
        await fetchSystemUsers();
        
        // Also try to add the user directly to the state as a fallback
        if (responseData.data) {
          console.log('Adding created user to state directly');
          setSystemUsers(prev => [...prev, responseData.data]);
          setFilteredUsers(prev => [...prev, responseData.data]);
        }
        
        setShowCreateUserModal(false);
        setUserFormData({
          firstName: '',
          lastName: '',
          email: '',
          password: '',
          phone: '',
          role: 'Employee',
          status: 'ACTIVE',
          supervisorId: ''
        });
        showNotification('success', 'User created successfully!');
      } else {
        console.error('User creation failed:', responseData.message);
        showNotification('error', responseData.message || 'Failed to create user');
      }
    } catch (error) {
      console.error('Error creating user:', error);
      showNotification('error', 'Failed to create user');
    }
  };

  const handleEditUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`http://localhost:8000/api/users/${selectedUser.id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(userFormData)
      });
      
      const data = await response.json();
      if (data.success) {
        await fetchSystemUsers();
        setShowEditUserModal(false);
        setSelectedUser(null);
        showNotification('success', 'User updated successfully!');
      } else {
        showNotification('error', data.message || 'Failed to update user');
      }
    } catch (error) {
      console.error('Error updating user:', error);
      showNotification('error', 'Failed to update user');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;

    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`http://localhost:8000/api/users/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      
      const data = await response.json();
      if (data.success) {
        await fetchSystemUsers();
        showNotification('success', 'User deleted successfully!');
      } else {
        showNotification('error', data.message || 'Failed to delete user');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      showNotification('error', 'Failed to delete user');
    }
  };

  const handleUpdatePoints = async (userId: string, newPoints: number) => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`http://localhost:8000/api/users/${userId}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ totalPoints: newPoints })
      });
      
      const data = await response.json();
      if (data.success) {
        await fetchSystemUsers();
        showNotification('success', `Points updated to ${newPoints} for user`);
      } else {
        showNotification('error', data.message || 'Failed to update points');
      }
    } catch (error) {
      console.error('Error updating points:', error);
      showNotification('error', 'Failed to update points');
    }
  };

  return (
    <div className="h-full flex flex-col bg-white shadow-md rounded-lg">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">User Management</h2>
          {currentSupervisor && currentSupervisor.role === 'Supervisor' && (
            <p className="text-sm text-gray-600 mt-1">
              Managing your employees and customers
            </p>
          )}
        </div>
        <button
          onClick={() => setShowCreateUserModal(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          Create User
        </button>
      </div>

      {/* Debug Info */}
      <div className="mt-2 p-2 bg-yellow-100 border border-yellow-300 rounded text-xs">
        <strong>Debug Info:</strong><br/>
        Current Supervisor: {currentSupervisor ? `${currentSupervisor.firstName} ${currentSupervisor.lastName} (${currentSupervisor.role})` : 'None'}<br/>
        Supervisor ID: {currentSupervisor?.id || 'None'}<br/>
        Total Users: {systemUsers.length}
      </div>

      {/* Search and Stats */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <div className="flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          {systemUsers.length > 0 && (
            <div className="text-sm text-gray-600">
              Showing {filteredUsers.length} of {systemUsers.length} users
            </div>
          )}
        </div>
      </div>

      {/* Users Table */}
      <div className="flex-1 flex flex-col min-h-0">
        {loading ? (
          <div className="flex justify-center items-center py-8">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading users...</p>
            </div>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-gray-400 text-6xl mb-4">👥</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm ? 'No users found matching your search' : 'No users found'}
            </h3>
            <p className="text-gray-600 mb-4">
              {searchTerm ? 'Try adjusting your search terms' : 'Get started by creating your first user'}
            </p>
            {!searchTerm && (
              <button
                onClick={() => setShowCreateUserModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Create First User
              </button>
            )}
          </div>
        ) : (
          <div className="flex-1 overflow-auto bg-white shadow sm:rounded-md">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <div className="flex items-center">
                        <span className="mr-2">👤</span>
                        User Details
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <div className="flex items-center">
                        <span className="mr-2">📧</span>
                        Email
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <div className="flex items-center">
                        <span className="mr-2">🎭</span>
                        Role
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <div className="flex items-center">
                        <span className="mr-2">👨‍💼</span>
                        Supervisor
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <div className="flex items-center">
                        <span className="mr-2">📊</span>
                        Status
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <div className="flex items-center">
                        <span className="mr-2">⭐</span>
                        Points
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center">
                              <span className="text-sm font-medium text-white">
                                {user.firstName[0]}{user.lastName[0]}
                              </span>
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {user.firstName} {user.lastName}
                            </div>
                            <div className="text-sm text-gray-500">ID: {user.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {user.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          user.role === 'Admin' ? 'bg-red-100 text-red-800' :
                          user.role === 'Supervisor' ? 'bg-blue-100 text-blue-800' :
                          user.role === 'Employee' ? 'bg-green-100 text-green-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {user.supervisorId ? 
                          supervisors.find(s => s.id === user.supervisorId)?.firstName + ' ' + 
                          supervisors.find(s => s.id === user.supervisorId)?.lastName || 'Unknown' 
                          : '-'
                        }
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          user.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {user.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="flex items-center">
                          <span>{user.totalPoints || 0} pts</span>
                          <button
                            onClick={() => {
                              const newPoints = prompt('Enter new points:', (user.totalPoints || 0).toString());
                              if (newPoints !== null && !isNaN(Number(newPoints))) {
                                handleUpdatePoints(user.id, Number(newPoints));
                              }
                            }}
                            className="ml-2 text-gray-400 hover:text-gray-600"
                          >
                            ✏️
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => {
                              setSelectedUser(user);
                              setUserFormData({
                                firstName: user.firstName,
                                lastName: user.lastName,
                                email: user.email,
                                password: '',
                                phone: '',
                                role: user.role,
                                status: user.status,
                                supervisorId: user.supervisorId || ''
                              });
                              setShowEditUserModal(true);
                            }}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteUser(user.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Delete
                          </button>
                          <button className="text-green-600 hover:text-green-900">
                            QR
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Create User Modal */}
      {showCreateUserModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Create New User</h3>
            <form onSubmit={handleCreateUser}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">First Name</label>
                  <input
                    type="text"
                    required
                    value={userFormData.firstName}
                    onChange={(e) => setUserFormData(prev => ({ ...prev, firstName: e.target.value }))}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Last Name</label>
                  <input
                    type="text"
                    required
                    value={userFormData.lastName}
                    onChange={(e) => setUserFormData(prev => ({ ...prev, lastName: e.target.value }))}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <input
                    type="email"
                    required
                    value={userFormData.email}
                    onChange={(e) => setUserFormData(prev => ({ ...prev, email: e.target.value }))}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Password</label>
                  <input
                    type="password"
                    required
                    value={userFormData.password}
                    onChange={(e) => setUserFormData(prev => ({ ...prev, password: e.target.value }))}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Phone</label>
                  <input
                    type="tel"
                    value={userFormData.phone}
                    onChange={(e) => setUserFormData(prev => ({ ...prev, phone: e.target.value }))}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Role</label>
                  <select
                    value={userFormData.role}
                    onChange={(e) => setUserFormData(prev => ({ ...prev, role: e.target.value }))}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {currentSupervisor && currentSupervisor.role === 'Admin' ? (
                      <>
                        <option value="Employee">Employee</option>
                        <option value="Customer">Customer</option>
                        <option value="Supervisor">Supervisor</option>
                        <option value="Admin">Admin</option>
                      </>
                    ) : (
                      <>
                        <option value="Employee">Employee</option>
                        <option value="Customer">Customer</option>
                      </>
                    )}
                  </select>
                </div>
                {userFormData.role === 'Employee' && currentSupervisor && currentSupervisor.role === 'Admin' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Assign to Supervisor</label>
                    <select
                      value={userFormData.supervisorId}
                      onChange={(e) => setUserFormData(prev => ({ ...prev, supervisorId: e.target.value }))}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select Supervisor</option>
                      {supervisors.map((supervisor) => (
                        <option key={supervisor.id} value={supervisor.id}>
                          {supervisor.firstName} {supervisor.lastName} ({supervisor.email})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                {userFormData.role === 'Employee' && currentSupervisor && currentSupervisor.role === 'Supervisor' && (
                  <div className="p-2 bg-blue-100 text-blue-800 text-sm rounded">
                    This employee will be automatically assigned to you ({currentSupervisor.firstName} {currentSupervisor.lastName})
                  </div>
                )}
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreateUserModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditUserModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Edit User</h3>
            <form onSubmit={handleEditUser}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">First Name</label>
                  <input
                    type="text"
                    required
                    value={userFormData.firstName}
                    onChange={(e) => setUserFormData(prev => ({ ...prev, firstName: e.target.value }))}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Last Name</label>
                  <input
                    type="text"
                    required
                    value={userFormData.lastName}
                    onChange={(e) => setUserFormData(prev => ({ ...prev, lastName: e.target.value }))}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <input
                    type="email"
                    required
                    value={userFormData.email}
                    onChange={(e) => setUserFormData(prev => ({ ...prev, email: e.target.value }))}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Role</label>
                  <select
                    value={userFormData.role}
                    onChange={(e) => setUserFormData(prev => ({ ...prev, role: e.target.value }))}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Employee">Employee</option>
                    <option value="Customer">Customer</option>
                    {currentSupervisor && currentSupervisor.role === 'Admin' && (
                      <>
                        <option value="Supervisor">Supervisor</option>
                        <option value="Admin">Admin</option>
                      </>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <select
                    value={userFormData.status}
                    onChange={(e) => setUserFormData(prev => ({ ...prev, status: e.target.value }))}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditUserModal(false);
                    setSelectedUser(null);
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                >
                  Update User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 px-4 py-2 rounded-md text-white z-50 ${
          notification.type === 'success' ? 'bg-green-500' :
          notification.type === 'error' ? 'bg-red-500' :
          'bg-blue-500'
        }`}>
          {notification.message}
        </div>
      )}
    </div>
  );
}