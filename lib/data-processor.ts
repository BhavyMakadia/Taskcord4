import { parse as parseDate } from 'date-fns';
import type {
  RawActivityLog,
  RawEmployee,
  NormalizedActivityLog,
  NormalizedEmployee,
  DataQualityReport,
  JoinedData,
} from './types';

// App name canonicalization mapping
const APP_MAPPING: Record<string, string> = {
  'gmail': 'Gmail',
  'GMAIL': 'Gmail',
  'Gmail': 'Gmail',
  ' Gmail ': 'Gmail',
  'outlook': 'Outlook',
  'MS Outlook': 'Outlook',
  'Outlook': 'Outlook',
  'MS outlook': 'Outlook',
  'excel': 'Excel',
  'EXCEL': 'Excel',
  'Excel': 'Excel',
  'MS Excel': 'Excel',
  'Microsoft Excel': 'Excel',
  'word': 'Word',
  'Word': 'Word',
  'MS Word': 'Word',
  'Microsoft Word': 'Word',
  'ppt': 'PowerPoint',
  'PowerPoint': 'PowerPoint',
  'Powerpoint': 'PowerPoint',
  'MS PowerPoint': 'PowerPoint',
  'MS Powerpoint': 'PowerPoint',
  'chrome': 'Chrome',
  'Chrome': 'Chrome',
  'Google Chrome': 'Chrome',
  'slack': 'Slack',
  'SLACK': 'Slack',
  'Slack': 'Slack',
  'jira': 'Jira',
  'JIRA': 'Jira',
  'Jira': 'Jira',
  'salesforce': 'Salesforce',
  'Salesforce': 'Salesforce',
  'SFDC': 'Salesforce',
  'Sales Force': 'Salesforce',
  'zoho': 'Zoho CRM',
  'Zoho': 'Zoho CRM',
  'Zoho CRM': 'Zoho CRM',
  'sap': 'SAP',
  'SAP': 'SAP',
  'tally': 'Tally',
  'Tally': 'Tally',
  'Tally ERP': 'Tally',
  'zoom': 'Zoom',
  'ZOOM': 'Zoom',
  'Zoom': 'Zoom',
  'notion': 'Notion',
  'Notion': 'Notion',
  'whatsapp web': 'WhatsApp',
  'WhatsApp': 'WhatsApp',
  'WhatsApp Web': 'WhatsApp',
  '': 'Unknown',
  '-': 'Unknown',
  'NA': 'Unknown',
};

// Task category canonicalization mapping
const TASK_MAPPING: Record<string, string> = {
  'EMAIL TRIAGE': 'Email Triage',
  'Email Triage': 'Email Triage',
  'email triage': 'Email Triage',
  'CRM Update': 'CRM Updates',
  'CRM Updates': 'CRM Updates',
  'crm updates': 'CRM Updates',
  'Cal Mgmt': 'Calendar Mgmt',
  'Calendar Mgmt': 'Calendar Mgmt',
  'calendar management': 'Calendar Mgmt',
  'Client Call': 'Client Comms',
  'Client Comms': 'Client Comms',
  'Client Communication': 'Client Comms',
  'client communication': 'Client Comms',
  'DATA ENTRY': 'Data Entry',
  'Data Entry': 'Data Entry',
  'data entry': 'Data Entry',
  'data-entry': 'Data Entry',
  'REPORTING': 'Reporting',
  'Reporting': 'Reporting',
  'reporting': 'Reporting',
  'Recon': 'Reconciliation',
  'Reconciliation': 'Reconciliation',
  'reconciliation': 'Reconciliation',
  'Invoice Proc': 'Invoice Processing',
  'Invoice Processing': 'Invoice Processing',
  'invoice processing': 'Invoice Processing',
  'Lead Entry': 'Lead Entry',
  'Lead-Entry': 'Lead Entry',
  'lead entry': 'Lead Entry',
  'Internal Comms': 'Internal Comms',
  'Internal Communication': 'Internal Comms',
  'internal comms': 'Internal Comms',
  'Vendor Mgmt': 'Vendor Mgmt',
  'vendor management': 'Vendor Mgmt',
  'Vendor Portals': 'Vendor Portals',
  'vendor portals': 'Vendor Portals',
  'Deck Building': 'Deck Building',
  'deck building': 'Deck Building',
  'Slide Building': 'Deck Building',
  'Document Drafting': 'Document Drafting',
  'Drafting': 'Document Drafting',
  'doc drafting': 'Document Drafting',
  'Docs': 'Document Drafting',
  'Status Updates': 'Status Updates',
  'status updates': 'Status Updates',
  'Ticket Updates': 'Ticket Updates',
  'ticket updates': 'Ticket Updates',
  'GST Filing Prep': 'GST Filing Prep',
  'GST Prep': 'GST Filing Prep',
  'gst filing prep': 'GST Filing Prep',
  'Bookkeeping': 'Bookkeeping',
  'bookkeeping': 'Bookkeeping',
  'Pipeline Review': 'Pipeline Review',
  'pipeline review': 'Pipeline Review',
  'Research': 'Research',
  'research': 'Research',
  'Notes': 'Notes',
  'notes': 'Notes',
  'Internal Meeting': 'Internal Meeting',
  'meetings': 'Internal Meeting',
  'Documentation': 'Documentation',
  'documentation': 'Documentation',
  '': 'Uncategorized',
  '-': 'Uncategorized',
  'NA': 'Uncategorized',
};

