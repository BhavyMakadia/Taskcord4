import type {
  JoinedData,
  HeadlineMetrics,
  AutomationPriority,
  EmployeeProfile,
  NormalizedActivityLog,
  NormalizedEmployee,
} from './types';

const AUTOMATION_CAPTURE_RATE = 0.6; // 60% of repetitive time is realistically automatable

export function calculateHeadlineMetrics(data: JoinedData): HeadlineMetrics {
  const { activities, employees } = data;

  // Filter out outliers and null repetitive flags
  const validActivities = activities.filter(
    a => !a.isOutlier && a.isRepetitive !== null
  );

  // Calculate date range
  const timestamps = activities.map(a => a.timestamp.getTime());
  const start = new Date(Math.min(...timestamps));
  const end = new Date(Math.max(...timestamps));
  const daysCovered = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);

  // Calculate total repetitive minutes
  const repetitiveMinutes = validActivities
    .filter(a => a.isRepetitive === true)
    .reduce((sum, a) => sum + a.durationMinutes, 0);

  // Convert to hours per month
  const repetitiveHours = repetitiveMinutes / 60;
  const hoursPerMonth = (repetitiveHours / daysCovered) * 30 * AUTOMATION_CAPTURE_RATE;

  // Calculate rupee per month
  let rupeePerMonth = 0;
  let hoursExcludedDueToMissingComp = 0;
  const employeesWithMissingCompSet = new Set<string>();

  for (const activity of validActivities) {
    if (activity.isRepetitive === true) {
      const employee = employees.get(activity.employeeId);
      if (employee && employee.compensation) {
        const hourlyRate = employee.compensation.annualInr / (22 * 8 * 12);
        const hours = activity.durationMinutes / 60;
        rupeePerMonth += hours * hourlyRate * AUTOMATION_CAPTURE_RATE;
      } else {
        hoursExcludedDueToMissingComp += activity.durationMinutes / 60;
        employeesWithMissingCompSet.add(activity.employeeId);
      }
    }
  }

  // Normalize to per-month
  rupeePerMonth = (rupeePerMonth / daysCovered) * 30;

  return {
    hoursPerMonth,
    rupeePerMonth,
    dateRange: { start, end },
    daysCovered,
    hoursExcludedDueToMissingComp,
    employeesWithMissingComp: employeesWithMissingCompSet.size,
  };
}

export function calculateAutomationPriorities(data: JoinedData): AutomationPriority[] {
  const { activities, employees } = data;

  // Filter out outliers
  const validActivities = activities.filter(a => !a.isOutlier);

  // Group by task category
  const categoryStats = new Map<string, {
    totalMinutes: number;
    repetitiveMinutes: number;
    employeeIds: Set<string>;
    rupeeImpact: number;
  }>();

  for (const activity of validActivities) {
    if (!categoryStats.has(activity.taskCategory)) {
      categoryStats.set(activity.taskCategory, {
        totalMinutes: 0,
        repetitiveMinutes: 0,
        employeeIds: new Set(),
        rupeeImpact: 0,
      });
    }

    const stats = categoryStats.get(activity.taskCategory)!;
    stats.totalMinutes += activity.durationMinutes;
    stats.employeeIds.add(activity.employeeId);

    if (activity.isRepetitive === true) {
      stats.repetitiveMinutes += activity.durationMinutes;

      const employee = employees.get(activity.employeeId);
      if (employee && employee.compensation) {
        const hourlyRate = employee.compensation.annualInr / (22 * 8 * 12);
        const hours = activity.durationMinutes / 60;
        stats.rupeeImpact += hours * hourlyRate * AUTOMATION_CAPTURE_RATE;
      }
    }
  }

  // Calculate scores
  const priorities: AutomationPriority[] = [];
  
  // Find max values for normalization
  const maxVolume = Math.max(...Array.from(categoryStats.values()).map(s => s.totalMinutes));
  const maxConcentration = Math.max(...Array.from(categoryStats.values()).map(s => s.employeeIds.size));
  const maxRupee = Math.max(...Array.from(categoryStats.values()).map(s => s.rupeeImpact));

  for (const [category, stats] of categoryStats.entries()) {
    const volumeScore = stats.totalMinutes / maxVolume;
    const repetitivenessShare = stats.totalMinutes > 0 ? stats.repetitiveMinutes / stats.totalMinutes : 0;
    const concentrationScore = stats.employeeIds.size / maxConcentration;
    const rupeeImpactScore = maxRupee > 0 ? stats.rupeeImpact / maxRupee : 0;

    // Weighted score: volume (40%), repetitiveness (25%), concentration (15%), rupee (20%)
    const score = (
      volumeScore * 0.4 +
      repetitivenessShare * 0.25 +
      concentrationScore * 0.15 +
      rupeeImpactScore * 0.2
    );

    priorities.push({
      category,
      score,
      volume: stats.totalMinutes / 60, // Convert to hours
      volumeScore,
      repetitivenessShare,
      repetitivenessScore: repetitivenessShare,
      concentration: stats.employeeIds.size,
      concentrationScore,
      rupeeImpact: stats.rupeeImpact,
      rupeeImpactScore,
    });
  }

  // Sort by score descending
  priorities.sort((a, b) => b.score - a.score);

  return priorities;
}

