'use client';

import { DataQualityReport } from '@/lib/types';
import { useState } from 'react';

export function DataQualityPanel({ report }: { report: DataQualityReport }) {
  const [isOpen, setIsOpen] = useState(false);

  const totalDropped = Object.values(report.rowsDropped).reduce((sum, val) => sum + val, 0);
  const totalFlagged = Object.values(report.rowsFlagged).reduce((sum, val) => sum + val, 0);

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between text-left"
      >
        <div className="flex items-center gap-2">
          <span className="text-2xl">⚠️</span>
          <div>
            <h3 className="font-semibold text-amber-900">Data Quality Report</h3>
            <p className="text-sm text-amber-700">
              {totalDropped} rows dropped, {totalFlagged} rows flagged
            </p>
          </div>
        </div>
        <span className="text-amber-600">{isOpen ? '▼' : '▶'}</span>
      </button>

      {isOpen && (
        <div className="mt-4 space-y-4 text-sm">
          <div>
            <h4 className="font-semibold text-amber-900 mb-2">Rows Dropped</h4>
            <ul className="space-y-1 text-amber-800">
              <li>• Unknown/invalid employee IDs: {report.rowsDropped.unknownId}</li>
              <li>• Invalid duration: {report.rowsDropped.invalidDuration}</li>
              <li>• Negative duration: {report.rowsDropped.negativeDuration}</li>
              <li>• Unparseable timestamp: {report.rowsDropped.unparseableTimestamp}</li>
              <li>• Exact duplicates: {report.rowsDropped.exactDuplicate}</li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-amber-900 mb-2">Rows Flagged (Kept)</h4>
            <ul className="space-y-1 text-amber-800">
              <li>• Outlier duration (&gt;480min): {report.rowsFlagged.outlierDuration}</li>
              <li>• Unknown app: {report.rowsFlagged.unknownApp}</li>
              <li>• Uncategorized task: {report.rowsFlagged.unknownCategory}</li>
              <li>• Null repetitive flag: {report.rowsFlagged.nullRepetitive}</li>
            </ul>
          </div>

          {report.duplicateResolution && (
            <div>
              <h4 className="font-semibold text-amber-900 mb-2">Duplicate Resolution</h4>
              <p className="text-amber-800">
                Employee {report.duplicateResolution.employeeId} appeared twice. 
                Resolved by: {report.duplicateResolution.reason}
              </p>
            </div>
          )}

          {report.employeesWithNoMetadata.length > 0 && (
            <div>
              <h4 className="font-semibold text-amber-900 mb-2">Employees with No Metadata</h4>
              <p className="text-amber-800">
                {report.employeesWithNoMetadata.join(', ')} - Activity logged but no HRMS record
              </p>
            </div>
          )}

          {report.metadataRecordsWithNoActivity.length > 0 && (
            <div>
              <h4 className="font-semibold text-amber-900 mb-2">Metadata with No Activity</h4>
              <p className="text-amber-800">
                {report.metadataRecordsWithNoActivity.join(', ')} - HRMS record but no activity logged
              </p>
            </div>
          )}

          {report.departmentBackfills.length > 0 && (
            <div>
              <h4 className="font-semibold text-amber-900 mb-2">Department Backfills</h4>
              {report.departmentBackfills.map(bf => (
                <p key={bf.employeeId} className="text-amber-800">
                  • {bf.employeeId}: Inferred as {bf.inferredDepartment} from activity logs
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
