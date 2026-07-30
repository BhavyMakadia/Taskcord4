import { NextRequest, NextResponse } from 'next/server';
import { loadActivityLogs, loadEmployees } from '@/lib/data-loader';
import { joinData } from '@/lib/data-processor';
import { getEmployeeProfile } from '@/lib/metrics';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: employeeId } = await params;
    
    const rawActivities = await loadActivityLogs();
    const rawEmployees = await loadEmployees();
    const joinedData = joinData(rawActivities, rawEmployees);
    
    const profile = getEmployeeProfile(employeeId, joinedData);
    
    if (!profile) {
      return NextResponse.json(
        { error: 'Employee not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(profile);
  } catch (error) {
    console.error('Error loading employee profile:', error);
    return NextResponse.json(
      { error: 'Failed to load employee profile' },
      { status: 500 }
    );
  }
}
