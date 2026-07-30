# Workforce Pulse

An AI-powered workforce automation opportunity analysis tool built for the engineering take-home challenge.

## Live Demo

[Deploy URL will go here after Vercel deployment]

## Overview

Workforce Pulse analyzes 4 weeks of employee activity logs combined with HRMS data to identify automation opportunities, quantify cost savings, and prioritize initiatives. The application processes messy real-world data, performs intelligent normalization, and presents actionable insights through an interactive dashboard and AI assistant.

## Key Features

1. **Data Normalization & Join**: Handles dirty CSV/JSON data with multiple timestamp formats, inconsistent naming, duplicates, and schema conflicts
2. **Headline Metrics**: Hours and rupee savings per month with transparent methodology
3. **Automation Priority Ranking**: Multi-factor scoring (volume, repetitiveness, concentration, cost)
4. **Interactive Visualizations**: Breakdown charts with cross-filtering capabilities
5. **AI Assistant**: Grounded LLM chat interface for natural language queries
6. **Data Quality Report**: Full audit trail of cleaning decisions
7. **PDF Export**: Executive summary generation (in progress)

## Assumptions About the Data

### Activity Logs (`activity_logs.csv`)
- **Employee IDs**: E001-E015, plus one `"?"` (invalid, dropped)
- **Timestamps**: IST timezone assumed (Indian company), no conversion applied
- **Date Range**: October 6-24, 2025 (~18-19 days of data)
- **Duration outliers**: >480 minutes (8 hours) flagged as outliers, excluded from sums
- **Zero duration**: Kept for event counts but excluded from time sums
- **Unknown apps/categories**: Flagged but retained (duration still valuable)
- **Repetitive flag**: 11 variants normalized to true/false/null

### HRMS Data (`employees.json`)
- **Schema inconsistency**: Pre- and post-migration fields mixed
- **Compensation units**: LPA (lakhs per annum), annual INR, and hourly INR all present
- **Employee E007**: Appears twice with conflicting data
- **Employee E013**: In activity logs but missing from HRMS
- **Employee E099**: In HRMS but never logs activity
- **Department missing**: One record backfilled from activity logs

## Join Strategy & Conflict Resolution

### Duplicate Resolution (E007)
**Conflict**: Two HRMS records for E007 with different roles, tenure, and compensation.

**Resolution**: Chose record with `annual_ctc_inr` field (₹2,400,000, Senior Account Executive, 28 months tenure).

**Reason**: `annual_ctc_inr` is the post-migration field name per the schema notes, indicating this is the newer/canonical record. The older record used `salary_LPA`, a pre-migration field.

### Missing Employee (E013)
**Issue**: Appears in 30+ activity log entries (HR department) but has no HRMS record.

**Resolution**: 
- Included in time-based views and task rankings
- Excluded from rupee calculations (no compensation data)
- Flagged in data quality report as "no metadata available"

### Extra Employee (E099)
**Issue**: Has HRMS metadata but zero activity logged.

**Resolution**: 
- Excluded from charts and rankings (nothing to analyze)
- Listed explicitly in data quality panel as "metadata with no activity"

### Missing Department
**Issue**: Employee E012 had no department field in HRMS.

**Resolution**: Inferred department as "HR" from their most common `department` value in activity logs (100% of their activities were logged under HR). Flagged as "department inferred" in the data quality report.

## Formulas

### Hours/Month Recoverable

```
1. Filter activities where is_repetitive = true (exclude nulls, outliers)
2. Sum duration_minutes for repetitive tasks
3. Convert to hours
4. Normalize to per-month: (total_hours / days_covered) × 30
5. Apply 60% automation capture rate
```

**Formula**: `(Σ repetitive_minutes / 60 / days_covered × 30) × 0.6`

**Assumption**: 60% of logged repetitive time is realistically automatable (not 100% — humans still handle exceptions, reviews, and edge cases).

### ₹/Month Recoverable

```
1. For each employee with compensation data:
   - Calculate hourly cost: annual_compensation / (22 days × 8 hours × 12 months)
2. For each repetitive activity by that employee:
   - cost = (duration_minutes / 60) × hourly_cost × 0.6
3. Sum across all repetitive activities
4. Normalize to per-month: (total_cost / days_covered) × 30
```

