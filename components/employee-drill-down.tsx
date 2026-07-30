'use client';

import { useState } from 'react';
import { NormalizedEmployee } from '@/lib/types';

interface EmployeeDrillDownProps {
  employees: NormalizedEmployee[];
  onSelectEmployee: (employeeId: string) => void;
}

export function EmployeeDrillDown({ employees, onSelectEmployee }: EmployeeDrillDownProps) {
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');

  // Get unique departments
  const departments = ['all', ...new Set(employees.map(e => e.department))];

  // Filter employees
  const filteredEmployees = selectedDepartment === 'all'
    ? employees
    : employees.filter(e => e.department === selectedDepartment);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">Employee Directory</h2>
        <select
          value={selectedDepartment}
          onChange={(e) => setSelectedDepartment(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {departments.map(dept => (
            <option key={dept} value={dept}>
              {dept === 'all' ? 'All Departments' : dept}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredEmployees.map(employee => (
          <button
            key={employee.employeeId}
            onClick={() => onSelectEmployee(employee.employeeId)}
            className="text-left p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md transition-all"
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{employee.name}</h3>
                <p className="text-sm text-gray-600">{employee.employeeId}</p>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                employee.status === 'active' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {employee.status}
              </span>
            </div>
            <p className="text-sm text-gray-700 mb-1">{employee.role}</p>
            <p className="text-xs text-gray-500">{employee.department}</p>
            {employee.departmentInferred && (
              <p className="text-xs text-amber-600 mt-1">⚠️ Dept inferred</p>
            )}
            {employee.compensationMissing && (
              <p className="text-xs text-red-600 mt-1">⚠️ No compensation data</p>
            )}
          </button>
        ))}
      </div>

      {filteredEmployees.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No employees found in this department
        </div>
      )}
    </div>
  );
}
