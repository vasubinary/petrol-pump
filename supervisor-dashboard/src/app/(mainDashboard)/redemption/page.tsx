'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Award, CheckCircle } from 'lucide-react';

interface Redemption {
  id?: string;
  _id?: string;
  customer?: {
    firstName?: string;
    lastName?: string;
    email?: string;
  };
  customerName?: string;
  customerId?: string;
  gift?: {
    name?: string;
    _id?: string;
  };
  giftName?: string;
  giftId?: string;
  points: number;
  pointsRedeemed?: number;
  createdAt?: string;
  date?: string;
  status?: string;
  redeemedAt?: string;
}

export default function RedemptionPage() {
  const [redemptions, setRedemptions] = useState<Redemption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRedemptions();
  }, []);

  const fetchRedemptions = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Try to fetch rewards with error handling
      const response = await api.get('/rewards').catch((err: any) => {
        console.error('Rewards API error:', err);
        // Return empty response structure on error
        return { data: [] };
      });
      
      // Backend returns array or { rewards: [...], pagination: {...} }
      const rewardsData = response?.data?.rewards || response?.data || [];
      
      // Check if we got valid data
      if (!Array.isArray(rewardsData)) {
        console.warn('Invalid rewards data format:', rewardsData);
        setRedemptions([]);
        setError('Invalid response format from server');
        return;
      }
      
      // Normalize redemption data
      const normalizedRedemptions = rewardsData.map((reward: any) => ({
        ...reward,
        id: reward.id || reward._id,
        customerName: reward.customer?.firstName && reward.customer?.lastName
          ? `${reward.customer.firstName} ${reward.customer.lastName}`
          : reward.customer?.email || reward.customerName || 'Unknown Customer',
        customerId: reward.customer?.id || reward.customer?._id || reward.customerId,
        giftName: reward.gift?.name || reward.giftName || 'Unknown Gift',
        giftId: reward.gift?.id || reward.gift?._id || reward.giftId,
        points: reward.pointsRedeemed || reward.points || 0,
        date: reward.createdAt ? new Date(reward.createdAt).toLocaleDateString() : reward.date,
        status: reward.status || reward.redeemedAt ? 'COMPLETED' : 'PENDING',
      }));
      
      setRedemptions(normalizedRedemptions);
      
      // If we got no data, show a helpful message
      if (normalizedRedemptions.length === 0) {
        setError('');
      }
    } catch (error: any) {
      console.error('Error fetching redemptions:', error);
      const errorMessage = error?.response?.data?.message || 
                          error?.response?.data?.error || 
                          error?.message || 
                          'Failed to load redemptions. The API may not be available.';
      setError(errorMessage);
      setRedemptions([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const handleRedeem = async (redemptionId: string) => {
    if (!confirm('Are you sure you want to mark this reward as redeemed?')) return;
    
    try {
      await api.patch(`/rewards/${redemptionId}/redeem`, {
        redeemedAt: new Date().toISOString(),
      });
      // Refresh the list
      fetchRedemptions();
    } catch (error: any) {
      console.error('Error redeeming reward:', error);
      alert(error?.response?.data?.message || 'Failed to redeem reward');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Gift Redemption</h1>
        <p className="mt-1 text-sm text-gray-500">
          Process gift redemptions for customers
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
              <Award className="w-5 h-5 mr-2 text-orange-600" />
              Gift Redemption
            </h3>
          </div>
          
          {redemptions.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              No redemptions found
            </div>
          ) : (
            <div className="space-y-4">
              {redemptions.map((redemption) => (
                <div key={redemption.id || redemption._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                      <Award className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{redemption.customerName}</p>
                      <p className="text-sm text-gray-500">{redemption.giftName} • {redemption.points} points</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <p className="text-sm text-gray-500">{redemption.date}</p>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        redemption.status === 'COMPLETED' || redemption.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {redemption.status || 'PENDING'}
                      </span>
                    </div>
                    {redemption.status !== 'COMPLETED' && redemption.status !== 'completed' && (
                      <button
                        onClick={() => handleRedeem(redemption.id || redemption._id || '')}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Redeem
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
