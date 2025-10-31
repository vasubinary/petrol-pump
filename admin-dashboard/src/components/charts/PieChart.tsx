'use client';

import React from 'react';

interface PieChartProps {
  data: Array<{ label: string; value: number; color: string }>;
  size?: number;
  showLabels?: boolean;
}

export default function PieChart({ data, size = 200, showLabels = true }: PieChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let currentAngle = 0;
  
  const radius = 40;
  const centerX = 50;
  const centerY = 50;
  
  const paths = data.map((item, index) => {
    const percentage = item.value / total;
    const angle = percentage * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    
    const x1 = centerX + radius * Math.cos((startAngle - 90) * Math.PI / 180);
    const y1 = centerY + radius * Math.sin((startAngle - 90) * Math.PI / 180);
    const x2 = centerX + radius * Math.cos((endAngle - 90) * Math.PI / 180);
    const y2 = centerY + radius * Math.sin((endAngle - 90) * Math.PI / 180);
    
    const largeArcFlag = angle > 180 ? 1 : 0;
    
    const pathData = [
      `M ${centerX} ${centerY}`,
      `L ${x1} ${y1}`,
      `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
      'Z'
    ].join(' ');
    
    currentAngle += angle;
    
    return {
      path: pathData,
      color: item.color,
      label: item.label,
      percentage: (percentage * 100).toFixed(1),
      midAngle: startAngle + angle / 2
    };
  });
  
  return (
    <div className="w-full overflow-hidden">
      <svg width="100%" height={size} viewBox="0 0 100 100" className="max-w-full">
        {paths.map((path, index) => (
          <g key={index}>
            <path
              d={path.path}
              fill={path.color}
              stroke="#ffffff"
              strokeWidth="0.5"
              className="hover:opacity-80 transition-opacity cursor-pointer"
            />
            {showLabels && (
              <text
                x={centerX + (radius + 8) * Math.cos((path.midAngle - 90) * Math.PI / 180)}
                y={centerY + (radius + 8) * Math.sin((path.midAngle - 90) * Math.PI / 180)}
                fontSize="2"
                fill="#374151"
                className="font-medium"
              >
                {path.percentage}%
              </text>
            )}
          </g>
        ))}
      </svg>
      
      {/* Legend */}
      <div className="mt-4 space-y-2">
        {data.map((item, index) => (
          <div key={index} className="flex items-center space-x-2">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: item.color }}
            />
            <span className="text-sm text-gray-600">{item.label}</span>
            <span className="text-sm font-medium text-gray-900">
              {((item.value / total) * 100).toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
