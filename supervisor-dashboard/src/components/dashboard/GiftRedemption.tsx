'use client'

import { useState, useEffect } from 'react'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Search, Gift, QrCode, Smartphone } from 'lucide-react'

interface Customer {
  _id: string
  firstName: string
  lastName: string
  phone: string
  totalPoints: number
}

interface Gift {
  _id: string
  name: string
  points: number
  description: string
  type: string
}

interface GiftRedemptionProps {
  onUpdate: () => void
}

export default function GiftRedemption({ onUpdate }: GiftRedemptionProps) {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [gifts, setGifts] = useState<Gift[]>([])
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [selectedGift, setSelectedGift] = useState<Gift | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [scanMode, setScanMode] = useState<'qr' | 'mobile'>('mobile')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [customersRes, giftsRes] = await Promise.all([
        api.get('/users?role=Customer'),
        api.get('/rewards')
      ])
      if (customersRes.data.success) {
        setCustomers(customersRes.data.data)
      }
      if (giftsRes.data.success) {
        setGifts(giftsRes.data.data)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCustomerSearch = (value: string) => {
    setSearchTerm(value)
    if (value.length >= 3) {
      const customer = customers.find(c => 
        c.phone.includes(value) || 
        c.firstName.toLowerCase().includes(value.toLowerCase()) ||
        c.lastName.toLowerCase().includes(value.toLowerCase())
      )
      if (customer) {
        setSelectedCustomer(customer)
      }
    }
  }

  const handleQRScan = (qrData: string) => {
    try {
      const data = JSON.parse(qrData)
      const customer = customers.find(c => c._id === data.customerId)
      if (customer) {
        setSelectedCustomer(customer)
      }
    } catch (error) {
      console.error('Invalid QR code data:', error)
    }
  }

  const handleRedeem = async () => {
    if (!selectedCustomer || !selectedGift) return

    if (selectedCustomer.totalPoints < selectedGift.points) {
      alert('Insufficient points!')
      return
    }

    try {
      await api.post('/rewards', {
        customerId: selectedCustomer._id,
        type: 'GIFT',
        points: -selectedGift.points, // Deduct points
        description: `Redeemed: ${selectedGift.name}`,
        value: selectedGift.points * 0.1
      })

      // Update customer points
      await api.put(`/customers/${selectedCustomer._id}`, {
        totalPoints: selectedCustomer.totalPoints - selectedGift.points
      })

      alert('Gift redeemed successfully!')
      setSelectedCustomer(null)
      setSelectedGift(null)
      setSearchTerm('')
      fetchData()
      onUpdate()
    } catch (error) {
      console.error('Error redeeming gift:', error)
      alert('Error redeeming gift. Please try again.')
    }
  }

  const filteredGifts = gifts.filter(gift =>
    gift.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    gift.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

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
        <div className="flex items-center mb-4">
          <Gift className="h-6 w-6 text-green-600 mr-2" />
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            Gift Redemption
          </h3>
        </div>

        {/* Scan Mode Toggle */}
        <div className="mb-4">
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setScanMode('mobile')}
              className={`flex-1 flex items-center justify-center px-3 py-2 text-sm font-medium rounded-md ${
                scanMode === 'mobile'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Smartphone className="h-4 w-4 mr-2" />
              Mobile Lookup
            </button>
            <button
              onClick={() => setScanMode('qr')}
              className={`flex-1 flex items-center justify-center px-3 py-2 text-sm font-medium rounded-md ${
                scanMode === 'qr'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <QrCode className="h-4 w-4 mr-2" />
              Scan QR
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Customer Selection */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">Customer Details</h4>
            
            {scanMode === 'mobile' ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Search by Mobile/Name
                  </label>
                  <Input
                    placeholder="Enter mobile number or name"
                    value={searchTerm}
                    onChange={(e) => handleCustomerSearch(e.target.value)}
                  />
                </div>
                
                {selectedCustomer && (
                  <div className="p-4 border rounded-lg bg-blue-50">
                    <div className="text-sm font-medium text-gray-900">
                      {selectedCustomer.firstName} {selectedCustomer.lastName}
                    </div>
                    <div className="text-sm text-gray-600">
                      Mobile: {selectedCustomer.phone}
                    </div>
                    <div className="text-sm text-gray-600">
                      Points: {selectedCustomer.totalPoints}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <QrCode className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p>QR Scanner would be implemented here</p>
                <p className="text-sm">Scan customer QR code to load details</p>
              </div>
            )}
          </div>

          {/* Gift Selection */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">Available Gifts</h4>
            
            <div className="max-h-64 overflow-y-auto border rounded-lg">
              {filteredGifts.map((gift) => (
                <div
                  key={gift._id}
                  className={`p-3 border-b cursor-pointer hover:bg-gray-50 ${
                    selectedGift?._id === gift._id ? 'bg-green-50 border-green-200' : ''
                  }`}
                  onClick={() => setSelectedGift(gift)}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {gift.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {gift.description}
                      </div>
                    </div>
                    <div className="text-sm font-medium text-gray-900">
                      {gift.points} pts
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Redemption Summary */}
        {selectedCustomer && selectedGift && (
          <div className="mt-6 p-4 border rounded-lg bg-gray-50">
            <h4 className="text-sm font-medium text-gray-700 mb-3">Redemption Summary</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-600">Customer</div>
                <div className="font-medium">
                  {selectedCustomer.firstName} {selectedCustomer.lastName}
                </div>
                <div className="text-sm text-gray-500">
                  {selectedCustomer.phone} • {selectedCustomer.totalPoints} points
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Gift</div>
                <div className="font-medium">{selectedGift.name}</div>
                <div className="text-sm text-gray-500">
                  {selectedGift.points} points required
                </div>
              </div>
            </div>
            
            <div className="mt-4 flex justify-between items-center">
              <div className="text-sm">
                <span className="text-gray-600">Remaining points after redemption:</span>
                <span className="font-medium ml-2">
                  {selectedCustomer.totalPoints - selectedGift.points}
                </span>
              </div>
              <Button
                onClick={handleRedeem}
                disabled={selectedCustomer.totalPoints < selectedGift.points}
                className="bg-green-600 hover:bg-green-700"
              >
                Redeem Gift
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
