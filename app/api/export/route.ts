import { NextRequest, NextResponse } from 'next/server';
import { loadActivityLogs, loadEmployees } from '@/lib/data-loader';
import { joinData } from '@/lib/data-processor';
import { calculateHeadlineMetrics, calculateAutomationPriorities } from '@/lib/metrics';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const rawActivities = await loadActivityLogs();
    const rawEmployees = await loadEmployees();
    const joinedData = joinData(rawActivities, rawEmployees);
    
    const metrics = calculateHeadlineMetrics(joinedData);
    const priorities = calculateAutomationPriorities(joinedData).slice(0, 5);
    
    // Generate simple HTML report (PDF generation would require @react-pdf/renderer setup)
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Workforce Pulse - Executive Summary</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
    h1 { color: #1e40af; border-bottom: 3px solid #3b82f6; padding-bottom: 10px; }
    h2 { color: #374151; margin-top: 30px; }
    .metric { background: #eff6ff; padding: 20px; margin: 20px 0; border-radius: 8px; }
    .metric-value { font-size: 36px; font-weight: bold; color: #1e40af; }
    .metric-label { font-size: 14px; color: #6b7280; margin-top: 5px; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th { background: #f3f4f6; padding: 12px; text-align: left; font-weight: 600; }
    td { padding: 12px; border-bottom: 1px solid #e5e7eb; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid #e5e7eb; font-size: 12px; color: #6b7280; }
  </style>
</head>
<body>
  <h1>Workforce Pulse - Executive Summary</h1>
  
  <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
  <p><strong>Date Range:</strong> ${metrics.dateRange.start.toLocaleDateString()} - ${metrics.dateRange.end.toLocaleDateString()}</p>
  <p><strong>Days Covered:</strong> ${metrics.daysCovered.toFixed(1)} days</p>
  
  <h2>Key Metrics</h2>
  
  <div class="metric">
    <div class="metric-value">${metrics.hoursPerMonth.toFixed(0)} hours/month</div>
    <div class="metric-label">Recoverable through automation (60% capture rate assumed)</div>
  </div>
  
  <div class="metric">
    <div class="metric-value">₹${Math.round(metrics.rupeePerMonth / 1000)}K/month</div>
    <div class="metric-label">Cost savings potential based on employee compensation</div>
    ${metrics.employeesWithMissingComp > 0 ? `<p style="font-size: 12px; margin-top: 10px;">* Excludes ~${metrics.hoursExcludedDueToMissingComp.toFixed(0)}h from ${metrics.employeesWithMissingComp} employee(s) with no compensation data</p>` : ''}
  </div>
  
  <h2>Top 5 Automation Priorities</h2>
  <p>Ranked by volume (40%), repetitiveness (25%), employee concentration (15%), and cost impact (20%)</p>
  
  <table>
    <thead>
      <tr>
        <th>Rank</th>
        <th>Task Category</th>
        <th>Score</th>
        <th>Volume (hrs)</th>
        <th>Repetitive %</th>
        <th>Employees</th>
        <th>₹ Impact</th>
      </tr>
    </thead>
    <tbody>
      ${priorities.map((p, i) => `
        <tr>
          <td><strong>${i + 1}</strong></td>
          <td>${p.category}</td>
          <td>${(p.score * 100).toFixed(1)}</td>
          <td>${p.volume.toFixed(1)}</td>
          <td>${(p.repetitivenessShare * 100).toFixed(0)}%</td>
          <td>${p.concentration}</td>
          <td>₹${Math.round(p.rupeeImpact / 1000)}K</td>
        </tr>
      `).join('')}
    </tbody>
  </table>
  
  <h2>Methodology</h2>
  <p><strong>Automation Capture Rate:</strong> 60% of logged repetitive time is assumed to be realistically automatable. This accounts for human review, exception handling, and edge cases.</p>
  
  <p><strong>Hourly Cost Calculation:</strong> Based on employee compensation data (annual salary / 2112 working hours per year). Employees without compensation data are excluded from cost calculations.</p>
  
  <p><strong>Data Quality:</strong> All activities have been normalized for inconsistent timestamps, app names, and task categories. Outliers (>8 hours duration) are excluded from calculations. See the full Data Quality Report in the dashboard for details.</p>
  
  <div class="footer">
    <p><strong>Workforce Pulse</strong> | Generated from ${metrics.daysCovered.toFixed(0)} days of activity data</p>
    <p>This report was generated from normalized activity logs and HRMS data. All figures are estimates based on logged activity and may not reflect complete work time.</p>
  </div>
</body>
</html>
    `;
    
    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html',
        'Content-Disposition': `attachment; filename="workforce-pulse-summary-${new Date().toISOString().split('T')[0]}.html"`,
      },
    });
  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json(
      { error: 'Failed to generate export' },
      { status: 500 }
    );
  }
}
