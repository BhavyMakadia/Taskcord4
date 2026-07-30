import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { loadActivityLogs, loadEmployees } from '@/lib/data-loader';
import { joinData } from '@/lib/data-processor';
import {
  calculateHeadlineMetrics,
  calculateAutomationPriorities,
  getBreakdownByDimension,
  getEmployeeProfile,
} from '@/lib/metrics';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

export const runtime = 'edge';

// Dataset query tool for the AI
function queryDataset(filters: any, joinedData: any) {
  const { activities, employees } = joinedData;
  
  let filteredActivities = activities;
  
  if (filters.department) {
    filteredActivities = filteredActivities.filter((a: any) => 
      a.department.toLowerCase() === filters.department.toLowerCase()
    );
  }
  
  if (filters.employeeId) {
    filteredActivities = filteredActivities.filter((a: any) => 
      a.employeeId === filters.employeeId
    );
  }
  
  if (filters.taskCategory) {
    filteredActivities = filteredActivities.filter((a: any) => 
      a.taskCategory.toLowerCase().includes(filters.taskCategory.toLowerCase())
    );
  }
  
  const filteredData = {
    ...joinedData,
    activities: filteredActivities,
  };
  
  const metrics = calculateHeadlineMetrics(filteredData);
  const priorities = calculateAutomationPriorities(filteredData);
  const breakdowns = {
    category: getBreakdownByDimension('category', filteredData),
    app: getBreakdownByDimension('app', filteredData),
    department: getBreakdownByDimension('department', filteredData),
  };
  
  return {
    metrics,
    priorities: priorities.slice(0, 10),
    breakdowns,
    activityCount: filteredActivities.length,
  };
}

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();
    
    // Load and process data
    const rawActivities = await loadActivityLogs();
    const rawEmployees = await loadEmployees();
    const joinedData = joinData(rawActivities, rawEmployees);
    
    // Prepare aggregated data for context
    const metrics = calculateHeadlineMetrics(joinedData);
    const priorities = calculateAutomationPriorities(joinedData).slice(0, 10);
    const departmentBreakdown = getBreakdownByDimension('department', joinedData);
    
    const employeeList = Array.from(joinedData.employees.values()).map(emp => ({
      id: emp.employeeId,
      name: emp.name,
      department: emp.department,
      role: emp.role,
      hasCompensation: !!emp.compensation,
    }));
    
    const systemPrompt = `You are an AI assistant analyzing workforce automation opportunities for a company. You have access to normalized activity log data and employee metadata.

Current Dataset Summary:
- Date Range: ${metrics.dateRange.start.toISOString().split('T')[0]} to ${metrics.dateRange.end.toISOString().split('T')[0]} (${metrics.daysCovered.toFixed(1)} days)
- Recoverable Hours/Month: ${metrics.hoursPerMonth.toFixed(1)} hours (60% automation capture rate assumed)
- Recoverable ₹/Month: ₹${Math.round(metrics.rupeePerMonth).toLocaleString('en-IN')}
- Employees: ${employeeList.length} tracked employees

Top Automation Priorities:
${priorities.slice(0, 5).map((p, i) => `${i + 1}. ${p.category}: Score ${(p.score * 100).toFixed(1)}%, ${p.volume.toFixed(1)} hours, ${(p.repetitivenessShare * 100).toFixed(1)}% repetitive, ${p.concentration} employees`).join('\n')}

Department Breakdown:
${departmentBreakdown.map(d => `- ${d.label}: ${d.hours.toFixed(1)} total hours, ${d.repetitiveHours.toFixed(1)} repetitive`).join('\n')}

Employees:
${employeeList.slice(0, 15).map(e => `- ${e.id}: ${e.name} (${e.department} - ${e.role})`).join('\n')}

When answering questions:
1. Ground all quantitative claims in the data above
2. Cite specific figures (row counts, categories, date ranges)
3. If asked about specific employees, departments, or categories, provide precise breakdowns
4. Consider the 60% automation capture rate assumption when discussing recoverable time/money
5. Note when data is missing (e.g., ${metrics.employeesWithMissingComp} employees lack compensation data)

You can reference the data above to answer questions. Always be specific with numbers and cite your sources.`;

    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2048,
      system: systemPrompt,
      messages: messages,
    });
    
    const assistantMessage = response.content[0];
    
    return NextResponse.json({
      role: 'assistant',
      content: assistantMessage.type === 'text' ? assistantMessage.text : '',
    });
    
  } catch (error: any) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to process chat request' },
      { status: 500 }
    );
  }
}
