import { NextRequest, NextResponse } from 'next/server'
import { getDatabase, COLLECTIONS } from '@/lib/mongodb'

const INDIA_TIMEZONE = 'Asia/Kolkata'

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: INDIA_TIMEZONE,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

function formatDate(date = new Date()) {
  return dateFormatter.format(date)
}

// This endpoint should be called by a cron job service (like Vercel Cron, cron-job.org, etc.)
// It runs nightly to create empty result entries for all games for the next day
export async function GET(request: NextRequest) {
  try {
    // Verify cron secret (optional but recommended)
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET || 'your-secret-key'
    
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const db = await getDatabase()
    const today = formatDate()
    const tomorrow = formatDate(new Date(Date.now() + 24 * 60 * 60 * 1000))

    // Get all games
    const games = await db.collection(COLLECTIONS.GAMES)
      .find({})
      .toArray()

    if (games.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No games found',
        created: 0
      })
    }

    // Get game times
    const gameTimes = await db.collection(COLLECTIONS.GAME_TIMES)
      .find({})
      .toArray()

    const gameTimeMap = new Map<string, string>()
    gameTimes.forEach(gt => {
      gameTimeMap.set(gt.game, gt.time)
    })

    // Check if tomorrow's results already exist
    const existingResults = await db.collection(COLLECTIONS.RESULTS)
      .find({ date: tomorrow })
      .toArray()

    const existingGames = new Set(existingResults.map(r => r.game))

    // Create results for games that don't have tomorrow's entry
    const resultsToCreate = games
      .filter(game => !existingGames.has(game.name))
      .map(game => {
        const time = gameTimeMap.get(game.name) || 'N/A'
        
        // Get yesterday's result for this game (from today's results)
        return {
          game: game.name,
          yesterdayResult: null, // Will be filled from today's results
          todayResult: null, // Empty for now
          time,
          date: tomorrow,
          status: 'Published',
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      })

    if (resultsToCreate.length > 0) {
      // Get today's results to fill yesterdayResult
      const todaysResults = await db.collection(COLLECTIONS.RESULTS)
        .find({ date: today })
        .toArray()

      const todayResultMap = new Map<string, string>()
      todaysResults.forEach(r => {
        todayResultMap.set(r.game, r.todayResult)
      })

      // Fill yesterdayResult from today's results
      resultsToCreate.forEach(result => {
        result.yesterdayResult = todayResultMap.get(result.game) || 'N/A'
      })

      // Insert all results
      await db.collection(COLLECTIONS.RESULTS).insertMany(resultsToCreate)
    }

    return NextResponse.json({
      success: true,
      message: `Daily results created for ${tomorrow}`,
      created: resultsToCreate.length,
      date: tomorrow
    })
  } catch (error) {
    console.error('Error in daily results cron:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create daily results' },
      { status: 500 }
    )
  }
}

// POST endpoint for manual trigger (for testing)
export async function POST(request: NextRequest) {
  return GET(request)
}