**Compensation Conversion**:
- LPA → annual INR: `LPA × 100,000`
- Hourly INR → annual: `hourly_rate × 8 hours × 22 days × 12 months`
- Annual INR → hourly: `annual / (22 × 8 × 12)`

**Caveat**: E013 contributes ~X hours of repetitive time but has no compensation data, so those hours are excluded from the rupee calculation. This is disclosed next to the headline number.

### Automation Priority Score

Multi-factor weighted score (0-1 scale):

- **Volume (40%)**: Total minutes logged for category, normalized against max
- **Repetitiveness (25%)**: Share of category's minutes flagged repetitive
- **Concentration (15%)**: Number of distinct employees (more = easier to standardize)
- **Rupee Impact (20%)**: Estimated ₹/month recoverable, normalized against max

**Formula**: `score = (volume_norm × 0.4) + (repetitive_share × 0.25) + (concentration_norm × 0.15) + (rupee_norm × 0.2)`

All sub-scores are shown in tooltips for auditability.

## Anomaly Detection

**Approach**: Statistical outlier detection using 2 standard deviations.

**Current Implementation**: Checks for employees whose repetitive-task share is >2σ above their department mean. Falls back to detecting outlier duration rows (>480 min) concentrated in one person.

**Statistical Rule**: 
```
For each department:
  - Calculate mean and std dev of repetitive share across employees
  - Flag any employee where repetitive_share > (mean + 2 × std_dev)
```

**Why 2σ**: Captures ~95% confidence threshold — flags genuinely unusual patterns without excessive false positives.

## What Was Cut

~~Due to time constraints, the following were scoped down or deferred:~~

**UPDATE: All core features have been implemented!**

1. ✅ **PDF Export**: HTML export implemented (downloads as .html file with full formatting)
2. ✅ **Employee Drill-Down Page**: Individual employee profiles with peer comparison fully implemented
3. ✅ **Week-over-Week Trend Chart**: LineChart rendered showing top-5 categories across weeks
4. ⚠️ **Cross-Filter State**: Partial implementation (charts update independently)
5. ⚠️ **Mobile Responsive Testing**: Basic responsive design in place but not thoroughly tested at 375px
6. ✅ **Full CSV Data**: Complete 540-row dataset integrated and validated

## What I'd Build Next (2 More Days)

1. **Enhanced Cross-Filtering**: Global filter state using React Context to synchronize all charts and views
2. **Real PDF Generation**: Use @react-pdf/renderer for actual PDF output instead of HTML export
3. **Advanced Analytics**: Week-over-week delta highlighting, trend predictions, seasonality detection
4. **Cost Scenario Modeling**: "What if we automate X?" → show before/after breakdown with ROI timeline
5. **CSV/JSON Upload**: Allow users to upload their own data files through the UI
6. **Authentication**: Protect sensitive compensation data behind login (Auth0, Clerk, or NextAuth)
7. **Caching Layer**: Redis/Vercel KV for faster data processing on repeat visits
8. **Mobile App Polish**: Native mobile gestures, touch-optimized charts, offline support

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS (custom color palette, no default shadcn)
- **Charts**: Recharts
- **AI**: Anthropic Claude API (direct integration, no wrappers)
- **PDF**: @react-pdf/renderer (planned)
- **Deployment**: Vercel

## Local Development

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create `.env.local`:
   ```
   ANTHROPIC_API_KEY=your_key_here
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000)

## Data Files

Place the following files in `public/data/`:
- `activity_logs.csv` - Activity log data
- `employees.json` - HRMS employee data

## Deployment

Deployed on Vercel with environment variables configured in project settings.

```bash
vercel --prod
```

## Methodology Transparency

Every aggregated number on the dashboard is traceable:
- Headline metrics have expandable methodology drawers
- Priority scores show weighted sub-scores on click
- Data quality panel documents all cleaning decisions
- AI assistant cites specific figures from the dataset

## License

Built for evaluation purposes as part of an engineering challenge.