const OUTLIER_DURATION_THRESHOLD = 480; // 8 hours in minutes

export function canonicalizeApp(app: string): string {
  const trimmed = app.trim();
  return APP_MAPPING[trimmed] || APP_MAPPING[trimmed.toLowerCase()] || trimmed;
}

export function canonicalizeTaskCategory(category: string): string {
  const trimmed = category.trim();
  return TASK_MAPPING[trimmed] || TASK_MAPPING[trimmed.toLowerCase()] || trimmed;
}

export function parseTimestamp(timestamp: string): Date | null {
  const formats = [
    'yyyy-MM-dd HH:mm:ss',
    "yyyy-MM-dd'T'HH:mm:ss",
    'dd/MM/yyyy HH:mm',
    'yyyy-MM-dd HH:mm',
  ];

  for (const format of formats) {
    try {
      const parsed = parseDate(timestamp, format, new Date());
      if (!isNaN(parsed.getTime())) {
        return parsed;
      }
    } catch {
      continue;
    }
  }

  return null;
}

export function normalizeRepetitive(value: string): boolean | null {
  const trimmed = value.trim().toLowerCase();
  
  if (['true', '1', 'yes'].includes(trimmed)) {
    return true;
  }
  
  if (['false', '0', 'no'].includes(trimmed)) {
    return false;
  }
  
  if (trimmed === '' || trimmed === '-' || trimmed === 'na') {
    return null;
  }
  
  return null;
}

