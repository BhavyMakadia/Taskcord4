import { NextResponse } from 'next/server';
import { loadActivityLogs, loadEmployees } from '@/lib/data-loader';
import { joinData } from '@/lib/data-processor';
import { 
  calculateHeadlineMetrics, 
  calculateAutomationPriorities,
  getBreakdownByDimension,
  detectAnomalies,
  getWeeklyTrend,
} from '@/lib/metrics';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const rawActivities = await loadActivityLogs();
    const rawEmployees = await loadEmployees();
    
    const joinedData = joinData(rawActivities, rawEmployees);
    const metrics = calculateHeadlineMetrics(joinedData);
    const priorities = calculateAutomationPriorities(joinedData);
    const anomaly = detectAnomalies(joinedData);
    const weeklyTrend = getWeeklyTrend(joinedData).map(week => ({
      week: week.week,
      categories: Object.fromEntries(week.categories),
    }));
    
    const breakdowns = {
      category: getBreakdownByDimension('category', joinedData),
      app: getBreakdownByDimension('app', joinedData),
      department: getBreakdownByDimension('department', joinedData),
    };
    
    return NextResponse.json({
      metrics,
      priorities,
      breakdowns,
      anomaly,
      weeklyTrend,
      qualityReport: joinedData.qualityReport,
      employees: Array.from(joinedData.employees.values()),
    });
  } catch (error) {
    console.error('Error loading data:', error);
    return NextResponse.json(
      { error: 'Failed to load data' },
      { status: 500 }
    );
  }
}
