// Data validation script
// Run with: node scripts/validate-data.js

const fs = require('fs');
const path = require('path');

console.log('🔍 Validating data files...\n');

// Check activity_logs.csv
const csvPath = path.join(__dirname, '../public/data/activity_logs.csv');
if (!fs.existsSync(csvPath)) {
  console.error('❌ activity_logs.csv not found at public/data/activity_logs.csv');
  process.exit(1);
}

const csvContent = fs.readFileSync(csvPath, 'utf8');
const csvLines = csvContent.trim().split('\n');
const rowCount = csvLines.length - 1; // Exclude header

console.log(`✅ activity_logs.csv found`);
console.log(`   Rows: ${rowCount}`);

if (rowCount < 100) {
  console.log('   ⚠️  WARNING: Less than 100 rows - using sample data?');
  console.log('   📖 See DATA-INTEGRATION.md for full dataset integration');
} else if (rowCount >= 500 && rowCount <= 550) {
  console.log('   ✨ Full dataset detected (540 expected)');
} else {
  console.log(`   ⚠️  Unexpected row count (expected ~540)`);
}

// Check for required columns
const header = csvLines[0];
const requiredColumns = [
  'employee_id',
  'department',
  'timestamp',
  'app_used',
  'task_category',
  'duration_minutes',
  'is_repetitive'
];

console.log('\n📋 Column validation:');
for (const col of requiredColumns) {
  if (header.includes(col)) {
    console.log(`   ✅ ${col}`);
  } else {
    console.log(`   ❌ ${col} - MISSING!`);
  }
}

// Check employees.json
const jsonPath = path.join(__dirname, '../public/data/employees.json');
if (!fs.existsSync(jsonPath)) {
  console.error('\n❌ employees.json not found at public/data/employees.json');
  process.exit(1);
}

const jsonContent = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
const employees = jsonContent.employees || jsonContent.data?.employees || [];

console.log(`\n✅ employees.json found`);
console.log(`   Employee records: ${employees.length}`);

if (employees.length < 15) {
  console.log('   ⚠️  Expected ~16 records (including E099)');
}

// Check for duplicate E007
const e007Records = employees.filter(e => 
  (e.EmployeeID === 'E007' || e.employee_id === 'E007')
);
if (e007Records.length === 2) {
  console.log('   ✅ E007 duplicate detected (expected)');
} else {
  console.log('   ⚠️  E007 duplicate not found (should have 2 records)');
}

// Check for E013 (should be missing from HRMS)
const e013Records = employees.filter(e => 
  (e.EmployeeID === 'E013' || e.employee_id === 'E013')
);
if (e013Records.length === 0) {
  console.log('   ✅ E013 missing from HRMS (expected)');
} else {
  console.log('   ⚠️  E013 found in HRMS (unexpected - should be missing)');
}

// Check for E099 (should exist with no activity)
const e099Records = employees.filter(e => 
  (e.EmployeeID === 'E099' || e.employee_id === 'E099')
);
if (e099Records.length === 1) {
  console.log('   ✅ E099 exists in HRMS (expected)');
} else {
  console.log('   ⚠️  E099 not found in HRMS (unexpected)');
}

console.log('\n✅ Validation complete!');
console.log('\n💡 Next steps:');
console.log('   1. Run "npm run dev" to start the app');
console.log('   2. Check the Data Quality Panel in the UI');
console.log('   3. Verify headline metrics look reasonable');
console.log('   4. Test the AI chat with sample questions');
