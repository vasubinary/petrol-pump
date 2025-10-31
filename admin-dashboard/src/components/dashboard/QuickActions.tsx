import React from 'react';
import Card from '../ui/Card';
import { QuickAction } from '../../types';

interface QuickActionsProps {
  actions: QuickAction[];
  onActionClick?: (action: QuickAction) => void;
}

export default function QuickActions({ actions, onActionClick }: QuickActionsProps) {
  return (
    <Card>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={() => onActionClick?.(action)}
            className="flex flex-col items-center p-3 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className={`w-10 h-10 ${action.color} rounded-lg flex items-center justify-center mb-2`}>
              <span className="material-icons text-white text-lg">{action.icon}</span>
            </div>
            <span className="text-xs font-medium text-gray-700 text-center">{action.name}</span>
          </button>
        ))}
      </div>
    </Card>
  );
}
