'use client';

import { HeadlineMetrics } from '@/lib/types';
import { useState } from 'react';

export function HeadlineMetricsDisplay({ metrics }: { metrics: HeadlineMetrics }) {
  const [showMethodology, setShowMethodology] = useState(false);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-8 border border-blue-200">
          <div className="text-sm font-medium text-blue-700 mb-2">Recoverable per Month</div>
          <div className="text-5xl font-bold text-blue-900 mb-1">
            {metrics.hoursPerMonth.toFixed(0)}
            <span className="text-2xl font-normal text-blue-700 ml-2">hours</span>
          </div>
          <div className="text-sm text-blue-600 mt-2">
            Through automation (60% capture rate)
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-8 border border-green-200">
          <div className="text-sm font-medium text-green-700 mb-2">Cost Savings per Month</div>
          <div className="text-5xl font-bold text-green-900 mb-1">
            ₹{Math.round(metrics.rupeePerMonth / 1000)}K
            <span className="text-2xl font-normal text-green-700 ml-2"></span>
          </div>
          <div className="text-sm text-green-600 mt-2">
            Based on employee compensation data
          </div>
          {metrics.employeesWithMissingComp > 0 && (
            <div className="text-xs text-green-600 mt-1">
              * Excludes ~{metrics.hoursExcludedDueToMissingComp.toFixed(0)}h from {metrics.employeesWithMissingComp} employee(s) with no compensation data
            </div>
          )}
        </div>
      </div>

      <button
        onClick={() => setShowMethodology(!showMethodology)}
        className="text-sm text-gray-600 hover:text-gray-900 underline"
      >
        {showMethodology ? 'Hide' : 'Show'} Methodology
      </button>

      {showMethodology && (
        <div className="bg-gray-50 rounded-lg p-6 text-sm space-y-4">
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Hours/Month Calculation</h4>
            <ol className="list-decimal list-inside space-y-1 text-gray-700">
              <li>Filter activities where is_repetitive = true (excludes nulls and outliers &gt;480 min)</li>
              <li>Sum duration_minutes for repetitive tasks</li>
              <li>Convert to hours</li>
              <li>Normalize to per-month rate: (total_hours / {metrics.daysCovered.toFixed(1)} days) × 30</li>
              <li>Apply 60% automation capture rate (assumption: not all repetitive work can be fully automated)</li>
            </ol>
            <p className="mt-2 text-gray-600">
              <strong>Data range:</strong> {metrics.dateRange.start.toLocaleDateString()} to {metrics.dateRange.end.toLocaleDateString()}
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-2">₹/Month Calculation</h4>
            <ol className="list-decimal list-inside space-y-1 text-gray-700">
              <li>For each employee with compensation data, calculate hourly cost: annual_compensation / (22 days × 8 hours × 12 months)</li>
              <li>For each repetitive activity: cost = (duration_minutes / 60) × hourly_cost × 0.6 capture rate</li>
              <li>Sum across all repetitive activities</li>
              <li>Normalize to per-month: (total_cost / {metrics.daysCovered.toFixed(1)} days) × 30</li>
            </ol>
            <p className="mt-2 text-gray-600">
              <strong>Hourly rate formula:</strong> LPA × 100,000 / (22 × 8 × 12) OR annual_ctc_inr / (22 × 8 × 12) OR hourly_rate_inr × 8 × 22 × 12
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
