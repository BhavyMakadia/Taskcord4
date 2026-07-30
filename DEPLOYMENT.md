# Deployment Guide

## Quick Deploy to Vercel

### Option 1: Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Navigate to project
cd workforce-pulse

# Deploy
vercel --prod
```

When prompted for environment variables, add:
```
ANTHROPIC_API_KEY=your-key-here
```

### Option 2: Vercel Dashboard

1. Push code to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin your-repo-url
   git push -u origin main
   ```

2. Import project in Vercel:
   - Go to https://vercel.com/new
   - Import your GitHub repository
   - Configure environment variables:
     - `ANTHROPIC_API_KEY`: Your Anthropic API key

3. Deploy

## Environment Variables

Required:
- `ANTHROPIC_API_KEY`: For AI chat functionality

Optional:
- `NODE_ENV`: Automatically set by Vercel

## Build Command

Vercel will automatically detect Next.js and use:
```
npm run build
```

## Output Directory

```
.next
```

## Install Command

```
npm install
```

## Important Notes

### Data Files

The `public/data/` directory contains sample data. For production use with the full challenge dataset:

1. Copy the full 540-row CSV from the challenge document to `public/data/activity_logs.csv`
2. Ensure `employees.json` is complete with all employee records
3. Redeploy

### API Routes

- `/api/data` - Main data processing endpoint
- `/api/chat` - AI assistant endpoint (requires ANTHROPIC_API_KEY)

Both run server-side and will work automatically on Vercel.

### Edge Runtime

The chat API uses Edge runtime for faster cold starts. This is configured in the route file and requires no additional setup.

## Post-Deployment Checklist

1. ✅ Site loads at deployed URL
2. ✅ Dashboard displays metrics
3. ✅ Data quality panel shows correct counts
4. ✅ Charts render properly
5. ✅ AI chat responds (check API key is set)
6. ✅ Mobile view works (test at 375px width)
7. ✅ No console errors

## Mobile Testing

Test these breakpoints:
- 375px (iPhone SE)
- 390px (iPhone 12)
- 768px (iPad)
- 1024px (Desktop)

## Performance

Expected metrics:
- First Contentful Paint: < 1.5s
- Time to Interactive: < 3.5s
- Lighthouse Score: > 90

## Troubleshooting

### "Failed to load data" on deployed site

- Check that data files are in `public/data/`
- Verify build logs for any errors
- Check browser network tab for 404s

### AI chat returns 500 error

- Verify ANTHROPIC_API_KEY is set in Vercel environment variables
- Check function logs in Vercel dashboard
- Ensure API key has available credits

### Build fails

- Check build logs for specific errors
- Ensure all dependencies are in `package.json`
- Verify TypeScript has no errors locally: `npx tsc --noEmit`

## Custom Domain

To add a custom domain:
1. Go to project settings in Vercel
2. Navigate to Domains
3. Add your domain
4. Configure DNS as instructed

## Monitoring

Vercel provides:
- Real-time logs
- Performance analytics
- Error tracking

Access via: https://vercel.com/dashboard → Your Project → Monitoring

## Cost

This project uses:
- Vercel: Free tier (hobby plan)
- Anthropic API: Pay-per-use (check pricing at anthropic.com)

Estimated API costs: ~$0.01-0.05 per chat interaction depending on conversation length.