export function getEmployeeProfile(
  employeeId: string,
  data: JoinedData
): EmployeeProfile | null {
  const { activities, employees } = data;
  const employee = employees.get(employeeId);

  if (!employee) {
    return null;
  }

  // Filter activities for this employee (exclude outliers)
  const employeeActivities = activities.filter(
    a => a.employeeId === employeeId && !a.isOutlier
  );

  const totalHours = employeeActivities.reduce((sum, a) => sum + a.durationMinutes, 0) / 60;
  const repetitiveHours = employeeActivities
    .filter(a => a.isRepetitive === true)
    .reduce((sum, a) => sum + a.durationMinutes, 0) / 60;

  const repetitiveShare = totalHours > 0 ? repetitiveHours / totalHours : 0;

  // Calculate top categories
  const categoryStats = new Map<string, { hours: number; repetitiveHours: number }>();
  for (const activity of employeeActivities) {
    if (!categoryStats.has(activity.taskCategory)) {
      categoryStats.set(activity.taskCategory, { hours: 0, repetitiveHours: 0 });
    }
    const stats = categoryStats.get(activity.taskCategory)!;
    stats.hours += activity.durationMinutes / 60;
    if (activity.isRepetitive === true) {
      stats.repetitiveHours += activity.durationMinutes / 60;
    }
  }

  const topCategories = Array.from(categoryStats.entries())
    .map(([category, stats]) => ({
      category,
      hours: stats.hours,
      isRepetitive: stats.repetitiveHours > 0,
    }))
    .sort((a, b) => b.hours - a.hours)
    .slice(0, 5);

  // Calculate peer comparison
  const peerActivities = activities.filter(
    a => {
      const emp = employees.get(a.employeeId);
      return emp && emp.role === employee.role && a.employeeId !== employeeId && !a.isOutlier;
    }
  );

  const peerEmployeeIds = new Set(peerActivities.map(a => a.employeeId));
  
  // Calculate peer repetitive share
  const peerTotalHours = peerActivities.reduce((sum, a) => sum + a.durationMinutes, 0) / 60;
  const peerRepetitiveHours = peerActivities
    .filter(a => a.isRepetitive === true)
    .reduce((sum, a) => sum + a.durationMinutes, 0) / 60;

  const avgRepetitiveShare = peerTotalHours > 0 ? peerRepetitiveHours / peerTotalHours : 0;

  return {
    employeeId,
    name: employee.name,
    department: employee.department,
    role: employee.role,
    totalHours,
    repetitiveHours,
    repetitiveShare,
    topCategories,
    peerComparison: {
      avgRepetitiveShare,
      peerCount: peerEmployeeIds.size,
    },
  };
}

