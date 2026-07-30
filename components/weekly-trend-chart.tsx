'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface WeeklyTrendProps {
  weeklyTrend: Array<{
    week: string;
    categories: Map<string, number>;
  }>;
}

export function WeeklyTrendChart({ weeklyTrend }: WeeklyTrendProps) {
  if (!weeklyTrend || weeklyTrend.length === 0) {
    return null;
  }

  // Get top 5 categories by total volume
  const categoryTotals = new Map<string, number>();
  
  weeklyTrend.forEach(week => {
    // week.categories might be an object or Map - handle both
    const categories = week.categories instanceof Map 
      ? week.categories 
      : new Map(Object.entries(week.categories as any));
    
    categories.forEach((hours, category) => {
      const current = categoryTotals.get(category) || 0;
      categoryTotals.set(category, current + (hours as number));
    });
  });

  const topCategories = Array.from(categoryTotals.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([category]) => category);

  // Transform data for Recharts
  const chartData = weeklyTrend.map(week => {
    const dataPoint: any = { week: week.week };
    
    const categories = week.categories instanceof Map 
      ? week.categories 
      : new Map(Object.entries(week.categories as any));
    
    topCategories.forEach(category => {
      dataPoint[category] = Math.round(((categories.get(category) as number) || 0) * 10) / 10;
    });
    
    return dataPoint;
  });

  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-2">Week-over-Week Trend</h2>
      <p className="text-sm text-gray-600 mb-6">
        Top 5 task categories tracked across {weeklyTrend.length} weeks
      </p>

      <ResponsiveContainer width="100%" height={350}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="week" 
            tick={{ fontSize: 12 }}
            label={{ value: 'Week', position: 'insideBottom', offset: -5 }}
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
          {topCategories.map((category, index) => (
            <Line
              key={category}
              type="monotone"
              dataKey={category}
              stroke={colors[index]}
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
