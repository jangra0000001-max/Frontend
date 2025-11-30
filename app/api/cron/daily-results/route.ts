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

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET || 'your-secret-key'
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const db = await getDatabase()
    const today = formatDate()
    const yesterday = formatDate(new Date(Date.now() - 24 * 60 * 60 * 1000))

    const games = await db.collection(COLLECTIONS.GAMES).find({}).toArray()
    if (games.length === 0) {
      return NextResponse.json({ success: true, message: 'No games found', created: 0 })
    }

    const gameTimes = await db.collection(COLLECTIONS.GAME_TIMES).find({}).toArray()
    const gameTimeMap = new Map<string, string>()
    gameTimes.forEach(gt => gameTimeMap.set(gt.game, gt.time))

    const existingResults = await db.collection(COLLECTIONS.RESULTS)
      .find({ date: today })
      .toArray()
    const existingGames = new Set(existingResults.map(r => r.game))

    const resultsToCreate = games
      .filter(game => !existingGames.has(game.name))
      .map(game => ({
        game: game.name,
        yesterdayResult: 'N/A',
        todayResult: null,
        time: gameTimeMap.get(game.name) || 'N/A',
        date: today,
        status: 'Published',
        createdAt: new Date(),
        updatedAt: new Date(),
      }))

    if (resultsToCreate.length > 0) {
      const yestResults = await db.collection(COLLECTIONS.RESULTS)
        .find({ date: yesterday })
        .toArray()
      const yestMap = new Map<string, string>()
      yestResults.forEach(r => yestMap.set(r.game, r.todayResult))

      resultsToCreate.forEach(r => {
        if (yestMap.has(r.game)) r.yesterdayResult = yestMap.get(r.game)
      })

      await db.collection(COLLECTIONS.RESULTS).insertMany(resultsToCreate)
    }

    return NextResponse.json({
      success: true,
      message: `Empty results created for ${today}`,
      created: resultsToCreate.length,
      date: today
    })
  } catch (error) {
    console.error('Error creating daily results:', error)
    return NextResponse.json({ success: false, error: 'Failed to create daily results' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  return GET(request)
}