export function processActivityLogs(
  rawLogs: RawActivityLog[]
): {
  normalized: NormalizedActivityLog[];
  report: Partial<DataQualityReport>;
} {
  const normalized: NormalizedActivityLog[] = [];
  const report: Partial<DataQualityReport> = {
    rowsDropped: {
      unknownId: 0,
      invalidDuration: 0,
      negativeDuration: 0,
      unparseableTimestamp: 0,
      exactDuplicate: 0,
    },
    rowsFlagged: {
      outlierDuration: 0,
      unknownApp: 0,
      unknownCategory: 0,
      nullRepetitive: 0,
    },
  };

  const seen = new Set<string>();

  for (const row of rawLogs) {
    // Check for unknown/invalid employee ID
    if (row.employee_id === '?' || !row.employee_id.match(/^E0\d\d$/)) {
      report.rowsDropped!.unknownId++;
      continue;
    }

    // Parse timestamp
    const timestamp = parseTimestamp(row.timestamp);
    if (!timestamp) {
      report.rowsDropped!.unparseableTimestamp++;
      continue;
    }

    // Validate duration
    const durationStr = row.duration_minutes.trim();
    if (durationStr === '' || isNaN(Number(durationStr))) {
      report.rowsDropped!.invalidDuration++;
      continue;
    }

    const duration = Number(durationStr);
    if (duration < 0) {
      report.rowsDropped!.negativeDuration++;
      continue;
    }

    // Check for exact duplicates
    const key = `${row.employee_id}-${row.timestamp}-${row.app_used}-${row.task_category}`;
    if (seen.has(key)) {
      report.rowsDropped!.exactDuplicate++;
      continue;
    }
    seen.add(key);

    // Canonicalize app and task category
    const appUsed = canonicalizeApp(row.app_used);
    const taskCategory = canonicalizeTaskCategory(row.task_category);

    // Normalize repetitive flag
    const isRepetitive = normalizeRepetitive(row.is_repetitive);

    // Flag outliers and special cases
    const isOutlier = duration > OUTLIER_DURATION_THRESHOLD;
    const isZeroDuration = duration === 0;

    if (isOutlier) {
      report.rowsFlagged!.outlierDuration++;
    }
    if (appUsed === 'Unknown') {
      report.rowsFlagged!.unknownApp++;
    }
    if (taskCategory === 'Uncategorized') {
      report.rowsFlagged!.unknownCategory++;
    }
    if (isRepetitive === null) {
      report.rowsFlagged!.nullRepetitive++;
    }

    normalized.push({
      employeeId: row.employee_id,
      department: row.department,
      timestamp,
      appUsed,
      taskCategory,
      durationMinutes: duration,
      isRepetitive,
      isOutlier,
      isZeroDuration,
    });
  }

  return { normalized, report };
}

export function normalizeEmployee(raw: RawEmployee): NormalizedEmployee {
  // Extract employee ID
  const employeeId = raw.EmployeeID || raw.employee_id || '';

  // Extract name
  const name = raw.name || raw.Name || '';

  // Extract department
  const department = raw.department || raw.Dept || '';

  // Extract role
  const role = raw.role || raw.Role || raw.meta?.role || '';

  // Extract tenure
  const tenureMonths = raw.tenureMonths || raw.tenure_months || raw.meta?.tenure_months || 0;

  // Extract compensation
  let compensation: NormalizedEmployee['compensation'] = null;
  let compensationMissing = true;

  if (raw.salary_LPA) {
    compensation = {
      annualInr: raw.salary_LPA * 100000,
      sourceUnit: 'lpa',
      raw: raw.salary_LPA,
    };
    compensationMissing = false;
  } else if (raw.annual_ctc_inr || raw.meta?.compensation?.annual) {
    const annualInr = raw.annual_ctc_inr || raw.meta?.compensation?.annual || 0;
    compensation = {
      annualInr,
      sourceUnit: 'annual',
      raw: annualInr,
    };
    compensationMissing = false;
  } else if (raw.hourly_rate_inr) {
    // hourly rate × 8 hours × 22 days × 12 months
    const annualInr = raw.hourly_rate_inr * 8 * 22 * 12;
    compensation = {
      annualInr,
      sourceUnit: 'hourly',
      raw: raw.hourly_rate_inr,
    };
    compensationMissing = false;
  }

  // Extract working hours
  let workingHours: { start: string; end: string } | null = null;
  if (typeof raw.working_hours === 'string') {
    const match = raw.working_hours.match(/(\d+:?\d*)-(\d+:?\d*)/);
    if (match) {
      workingHours = {
        start: match[1].includes(':') ? match[1] : `${match[1]}:00`,
        end: match[2].includes(':') ? match[2] : `${match[2]}:00`,
      };
    }
  } else if (raw.working_hours && typeof raw.working_hours === 'object') {
    workingHours = raw.working_hours;
  }

  // Extract status
  const status = (raw.status || raw.Status || 'active').toLowerCase() === 'terminated' 
    ? 'terminated' 
    : 'active';

  const terminatedOn = raw.terminated_on || null;

  return {
    employeeId,
    name,
    department,
    role,
    tenureMonths,
    compensation,
    workingHours,
    status,
    terminatedOn,
    compensationMissing,
    departmentInferred: false,
  };
}

