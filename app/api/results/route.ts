import { NextRequest, NextResponse } from 'next/server'
import { getDatabase, COLLECTIONS } from '@/lib/mongodb'

const INDIA_TIMEZONE = 'Asia/Kolkata'

function formatDateToDDMMYYYY(date: Date) {
  const d = new Date(date.toLocaleString("en-US", { timeZone: INDIA_TIMEZONE }));
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export async function GET(request: NextRequest) {
  try {
    const db = await getDatabase()
    
    const today = formatDateToDDMMYYYY(new Date())
    const yesterday = formatDateToDDMMYYYY(new Date(Date.now() - 24 * 60 * 60 * 1000))
    
    const validGames = await db.collection(COLLECTIONS.GAMES)
      .find({ isActive: true })
      .toArray()
    
    const validGameNames = new Set(
      validGames.map(game => game.name.toLowerCase())
    )
    
    const gameTimes = await db.collection(COLLECTIONS.GAME_TIMES)
      .find({})
      .toArray()
    const gameTimeMap = new Map<string, string>()
    gameTimes.forEach((gt: any) => {
      gameTimeMap.set(gt.game.toUpperCase().trim(), gt.time)
    })
    
    const allResults = await db.collection(COLLECTIONS.RESULTS)
      .find({ 
        date: { $in: [today, yesterday] },
        status: 'Published'
      })
      .sort({ createdAt: -1 })
      .toArray()
    
    const gameMap = new Map<string, any>()
    
    allResults.forEach((result) => {
      if (!result.game) return
      
      const gameNameLower = result.game.toLowerCase()
      
      if (!validGameNames.has(gameNameLower)) {
        return
      }
      
      const gameName = result.game
      const scheduledTime = gameTimeMap.get(gameName.toUpperCase().trim()) || null
      
      if (!gameMap.has(gameNameLower)) {
        gameMap.set(gameNameLower, {
          ...result,
          time: result.time || scheduledTime || null
        })
      } else {
        const existing = gameMap.get(gameNameLower)
        const isMoreRecent = result.createdAt && existing.createdAt && 
          new Date(result.createdAt) > new Date(existing.createdAt)
        
        if (result.date === today || isMoreRecent) {
          gameMap.set(gameNameLower, {
            ...result,
            time: result.time || scheduledTime || existing.time || null
          })
        }
      }
    })
    
    const filteredResults = Array.from(gameMap.values())
    
    filteredResults.forEach((result) => {
      if (!result.time) {
        const scheduledTime = gameTimeMap.get(result.game.toUpperCase().trim())
        if (scheduledTime) {
          result.time = scheduledTime
        }
      }
    })
    
    filteredResults.sort((a, b) => {
      return (a.game || '').localeCompare(b.game || '')
    })
    
    return NextResponse.json({ 
      success: true, 
      data: filteredResults
    })
  } catch (error) {
    console.error('Error fetching results:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch results' },
      { status: 500 }
    )
  }
}

// POST /api/results - Create new result
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { game, yesterdayResult, todayResult, time, date } = body

    // Validation
    if (!game || !todayResult || !time || !date) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const db = await getDatabase()
    
    // Auto-fill yesterday's result from previous entry of the same game
    const previousResult = await db.collection(COLLECTIONS.RESULTS)
      .findOne({ game }, { sort: { createdAt: -1 } })
    
    const finalYesterdayResult = previousResult ? previousResult.todayResult : "N/A"

    const newResult = {
      game,
      yesterdayResult: finalYesterdayResult,
      todayResult,
      time,
      date,
      status: "Published",
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection(COLLECTIONS.RESULTS).insertOne(newResult)

    return NextResponse.json({
      success: true,
      data: { ...newResult, _id: result.insertedId },
      message: 'Result created successfully'
    })
  } catch (error) {
    console.error('Error creating result:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create result' },
      { status: 500 }
    )
  }
}