export function detectAnomalies(data: JoinedData): {
  type: 'employee' | 'day' | 'outlier';
  description: string;
  details: any;
} | null {
  const { activities, employees } = data;

  // Anomaly 1: Employee with repetitive share >2 std dev above department mean
  const departmentStats = new Map<string, {
    employeeShares: Array<{ id: string; share: number }>;
  }>();

  for (const [empId, employee] of employees.entries()) {
    const empActivities = activities.filter(a => a.employeeId === empId && !a.isOutlier);
    const total = empActivities.reduce((sum, a) => sum + a.durationMinutes, 0);
    const repetitive = empActivities
      .filter(a => a.isRepetitive === true)
      .reduce((sum, a) => sum + a.durationMinutes, 0);

    if (total > 0) {
      const share = repetitive / total;
      
      if (!departmentStats.has(employee.department)) {
        departmentStats.set(employee.department, { employeeShares: [] });
      }
      
      departmentStats.get(employee.department)!.employeeShares.push({
        id: empId,
        share,
      });
    }
  }

  for (const [dept, stats] of departmentStats.entries()) {
    if (stats.employeeShares.length > 1) {
      const shares = stats.employeeShares.map(s => s.share);
      const mean = shares.reduce((sum, s) => sum + s, 0) / shares.length;
      const variance = shares.reduce((sum, s) => sum + Math.pow(s - mean, 2), 0) / shares.length;
      const stdDev = Math.sqrt(variance);

      for (const emp of stats.employeeShares) {
        if (emp.share > mean + 2 * stdDev) {
          const employee = employees.get(emp.id)!;
          return {
            type: 'employee',
            description: `${employee.name} (${employee.role}) has ${(emp.share * 100).toFixed(1)}% repetitive task share, >2σ above ${dept} department average of ${(mean * 100).toFixed(1)}%`,
            details: {
              employeeId: emp.id,
              name: employee.name,
              department: dept,
              repetitiveShare: emp.share,
              departmentMean: mean,
              stdDev,
            },
          };
        }
      }
    }
  }

  // Anomaly 2: Outlier duration rows concentrated in one person
  const outliersByEmployee = new Map<string, number>();
  for (const activity of activities.filter(a => a.isOutlier)) {
    outliersByEmployee.set(
      activity.employeeId,
      (outliersByEmployee.get(activity.employeeId) || 0) + 1
    );
  }

  const maxOutliers = Math.max(...Array.from(outliersByEmployee.values()));
  if (maxOutliers >= 3) {
    const [empId] = Array.from(outliersByEmployee.entries()).find(([, count]) => count === maxOutliers)!;
    const employee = employees.get(empId);
    
    return {
      type: 'outlier',
      description: `${employee?.name || empId} has ${maxOutliers} activity entries exceeding 8 hours duration`,
      details: {
        employeeId: empId,
        name: employee?.name,
        outlierCount: maxOutliers,
      },
    };
  }

  return null;
}

export function getBreakdownByDimension(
  dimension: 'category' | 'app' | 'department',
  data: JoinedData
): Array<{ label: string; hours: number; repetitiveHours: number }> {
  const { activities } = data;
  
  const stats = new Map<string, { hours: number; repetitiveHours: number }>();

  for (const activity of activities.filter(a => !a.isOutlier && !a.isZeroDuration)) {
    let key: string;
    
    switch (dimension) {
      case 'category':
        key = activity.taskCategory;
        break;
      case 'app':
        key = activity.appUsed;
        break;
      case 'department':
        key = activity.department;
        break;
    }

    if (!stats.has(key)) {
      stats.set(key, { hours: 0, repetitiveHours: 0 });
    }

    const stat = stats.get(key)!;
    stat.hours += activity.durationMinutes / 60;
    
    if (activity.isRepetitive === true) {
      stat.repetitiveHours += activity.durationMinutes / 60;
    }
  }

  return Array.from(stats.entries())
    .map(([label, stat]) => ({
      label,
      hours: stat.hours,
      repetitiveHours: stat.repetitiveHours,
    }))
    .sort((a, b) => b.hours - a.hours);
}

export function getWeeklyTrend(data: JoinedData): Array<{
  week: string;
  categories: Map<string, number>;
}> {
  const { activities } = data;

  // Group by ISO week
  const weeklyData = new Map<string, Map<string, number>>();

  for (const activity of activities.filter(a => !a.isOutlier)) {
    const date = activity.timestamp;
    const year = date.getFullYear();
    
    // Calculate ISO week
    const startOfYear = new Date(year, 0, 1);
    const days = Math.floor((date.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000));
    const week = Math.ceil((days + startOfYear.getDay() + 1) / 7);
    const weekKey = `${year}-W${week.toString().padStart(2, '0')}`;

    if (!weeklyData.has(weekKey)) {
      weeklyData.set(weekKey, new Map());
    }

    const categories = weeklyData.get(weekKey)!;
    const current = categories.get(activity.taskCategory) || 0;
    categories.set(activity.taskCategory, current + activity.durationMinutes / 60);
  }

  return Array.from(weeklyData.entries())
    .map(([week, categories]) => ({ week, categories }))
    .sort((a, b) => a.week.localeCompare(b.week));
}
