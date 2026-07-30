'use client';

import { AutomationPriority } from '@/lib/types';
import { useState } from 'react';

export function AutomationPriorities({ priorities }: { priorities: AutomationPriority[] }) {
  const [showDetails, setShowDetails] = useState<string | null>(null);

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-900">Automation Priority Ranking</h2>
        <p className="text-sm text-gray-600 mt-1">
          Ranked by volume (40%), repetitiveness (25%), employee concentration (15%), and cost impact (20%)
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rank</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Task Category</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Score</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Volume (hrs)</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Repetitive %</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Employees</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">₹ Impact</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {priorities.slice(0, 10).map((priority, index) => (
              <tr
                key={priority.category}
                className="hover:bg-gray-50 cursor-pointer"
                onClick={() => setShowDetails(showDetails === priority.category ? null : priority.category)}
              >
                <td className="px-6 py-4 text-sm text-gray-900 font-medium">{index + 1}</td>
                <td className="px-6 py-4 text-sm text-gray-900">{priority.category}</td>
                <td className="px-6 py-4 text-sm text-right">
                  <div className="flex items-center justify-end gap-2">
                    <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full"
                        style={{ width: `${priority.score * 100}%` }}
                      />
                    </div>
                    <span className="font-medium text-gray-900">{(priority.score * 100).toFixed(1)}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600 text-right">{priority.volume.toFixed(1)}</td>
                <td className="px-6 py-4 text-sm text-gray-600 text-right">{(priority.repetitivenessShare * 100).toFixed(0)}%</td>
                <td className="px-6 py-4 text-sm text-gray-600 text-right">{priority.concentration}</td>
                <td className="px-6 py-4 text-sm text-gray-600 text-right">₹{Math.round(priority.rupeeImpact / 1000)}K</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showDetails && (
        <div className="p-6 bg-blue-50 border-t border-blue-200">
          {priorities.filter(p => p.category === showDetails).map(priority => (
            <div key={priority.category} className="space-y-2 text-sm">
              <h3 className="font-semibold text-blue-900">{priority.category} - Score Breakdown</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
                <div>
                  <div className="text-xs text-blue-600 uppercase">Volume (40%)</div>
                  <div className="text-lg font-semibold text-blue-900">{(priority.volumeScore * 40).toFixed(1)}</div>
                  <div className="text-xs text-blue-700">{priority.volume.toFixed(1)} hours</div>
                </div>
                <div>
                  <div className="text-xs text-blue-600 uppercase">Repetitive (25%)</div>
                  <div className="text-lg font-semibold text-blue-900">{(priority.repetitivenessScore * 25).toFixed(1)}</div>
                  <div className="text-xs text-blue-700">{(priority.repetitivenessShare * 100).toFixed(0)}% repetitive</div>
                </div>
                <div>
                  <div className="text-xs text-blue-600 uppercase">Concentration (15%)</div>
                  <div className="text-lg font-semibold text-blue-900">{(priority.concentrationScore * 15).toFixed(1)}</div>
                  <div className="text-xs text-blue-700">{priority.concentration} employees</div>
                </div>
                <div>
                  <div className="text-xs text-blue-600 uppercase">₹ Impact (20%)</div>
                  <div className="text-lg font-semibold text-blue-900">{(priority.rupeeImpactScore * 20).toFixed(1)}</div>
                  <div className="text-xs text-blue-700">₹{Math.round(priority.rupeeImpact / 1000)}K</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
