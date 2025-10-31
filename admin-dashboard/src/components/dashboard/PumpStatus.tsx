import React from 'react';
import Card from '../ui/Card';
import { PumpStatus as PumpStatusType } from '../../types';

interface PumpStatusProps {
  pumps: PumpStatusType[];
  title?: string;
}

export default function PumpStatus({ pumps, title = "Pump Status" }: PumpStatusProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Good': return 'text-green-600 bg-green-100';
      case 'Low': return 'text-yellow-600 bg-yellow-100';
      case 'Critical': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getBarColor = (level: number) => {
    if (level > 70) return 'bg-green-500';
    if (level > 30) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <Card>
      <h3 className="text-sm font-semibold text-gray-900 mb-3">{title}</h3>
      <div className="space-y-2">
        {pumps.map((pump) => (
          <div key={pump.pump} className="flex items-center justify-between">
            <span className="text-xs text-gray-600">Pump {pump.pump}</span>
            <div className="flex items-center space-x-2">
              <div className="w-10 bg-gray-200 rounded-full h-1">
                <div 
                  className={`h-1 rounded-full ${getBarColor(pump.level)}`}
                  style={{ width: `${pump.level}%` }}
                ></div>
              </div>
              <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${getStatusColor(pump.status)}`}>
                {pump.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
