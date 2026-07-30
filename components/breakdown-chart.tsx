'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useState } from 'react';

type Breakdown = Array<{ label: string; hours: number; repetitiveHours: number }>;

interface BreakdownChartProps {
  breakdowns: {
    category: Breakdown;
    app: Breakdown;
    department: Breakdown;
  };
  onFilterChange?: (dimension: string, value: string) => void;
}

export function BreakdownChart({ breakdowns, onFilterChange }: BreakdownChartProps) {
  const [dimension, setDimension] = useState<'category' | 'app' | 'department'>('category');

  const data = breakdowns[dimension].slice(0, 10).map(item => ({
    name: item.label,
    'Total Hours': Math.round(item.hours * 10) / 10,
    'Repetitive Hours': Math.round(item.repetitiveHours * 10) / 10,
  }));

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">Time-Sink Breakdown</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setDimension('category')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              dimension === 'category'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Task Category
          </button>
          <button
            onClick={() => setDimension('app')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              dimension === 'app'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            App
          </button>
          <button
            onClick={() => setDimension('department')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              dimension === 'department'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Department
          </button>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={data} onClick={(data) => {
          if (data && data.activeLabel && onFilterChange) {
            onFilterChange(dimension, String(data.activeLabel));
          }
        }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="name" 
            angle={-45}
            textAnchor="end"
            height={100}
            interval={0}
            tick={{ fontSize: 12 }}
          />
          <YAxis 
            label={{ value: 'Hours', angle: -90, position: 'insideLeft' }}
            tick={{ fontSize: 12 }}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'white', 
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
            }}
          />
          <Legend />
          <Bar dataKey="Total Hours" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Repetitive Hours" fill="#10b981" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>

      {onFilterChange && (
        <p className="text-xs text-gray-500 mt-4 text-center">
          Click on a bar to filter the dashboard
        </p>
      )}
    </div>
  );
}