export function processEmployees(
  rawEmployees: RawEmployee[],
  activities: NormalizedActivityLog[]
): {
  employees: Map<string, NormalizedEmployee>;
  report: Partial<DataQualityReport>;
} {
  const employees = new Map<string, NormalizedEmployee>();
  const report: Partial<DataQualityReport> = {
    duplicateResolution: null,
    departmentBackfills: [],
    employeesWithNoMetadata: [],
    metadataRecordsWithNoActivity: [],
  };

  // Track duplicates
  const employeeGroups = new Map<string, RawEmployee[]>();
  
  for (const raw of rawEmployees) {
    const id = raw.EmployeeID || raw.employee_id || '';
    if (!employeeGroups.has(id)) {
      employeeGroups.set(id, []);
    }
    employeeGroups.get(id)!.push(raw);
  }

  // Handle duplicates (specifically E007)
  for (const [id, records] of employeeGroups.entries()) {
    if (records.length > 1) {
      // Prefer record with annual_ctc_inr (post-migration field)
      const chosen = records.find(r => r.annual_ctc_inr) || records[0];
      report.duplicateResolution = {
        employeeId: id,
        record1: records[0],
        record2: records[1],
        chosen,
        reason: 'Preferred record with annual_ctc_inr field (post-migration schema)',
      };
      
      const normalized = normalizeEmployee(chosen);
      employees.set(id, normalized as NormalizedEmployee);
    } else if (records.length === 1) {
      const normalized = normalizeEmployee(records[0]);
      employees.set(id, normalized as NormalizedEmployee);
    }
  }

  // Backfill missing departments from activity logs
  for (const [id, employee] of employees.entries()) {
    if (!employee.department || employee.department === '') {
      // Find most common department in activity logs
      const deptCounts = new Map<string, number>();
      for (const activity of activities) {
        if (activity.employeeId === id) {
          const count = deptCounts.get(activity.department) || 0;
          deptCounts.set(activity.department, count + 1);
        }
      }

      if (deptCounts.size > 0) {
        const inferredDept = Array.from(deptCounts.entries()).sort((a, b) => b[1] - a[1])[0][0];
        employee.department = inferredDept;
        employee.departmentInferred = true;
        report.departmentBackfills!.push({
          employeeId: id,
          inferredDepartment: inferredDept,
        });
      } else {
        employee.department = 'Unknown';
      }
    }
  }

  // Find employees with no metadata (e.g., E013)
  const employeeIdsInActivities = new Set(activities.map(a => a.employeeId));
  for (const id of employeeIdsInActivities) {
    if (!employees.has(id)) {
      report.employeesWithNoMetadata!.push(id);
    }
  }

  // Find metadata records with no activity (e.g., E099)
  for (const id of employees.keys()) {
    if (!employeeIdsInActivities.has(id)) {
      report.metadataRecordsWithNoActivity!.push(id);
    }
  }

  return { employees, report };
}

export function joinData(
  rawActivities: RawActivityLog[],
  rawEmployees: RawEmployee[]
): JoinedData {
  const { normalized: activities, report: activityReport } = processActivityLogs(rawActivities);
  const { employees, report: employeeReport } = processEmployees(rawEmployees, activities);

  const qualityReport: DataQualityReport = {
    rowsDropped: activityReport.rowsDropped!,
    rowsFlagged: activityReport.rowsFlagged!,
    employeesWithNoMetadata: employeeReport.employeesWithNoMetadata!,
    metadataRecordsWithNoActivity: employeeReport.metadataRecordsWithNoActivity!,
    duplicateResolution: employeeReport.duplicateResolution!,
    departmentBackfills: employeeReport.departmentBackfills!,
  };

  return {
    activities,
    employees,
    qualityReport,
  };
}
