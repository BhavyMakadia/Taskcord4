// Core data types for the Workforce Pulse application

export interface RawActivityLog {
  employee_id: string;
  department: string;
  timestamp: string;
  app_used: string;
  task_category: string;
  duration_minutes: string;
  is_repetitive: string;
}

export interface NormalizedActivityLog {
  employeeId: string;
  department: string;
  timestamp: Date;
  appUsed: string;
  taskCategory: string;
  durationMinutes: number;
  isRepetitive: boolean | null;
  isOutlier: boolean;
  isZeroDuration: boolean;
}

export interface RawEmployee {
  EmployeeID?: string;
  employee_id?: string;
  name?: string;
  Name?: string;
  department?: string;
  Dept?: string;
  role?: string;
  Role?: string;
  tenureMonths?: number;
  tenure_months?: number;
  salary_LPA?: number;
  annual_ctc_inr?: number;
  hourly_rate_inr?: number;
  working_hours?: string | { start: string; end: string };
  status?: string;
  Status?: string;
  terminated_on?: string;
  meta?: {
    role?: string;
    tenure_months?: number;
    compensation?: {
      annual?: number;
    };
  };
}

export interface NormalizedEmployee {
  employeeId: string;
  name: string;
  department: string;
  role: string;
  tenureMonths: number;
  compensation: {
    annualInr: number;
    sourceUnit: 'lpa' | 'hourly' | 'annual';
    raw: number;
  } | null;
  workingHours: { start: string; end: string } | null;
  status: 'active' | 'terminated';
  terminatedOn: string | null;
  compensationMissing: boolean;
  departmentInferred: boolean;
}

export interface DataQualityReport {
  rowsDropped: {
    unknownId: number;
    invalidDuration: number;
    negativeDuration: number;
    unparseableTimestamp: number;
    exactDuplicate: number;
  };
  rowsFlagged: {
    outlierDuration: number;
    unknownApp: number;
    unknownCategory: number;
    nullRepetitive: number;
  };
  employeesWithNoMetadata: string[];
  metadataRecordsWithNoActivity: string[];
  duplicateResolution: {
    employeeId: string;
    record1: RawEmployee;
    record2: RawEmployee;
    chosen: RawEmployee;
    reason: string;
  } | null;
  departmentBackfills: Array<{
    employeeId: string;
    inferredDepartment: string;
  }>;
}

export interface JoinedData {
  activities: NormalizedActivityLog[];
  employees: Map<string, NormalizedEmployee>;
  qualityReport: DataQualityReport;
}

export interface HeadlineMetrics {
  hoursPerMonth: number;
  rupeePerMonth: number;
  dateRange: { start: Date; end: Date };
  daysCovered: number;
  hoursExcludedDueToMissingComp: number;
  employeesWithMissingComp: number;
}

export interface AutomationPriority {
  category: string;
  score: number;
  volume: number;
  volumeScore: number;
  repetitivenessShare: number;
  repetitivenessScore: number;
  concentration: number;
  concentrationScore: number;
  rupeeImpact: number;
  rupeeImpactScore: number;
}

export interface EmployeeProfile {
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
