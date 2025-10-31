'use client'

import { useState, useEffect } from 'react'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { QrCode, Download, Search } from 'lucide-react'

interface Customer {
  _id: string
  firstName: string
  lastName: string
  phone: string
  totalPoints: number
}

export default function QRCodeGenerator() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [qrCodeUrl, setQrCodeUrl] = useState('')

  useEffect(() => {
    fetchCustomers()
  }, [])

  const fetchCustomers = async () => {
    try {
      const response = await api.get('/customers')
      setCustomers(response.data.customers)
    } catch (error) {
      console.error('Error fetching customers:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateQRCode = (customer: Customer) => {
    const qrData = {
      customerId: customer._id,
      phone: customer.phone,
      name: `${customer.firstName} ${customer.lastName}`,
      points: customer.totalPoints
    }
    
    // Generate QR code using a simple approach (in production, use a proper QR library)
    const qrString = JSON.stringify(qrData)
    const qrCode = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrString)}`
    setQrCodeUrl(qrCode)
    setSelectedCustomer(customer)
  }

  const downloadQRCode = () => {
    if (qrCodeUrl) {
      const link = document.createElement('a')
      link.href = qrCodeUrl
      link.download = `qr-code-${selectedCustomer?.phone}.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const filteredCustomers = customers.filter(customer =>
    customer.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone.includes(searchTerm)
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
          <QrCode className="h-6 w-6 text-blue-600 mr-2" />
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            Generate QR Card
          </h3>
        </div>

        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search customers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">Select Customer</h4>
            <div className="max-h-64 overflow-y-auto border rounded-lg">
              {filteredCustomers.map((customer) => (
                <div
                  key={customer._id}
                  className={`p-3 border-b cursor-pointer hover:bg-gray-50 ${
                    selectedCustomer?._id === customer._id ? 'bg-blue-50 border-blue-200' : ''
                  }`}
                  onClick={() => generateQRCode(customer)}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {customer.firstName} {customer.lastName}
                      </div>
                      <div className="text-sm text-gray-500">{customer.phone}</div>
                    </div>
                    <div className="text-sm text-gray-500">
                      {customer.totalPoints} pts
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">QR Code</h4>
            {selectedCustomer && qrCodeUrl ? (
              <div className="text-center">
                <div className="inline-block p-4 border rounded-lg bg-white">
                  <img
                    src={qrCodeUrl}
                    alt="QR Code"
                    className="mx-auto"
                  />
                </div>
                <div className="mt-4">
                  <div className="text-sm text-gray-600 mb-2">
                    <strong>Customer:</strong> {selectedCustomer.firstName} {selectedCustomer.lastName}
                  </div>
                  <div className="text-sm text-gray-600 mb-2">
                    <strong>Phone:</strong> {selectedCustomer.phone}
                  </div>
                  <div className="text-sm text-gray-600 mb-4">
                    <strong>Points:</strong> {selectedCustomer.totalPoints}
                  </div>
                  <Button onClick={downloadQRCode} className="w-full">
                    <Download className="h-4 w-4 mr-2" />
                    Download QR Code
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                Select a customer to generate QR code
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
