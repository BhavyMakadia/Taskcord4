# Data Integration Guide

## Current Status

The application is built with **sample data** (10 rows) for demonstration purposes. To use the full challenge dataset, follow the instructions below.

## Integrating Full Activity Logs

The challenge provides a 540-row CSV file. Here's how to integrate it:

### Step 1: Obtain the Full CSV

From the challenge brief document (`activity-logs (4).csv`), you have the complete 540-row dataset.

### Step 2: Format Verification

Ensure the CSV has these exact columns:
```
employee_id,department,timestamp,app_used,task_category,duration_minutes,is_repetitive
```

### Step 3: Replace Sample Data

Copy the full CSV content to:
```
public/data/activity_logs.csv
```

You can do this by:

**Option A: Manual copy**
```bash
cp path/to/activity-logs.csv public/data/activity_logs.csv
```

**Option B: Direct edit**
1. Open `public/data/activity_logs.csv`
2. Replace content with full dataset
3. Save

**Option C: Script (PowerShell)**
```powershell
# If you have the CSV file
Copy-Item "path\to\activity-logs.csv" "public\data\activity_logs.csv"
```

### Step 4: Verify

The full CSV should contain:
- **540 rows** (excluding header)
- **Employee IDs**: E001-E015, plus some "?" entries
- **Date range**: October 6-24, 2025
- **Departments**: Operations, Finance, Sales, Customer Support, HR, Marketing

### Step 5: Test

```bash
npm run dev
```

Navigate to http://localhost:3000 and verify:
1. Data quality panel shows ~540 total activities
2. Headline metrics reflect full dataset
3. All employees (E001-E015) appear
4. Charts show complete breakdown

## Known Data Issues (Expected)

The data processor handles these automatically:

### Will be DROPPED:
- ❌ Rows with `?` as employee_id
- ❌ Negative duration values
- ❌ Blank/non-numeric duration
- ❌ Unparseable timestamps
- ❌ Exact duplicates

### Will be FLAGGED but KEPT:
- ⚠️ Duration > 480 minutes (excluded from sums)
- ⚠️ Unknown apps (mapped to "Unknown")
- ⚠️ Uncategorized tasks (mapped to "Uncategorized")
- ⚠️ Null repetitive flags (excluded from repetitive calculations)

Check the Data Quality Panel on the dashboard to see exact counts.

## Employee Data

The `employees.json` file is already complete with:
- E001-E012, E014, E015
- E007 appears twice (duplicate handled automatically)
- E013 missing (flagged in data quality report)
- E099 has no activity (flagged in data quality report)

## Testing Specific Edge Cases

After integrating full data, verify these are handled:

### E007 Duplicate
- Should see "Duplicate Resolution" in data quality panel
- Should show which record was chosen and why

### E013 Missing Metadata
- Should appear in "Employees with No Metadata" section
- Activities included in time views
- Excluded from rupee calculations

### E099 No Activity
- Should appear in "Metadata with No Activity" section
- Not shown in charts/rankings

### Outliers
- Check for entries with duration 999 (E012, E013, E024 in sample data)
- Should be flagged in "Outlier duration" count
- Should be excluded from headline metrics

## Data Quality Expectations

After full integration, expect approximately:

```
Rows Dropped:
- Unknown IDs: 2-3 (? entries)
- Invalid duration: 2-3 (blank values)
- Negative duration: 1-2
- Unparseable timestamp: 0-1
- Exact duplicates: 1-2

Rows Flagged:
- Outlier duration: 3-5 (>480 min)
- Unknown app: 2-3
- Uncategorized task: 2-3
- Null repetitive: 1-2
```

## Debugging

If numbers seem off after integration:

1. **Check CSV format**
   - No extra commas
   - Quotes around fields with commas
   - Consistent line endings

2. **Check encoding**
   - Should be UTF-8
   - No BOM (Byte Order Mark)

3. **Inspect data quality report**
   - Shows exactly what was dropped/flagged
   - Gives reasons for each

4. **Check browser console**
   - Look for parsing errors
   - Check network tab for 500 errors

5. **Check server logs**
   ```bash
   npm run dev
   # Watch terminal output
   ```

## Performance with Full Dataset

With 540 rows:
- Data load: < 100ms
- Processing: < 200ms
- Chart render: < 500ms
- Total page load: < 1s

Should still feel instant. If slow:
- Check for console errors
- Verify no infinite loops in filtering
- Consider memoization for large aggregations

## Extending to Larger Datasets

If you want to test with >1000 rows:

1. **Add pagination** to API routes
2. **Implement caching** (Redis, Vercel KV)
3. **Use Web Workers** for heavy processing
4. **Add virtual scrolling** to tables
5. **Lazy load** charts

Current architecture supports up to ~5000 rows before optimization needed.

## Production Checklist

Before deploying with full data:

- [ ] Full 540-row CSV in place
- [ ] Data quality report shows expected counts
- [ ] Headline metrics make sense (e.g., 50-200 hours/month recoverable)
- [ ] All 15 employees visible (except E099)
- [ ] Charts show meaningful breakdowns
- [ ] AI chat can answer questions accurately
- [ ] No console errors
- [ ] Mobile view works

## Support

If you encounter issues:
1. Check data quality panel for clues
2. Review this guide's "Debugging" section
3. Inspect browser console and network tab
4. Check the README.md for methodology explanations
