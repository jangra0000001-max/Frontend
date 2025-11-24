# Cron Job Setup Guide

This guide explains how to set up the nightly cron job that automatically creates result entries for all locations.

## What the Cron Job Does

Every night, the cron job:
1. Creates empty result entries for all games/locations for the next day
2. Uses the default times configured in the admin panel
3. Copies yesterday's results to the `yesterdayResult` field
4. Sets `todayResult` to null (empty) so you can fill it in later

## Setup Options

### Option 1: Vercel Cron (Recommended if deployed on Vercel)

1. Create a file `vercel.json` in your project root:

```json
{
  "crons": [
    {
      "path": "/api/cron/daily-results",
      "schedule": "0 2 * * *"
    }
  ]
}
```

This runs at 2:00 AM UTC daily (7:30 AM IST).

2. Add environment variable in Vercel dashboard:
   - `CRON_SECRET`: A secret key for authentication (e.g., generate a random string)

3. Update the cron endpoint to use Vercel's cron headers (optional but recommended)

### Option 2: External Cron Service (cron-job.org, EasyCron, etc.)

1. Sign up for a cron service like:
   - [cron-job.org](https://cron-job.org) (free)
   - [EasyCron](https://www.easycron.com) (free tier available)
   - [UptimeRobot](https://uptimerobot.com) (free)

2. Create a new cron job with:
   - **URL**: `https://your-domain.com/api/cron/daily-results`
   - **Schedule**: Daily at 2:00 AM UTC (or adjust for IST timezone)
   - **Method**: GET
   - **Headers**: 
     - `Authorization: Bearer YOUR_CRON_SECRET`

3. Set the `CRON_SECRET` environment variable in your hosting platform

### Option 3: Manual Trigger (for testing)

You can manually trigger the cron job by making a POST request:

```bash
curl -X POST https://your-domain.com/api/cron/daily-results \
  -H "Authorization: Bearer YOUR_CRON_SECRET"
```

Or use the browser/Postman to test the endpoint.

## Environment Variables

Add to your `.env.local` or hosting platform:

```env
CRON_SECRET=your-secret-key-here-change-this
```

## Schedule Times

- **2:00 AM UTC** = **7:30 AM IST** (recommended)
- Adjust based on your needs

## Testing

1. Set up game times in the admin panel
2. Manually trigger the cron endpoint
3. Check the database to verify results were created
4. Set up automatic cron job once testing is successful

## Troubleshooting

- **401 Unauthorized**: Check that `CRON_SECRET` matches in both environment and request header
- **No results created**: Ensure games exist in the database and game times are configured
- **Wrong timezone**: The cron uses IST (Asia/Kolkata) timezone for date calculations

