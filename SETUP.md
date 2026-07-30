# Setup Guide for Workforce Pulse

## Prerequisites

- Node.js 18+ and npm
- An Anthropic API key (for AI chat functionality)

## Installation Steps

### 1. Install Dependencies

```bash
cd workforce-pulse
npm install
```

### 2. Setup Data Files

The application needs two data files in `public/data/`:

**Option A: Use the setup script (for demo/testing)**
```bash
npm run setup
```

This creates sample data files. For production use, you need the full datasets.

**Option B: Manual setup (for full data)**

Copy the full data files:
- `activity_logs.csv` → `public/data/activity_logs.csv` (540 rows from the challenge brief)
- `employees.json` → `public/data/employees.json` (Already included)

The CSV should have these columns:
```
employee_id,department,timestamp,app_used,task_category,duration_minutes,is_repetitive
```

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory:

```bash
ANTHROPIC_API_KEY=sk-ant-api03-...your-key-here
```

To get an Anthropic API key:
1. Go to https://console.anthropic.com/
2. Sign up or log in
3. Navigate to API Keys
4. Create a new API key

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Vercel Deployment

### 1. Install Vercel CLI (optional)

```bash
npm install -g vercel
```

### 2. Deploy

```bash
vercel --prod
```

### 3. Configure Environment Variables

In the Vercel dashboard:
1. Go to Project Settings → Environment Variables
2. Add `ANTHROPIC_API_KEY` with your API key
3. Redeploy the application

Alternatively, during deployment:
```bash
vercel --prod -e ANTHROPIC_API_KEY=your-key-here
```

## Project Structure

```
workforce-pulse/
├── app/
│   ├── api/
│   │   ├── chat/route.ts          # AI chat API endpoint
│   │   └── data/route.ts          # Data processing API endpoint
│   ├── layout.tsx                  # Root layout
│   ├── page.tsx                    # Main dashboard page
│   └── globals.css                 # Global styles
├── components/
│   ├── ai-chat.tsx                 # AI assistant component
│   ├── automation-priorities.tsx   # Priority ranking table
│   ├── breakdown-chart.tsx         # Interactive charts
│   ├── data-quality-panel.tsx      # Data quality report
│   └── headline-metrics.tsx        # Key metrics display
├── lib/
│   ├── data-loader.ts              # Data file loading
│   ├── data-processor.ts           # Normalization & join logic
│   ├── metrics.ts                  # Calculation functions
│   └── types.ts                    # TypeScript type definitions
├── public/
│   └── data/
│       ├── activity_logs.csv       # Activity log data
│       └── employees.json          # HRMS employee data
├── .env.example                    # Example environment variables
├── .env.local                      # Your local environment (not committed)
├── package.json
├── tsconfig.json
└── README.md
```

## Troubleshooting

### "Failed to load data" error

1. Check that data files exist in `public/data/`
2. Verify CSV format matches expected schema
3. Check browser console for specific parsing errors

### AI Chat not working

1. Verify `ANTHROPIC_API_KEY` is set in `.env.local`
2. Check API key is valid and has credits
3. Look at server logs for API error messages

### Build errors

1. Clear Next.js cache: `rm -rf .next`
2. Reinstall dependencies: `rm -rf node_modules package-lock.json && npm install`
3. Check TypeScript errors: `npx tsc --noEmit`

## Development Tips

### Hot Reloading

The Next.js dev server supports hot reloading. Changes to React components will update instantly.

### Data Updates

If you modify the CSV or JSON files, refresh the page to reload data.

### Adding New Metrics

1. Add calculation logic to `lib/metrics.ts`
2. Expose via `/api/data` route
3. Create UI component in `components/`
4. Import and use in `app/page.tsx`

### Testing with Different Data

To test with different datasets:
1. Replace files in `public/data/`
2. Ensure schema matches expected format
3. Check data quality report for any issues

## Performance Notes

- Data processing happens server-side on each request
- Consider caching for production (Redis, Vercel KV)
- Large datasets (>1000 rows) may need pagination
- Chart rendering is client-side (Recharts)

## Security Notes

- Never commit `.env.local` to git
- API keys should only be in environment variables
- Compensation data is sensitive - consider authentication
- CORS is not configured (API routes are same-origin only)

## License

Built for evaluation as part of an engineering challenge.
