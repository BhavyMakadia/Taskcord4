'use client';

import { useEffect, useState } from 'react';
import { HeadlineMetricsDisplay } from '@/components/headline-metrics';
import { DataQualityPanel } from '@/components/data-quality-panel';
import { AutomationPriorities } from '@/components/automation-priorities';
import { BreakdownChart } from '@/components/breakdown-chart';
import { AIChat } from '@/components/ai-chat';
import { WeeklyTrendChart } from '@/components/weekly-trend-chart';
import { EmployeeDrillDown } from '@/components/employee-drill-down';
import { EmployeeProfileModal } from '@/components/employee-profile-modal';

export default function Home() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/data')
      .then(res => res.json())
      .then(data => {
        setData(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading workforce data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-8 max-w-md">
          <h2 className="text-xl font-bold text-red-900 mb-2">Error Loading Data</h2>
          <p className="text-red-700">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Workforce Pulse</h1>
              <p className="text-sm text-gray-600 mt-1">
                Automation opportunity analysis
                {data?.metrics?.dateRange?.start && data?.metrics?.dateRange?.end && (
                  <> for {new Date(data.metrics.dateRange.start).toLocaleDateString()} - {new Date(data.metrics.dateRange.end).toLocaleDateString()}</>
                )}
              </p>
            </div>
            <button 
              onClick={() => window.location.href = '/api/export'}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm"
            >
              📄 Export Summary
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Data Quality Panel */}
        {data.qualityReport && (
          <DataQualityPanel report={data.qualityReport} />
        )}

        {/* Headline Metrics */}
        {data.metrics && (
          <HeadlineMetricsDisplay metrics={data.metrics} />
        )}

        {/* Anomaly Callout */}
        {data.anomaly && (
          <div className="bg-orange-50 border-l-4 border-orange-400 p-6 rounded-lg">
            <div className="flex items-start">
              <span className="text-3xl mr-4">🔔</span>
              <div>
                <h3 className="text-lg font-semibold text-orange-900 mb-1">Anomaly Detected</h3>
                <p className="text-orange-800">{data.anomaly.description}</p>
              </div>
            </div>
          </div>
        )}

        {/* Automation Priorities */}
        {data.priorities && (
          <AutomationPriorities priorities={data.priorities} />
        )}

        {/* Breakdown Chart */}
        {data.breakdowns && (
          <BreakdownChart breakdowns={data.breakdowns} />
        )}

        {/* AI Chat */}
        <div className="grid grid-cols-1 gap-8">
          <AIChat />
        </div>

        {/* Weekly Trend */}
        {data.weeklyTrend && data.weeklyTrend.length > 0 && (
          <WeeklyTrendChart weeklyTrend={data.weeklyTrend} />
        )}

        {/* Employee Directory with Drill-Down */}
        {data.employees && (
          <>
            <EmployeeDrillDown 
              employees={data.employees} 
              onSelectEmployee={setSelectedEmployeeId}
            />
            <EmployeeProfileModal
              employeeId={selectedEmployeeId}
              onClose={() => setSelectedEmployeeId(null)}
            />
          </>
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-600">
            Workforce Pulse • Built with Next.js, TypeScript, and Tailwind CSS
          </p>
        </div>
      </footer>
    </div>
  );
}
