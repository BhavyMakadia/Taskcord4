'use client';

import { useEffect, useState } from 'react';

interface EmployeeProfile {
  employeeId: string;
  name: string;
  department: string;
  role: string;
  totalHours: number;
  repetitiveHours: number;
  repetitiveShare: number;
  topCategories: Array<{
    category: string;
    hours: number;
    isRepetitive: boolean;
  }>;
  peerComparison: {
    avgRepetitiveShare: number;
    peerCount: number;
  };
}

interface EmployeeProfileModalProps {
  employeeId: string | null;
  onClose: () => void;
}

export function EmployeeProfileModal({ employeeId, onClose }: EmployeeProfileModalProps) {
  const [profile, setProfile] = useState<EmployeeProfile | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!employeeId) {
      setProfile(null);
      return;
    }

    setLoading(true);
    fetch(`/api/employee/${employeeId}`)
      .then(res => res.json())
      .then(data => {
        setProfile(data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [employeeId]);

  if (!employeeId) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Employee Profile</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
          >
            ×
          </button>
        </div>

        <div className="p-6">
          {loading && (
            <div className="text-center py-12">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading profile...</p>
            </div>
          )}

          {!loading && profile && (
            <div className="space-y-6">
              {/* Header Info */}
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6">
                <h3 className="text-2xl font-bold text-blue-900 mb-2">{profile.name}</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-blue-600">Employee ID</p>
                    <p className="font-semibold text-blue-900">{profile.employeeId}</p>
                  </div>
                  <div>
                    <p className="text-blue-600">Department</p>
                    <p className="font-semibold text-blue-900">{profile.department}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-blue-600">Role</p>
                    <p className="font-semibold text-blue-900">{profile.role}</p>
                  </div>
                </div>
              </div>

              {/* Time Stats */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <p className="text-sm text-gray-600 mb-1">Total Hours</p>
                  <p className="text-2xl font-bold text-gray-900">{profile.totalHours.toFixed(1)}</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4 text-center">
                  <p className="text-sm text-green-600 mb-1">Repetitive Hours</p>
                  <p className="text-2xl font-bold text-green-900">{profile.repetitiveHours.toFixed(1)}</p>
                </div>
                <div className="bg-blue-50 rounded-lg p-4 text-center">
                  <p className="text-sm text-blue-600 mb-1">Repetitive Share</p>
                  <p className="text-2xl font-bold text-blue-900">{(profile.repetitiveShare * 100).toFixed(0)}%</p>
                </div>
              </div>

              {/* Top Categories */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Top Task Categories</h4>
                <div className="space-y-2">
                  {profile.topCategories.map((cat, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{cat.category}</p>
                        <p className="text-sm text-gray-600">{cat.hours.toFixed(1)} hours</p>
                      </div>
                      {cat.isRepetitive && (
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                          Repetitive
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Peer Comparison */}
              {profile.peerComparison.peerCount > 0 && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <h4 className="font-semibold text-orange-900 mb-2">Peer Comparison</h4>
                  <p className="text-sm text-orange-800 mb-3">
                    Compared to {profile.peerComparison.peerCount} other {profile.role}(s)
                  </p>
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <p className="text-xs text-orange-600 mb-1">Your Repetitive Share</p>
                      <div className="h-4 bg-white rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-600"
                          style={{ width: `${profile.repetitiveShare * 100}%` }}
                        />
                      </div>
                      <p className="text-xs text-orange-900 mt-1">{(profile.repetitiveShare * 100).toFixed(1)}%</p>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-orange-600 mb-1">Peer Average</p>
                      <div className="h-4 bg-white rounded-full overflow-hidden">
                        <div
                          className="h-full bg-orange-600"
                          style={{ width: `${profile.peerComparison.avgRepetitiveShare * 100}%` }}
                        />
                      </div>
                      <p className="text-xs text-orange-900 mt-1">{(profile.peerComparison.avgRepetitiveShare * 100).toFixed(1)}%</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {!loading && !profile && (
            <div className="text-center py-12 text-gray-500">
              <p>Unable to load employee profile</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
