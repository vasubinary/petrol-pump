'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Gift, Plus, Edit, Trash2, X } from 'lucide-react';

interface GiftItem {
  id?: string;
  _id?: string;
  name: string;
  pointsRequired?: number;
  points: number;
  status: string;
  description?: string;
  value?: number;
  category?: string;
  isActive?: boolean;
  stock?: number;
}

export default function GiftsPage() {
  const [gifts, setGifts] = useState<GiftItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingGift, setEditingGift] = useState<GiftItem | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    pointsRequired: 0,
    value: 0,
    category: 'BEVERAGE',
    isActive: true,
    stock: 0,
  });

  useEffect(() => {
    fetchGifts();
  }, []);

  const fetchGifts = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.get('/gifts');
      // Backend returns { gifts: [...], pagination: {...} } or just array
      const giftsData = response.data?.gifts || response.data || [];
      // Normalize the data structure
      const normalizedGifts = giftsData.map((gift: any) => ({
        ...gift,
        id: gift.id || gift._id,
        points: gift.pointsRequired || gift.points || 0,
        status: gift.isActive !== undefined 
          ? (gift.isActive ? 'ACTIVE' : 'INACTIVE')
          : (gift.status || 'ACTIVE'),
      }));
      setGifts(normalizedGifts);
    } catch (error: any) {
      console.error('Error fetching gifts:', error);
      setError(error?.response?.data?.message || 'Failed to load gifts');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (giftId: string) => {
    if (!confirm('Are you sure you want to delete this gift?')) return;
    
    try {
      await api.delete(`/gifts/${giftId}`);
      setGifts(gifts.filter(gift => (gift.id || gift._id) !== giftId));
    } catch (error: any) {
      console.error('Error deleting gift:', error);
      alert(error?.response?.data?.message || 'Failed to delete gift');
    }
  };

  const handleEdit = (gift: GiftItem) => {
    setEditingGift(gift);
    setFormData({
      name: gift.name || '',
      description: gift.description || '',
      pointsRequired: gift.pointsRequired || gift.points || 0,
      value: gift.value || 0,
      category: gift.category || 'BEVERAGE',
      isActive: gift.isActive !== undefined ? gift.isActive : (gift.status === 'ACTIVE'),
      stock: gift.stock || 0,
    });
    setShowModal(true);
  };

  const handleCreate = () => {
    setEditingGift(null);
    setFormData({
      name: '',
      description: '',
      pointsRequired: 0,
      value: 0,
      category: 'BEVERAGE',
      isActive: true,
      stock: 0,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingGift) {
        // Update gift
        await api.patch(`/gifts/${editingGift.id || editingGift._id}`, {
          name: formData.name,
          description: formData.description,
          pointsRequired: formData.pointsRequired,
          value: formData.value,
          category: formData.category,
          isActive: formData.isActive,
          stock: formData.stock,
        });
      } else {
        // Create gift
        await api.post('/gifts', {
          name: formData.name,
          description: formData.description,
          pointsRequired: formData.pointsRequired,
          value: formData.value,
          category: formData.category,
          isActive: formData.isActive,
          stock: formData.stock,
        });
      }
      setShowModal(false);
      fetchGifts();
    } catch (error: any) {
      console.error('Error saving gift:', error);
      alert(error?.response?.data?.message || 'Failed to save gift');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Gift Management</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage gifts, rewards, and points system
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <div className="bg-white rounded-lg shadow">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Gift className="w-5 h-5 mr-2 text-pink-600" />
              Gift Management
            </h3>
            <button 
              onClick={handleCreate}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Gift
            </button>
          </div>
          
          {gifts.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              No gifts found
            </div>
          ) : (
            <div className="space-y-4">
              {gifts.map((gift) => (
                <div key={gift.id || gift._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-pink-100 rounded-lg flex items-center justify-center">
                      <Gift className="w-5 h-5 text-pink-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{gift.name}</p>
                      <p className="text-sm text-gray-500">{gift.points} points required</p>
                      {gift.description && (
                        <p className="text-xs text-gray-400 mt-1">{gift.description}</p>
                      )}
                      {gift.value && (
                        <p className="text-xs text-gray-400">Value: ₹{gift.value}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      gift.status === 'ACTIVE' || gift.status === 'active'
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {gift.status}
                    </span>
                    {gift.stock !== undefined && (
                      <span className="text-xs text-gray-500">Stock: {gift.stock}</span>
                    )}
                    <div className="flex space-x-1">
                      <button 
                        onClick={() => handleEdit(gift)}
                        className="p-1 text-gray-400 hover:text-blue-600"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(gift.id || gift._id || '')}
                        className="p-1 text-gray-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">
                  {editingGift ? 'Edit Gift' : 'Add Gift'}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-pink-500 focus:border-pink-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description *
                  </label>
                  <textarea
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-pink-500 focus:border-pink-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Points Required *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.pointsRequired}
                      onChange={(e) => setFormData({ ...formData, pointsRequired: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-pink-500 focus:border-pink-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Value (₹) *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      value={formData.value}
                      onChange={(e) => setFormData({ ...formData, value: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-pink-500 focus:border-pink-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category *
                  </label>
                  <select
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-pink-500 focus:border-pink-500"
                  >
                    <option value="BEVERAGE">Beverage</option>
                    <option value="SERVICE">Service</option>
                    <option value="PRODUCT">Product</option>
                    <option value="VOUCHER">Voucher</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Stock
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-pink-500 focus:border-pink-500"
                    />
                  </div>
                  <div className="flex items-end">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                        className="w-4 h-4 text-pink-600 border-gray-300 rounded focus:ring-pink-500"
                      />
                      <span className="text-sm font-medium text-gray-700">Active</span>
                    </label>
                  </div>
                </div>
                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                  >
                    {editingGift ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
