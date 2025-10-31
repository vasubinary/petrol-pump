'use client';

import React from 'react';

interface BarChartProps {
  data: Array<{ label: string; value: number; color?: string }>;
  height?: number;
  showValues?: boolean;
}

export default function BarChart({ data, height = 200, showValues = true }: BarChartProps) {
  const maxValue = Math.max(...data.map(d => d.value));
  
  return (
    <div className="w-full overflow-hidden">
      <svg width="100%" height={height} viewBox="0 0 100 100" className="max-w-full">
        {data.map((item, index) => {
          const barHeight = (item.value / maxValue) * 80;
          const barWidth = 100 / data.length * 0.8;
          const x = (index * 100 / data.length) + (100 / data.length * 0.1);
          const y = 100 - barHeight;
          
          return (
            <g key={index}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                fill={item.color || '#3b82f6'}
                rx="0.5"
                className="hover:opacity-80 transition-opacity cursor-pointer"
              />
              {showValues && (
                <text
                  x={x + barWidth / 2}
                  y={y - 2}
                  textAnchor="middle"
                  fontSize="2"
                  fill="#6b7280"
                  className="font-medium"
                >
                  {item.value}
                </text>
              )}
              <text
                x={x + barWidth / 2}
                y="98"
                textAnchor="middle"
                fontSize="1.5"
                fill="#6b7280"
                className="font-medium"
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
