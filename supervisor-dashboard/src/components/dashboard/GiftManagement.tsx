'use client'

import { useState, useEffect } from 'react'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Plus, Edit, Trash2 } from 'lucide-react'

interface Gift {
  _id: string
  name: string
  points: number
  stock: number
  description: string
  type: string
}

interface GiftManagementProps {
  onUpdate: () => void
}

export default function GiftManagement({ onUpdate }: GiftManagementProps) {
  const [gifts, setGifts] = useState<Gift[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingGift, setEditingGift] = useState<Gift | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    points: '',
    stock: '',
    description: '',
    type: 'GIFT'
  })

  useEffect(() => {
    fetchGifts()
  }, [])

  const fetchGifts = async () => {
    try {
      const response = await api.get('/rewards')
      console.log('GiftManagement: API response:', response.data)
      if (response.data.success) {
        setGifts(response.data.data)
        console.log('GiftManagement: Gifts set:', response.data.data)
      } else {
        console.error('Error fetching gifts:', response.data.message)
      }
    } catch (error) {
      console.error('Error fetching gifts:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingGift) {
        await api.put(`/rewards/${editingGift.id}`, {
          ...formData,
          points: parseInt(formData.points),
          value: parseInt(formData.points) * 0.1 // 1 point = 0.1 currency
        })
      } else {
        await api.post('/rewards', {
          customerId: '000000000000000000000000', // System gift
          ...formData,
          points: parseInt(formData.points),
          value: parseInt(formData.points) * 0.1
        })
      }
      setShowForm(false)
      setEditingGift(null)
      setFormData({ name: '', points: '', stock: '', description: '', type: 'GIFT' })
      fetchGifts()
      onUpdate()
    } catch (error) {
      console.error('Error saving gift:', error)
    }
  }

  const handleEdit = (gift: Gift) => {
    setEditingGift(gift)
    setFormData({
      name: gift.name,
      points: gift.points.toString(),
      stock: gift.stock?.toString() || '0',
      description: gift.description,
      type: gift.type
    })
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this gift?')) {
      try {
        await api.delete(`/rewards/${id}`)
        fetchGifts()
        onUpdate()
      } catch (error) {
        console.error('Error deleting gift:', error)
      }
    }
  }

  if (loading) {
    return (
      <div className="bg-white shadow rounded-lg p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            Gift Management
          </h3>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Gift
          </Button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className="mb-6 p-4 border rounded-lg bg-gray-50">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700">Gift Name</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter gift name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Points Required</label>
                <Input
                  type="number"
                  value={formData.points}
                  onChange={(e) => setFormData({ ...formData, points: e.target.value })}
                  placeholder="Enter points"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Stock</label>
                <Input
                  type="number"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  placeholder="Enter stock quantity"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <Input
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Enter description"
                />
              </div>
            </div>
            <div className="mt-4 flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowForm(false)
                  setEditingGift(null)
                  setFormData({ name: '', points: '', stock: '', description: '', type: 'GIFT' })
                }}
              >
                Cancel
              </Button>
              <Button type="submit">
                {editingGift ? 'Update' : 'Create'} Gift
              </Button>
            </div>
          </form>
        )}

        {gifts.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No gifts available. Create your first gift!</p>
          </div>
        ) : (
          <div className="overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Gift Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Points
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Stock
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {gifts.map((gift) => (
                  <tr key={gift.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {gift.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {gift.points}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {gift.stock || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(gift)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(gift.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
