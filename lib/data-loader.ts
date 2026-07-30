import fs from 'fs';
import path from 'path';
import type { RawActivityLog, RawEmployee } from './types';

export async function loadActivityLogs(): Promise<RawActivityLog[]> {
  const filePath = path.join(process.cwd(), 'public', 'data', 'activity_logs.csv');
  const text = fs.readFileSync(filePath, 'utf-8');
  
  const lines = text.trim().split('\n');
  const headers = lines[0].split(',');
  
  const logs: RawActivityLog[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    
    if (values.length === headers.length) {
      logs.push({
        employee_id: values[0],
        department: values[1],
        timestamp: values[2],
        app_used: values[3],
        task_category: values[4],
        duration_minutes: values[5],
        is_repetitive: values[6],
      });
    }
  }
  
  return logs;
}

export async function loadEmployees(): Promise<RawEmployee[]> {
  const filePath = path.join(process.cwd(), 'public', 'data', 'employees.json');
  const text = fs.readFileSync(filePath, 'utf-8');
  const data = JSON.parse(text);
  
  return data.employees || data.data?.employees || [];
}

// Helper function to parse CSV lines properly (handling quoted values)
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  
  result.push(current);
  
  return result;
}
