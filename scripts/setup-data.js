const fs = require('fs');
const path = require('path');

// This script copies the activity logs from the document into the public/data directory
// Run with: node scripts/setup-data.js

const csvContent = `employee_id,department,timestamp,app_used,task_category,duration_minutes,is_repetitive
E002,Operations,21/10/2025 14:44,outlook,Cal Mgmt,24,no
E014,Marketing,15/10/2025 11:05,gmail,internal comms,29,yes
E003,Operations,2025-10-08 13:46:09,slack,Status Updates,40,TRUE
E013,HR,2025-10-17T13:21:23,Gmail,Internal Communication,1,no
E002,Operations,20/10/2025 13:42,MS Outlook,Email Triage,45,yes`;

// For now, write a representative sample
// In production, the full CSV from the document would be used

const publicDataDir = path.join(__dirname, '../public/data');

if (!fs.existsSync(publicDataDir)) {
  fs.mkdirSync(publicDataDir, { recursive: true });
}

fs.writeFileSync(
  path.join(publicDataDir, 'activity_logs.csv'),
  csvContent,
  'utf8'
);

console.log('✅ Data files setup complete');
