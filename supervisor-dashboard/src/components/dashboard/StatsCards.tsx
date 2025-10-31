'use client'

import { Users, Gift, Award, Coins } from 'lucide-react'

interface DashboardStats {
  totalUsers: number
  totalGifts: number
  totalRedemptions: number
  totalPoints: number
}

interface StatsCardsProps {
  stats: DashboardStats
}

export default function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      name: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'bg-blue-500',
    },
    {
      name: 'Total Gifts',
      value: stats.totalGifts,
      icon: Gift,
      color: 'bg-green-500',
    },
    {
      name: 'Redemptions',
      value: stats.totalRedemptions,
      icon: Award,
      color: 'bg-purple-500',
    },
    {
      name: 'Available Points',
      value: stats.totalPoints,
      icon: Coins,
      color: 'bg-yellow-500',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <div key={card.name} className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className={`p-3 rounded-md ${card.color}`}>
                  <card.icon className="h-6 w-6 text-white" />
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    {card.name}
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {card.value.toLocaleString()}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
