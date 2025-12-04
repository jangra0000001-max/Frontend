import { NextRequest, NextResponse } from 'next/server'
import { getDatabase, COLLECTIONS } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

const INDIA_TIMEZONE = 'Asia/Kolkata'

function formatDateToDDMMYYYY(date: Date) {
  const d = new Date(date.toLocaleString("en-US", { timeZone: INDIA_TIMEZONE }));
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

function getIndiaTime() {
  return new Date(new Date().toLocaleString("en-US", { timeZone: INDIA_TIMEZONE }));
}

function buildDate(dateStr: string, timeStr: string) {
  if (!timeStr || timeStr === "N/A" || !timeStr.trim()) {
    return new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
  }
  
  const dateParts = dateStr.includes('/') ? dateStr.split("/") : dateStr.split("-").reverse();
  const [day, month, year] = dateParts;
  
  let hours = 0, minutes = 0;
  const [time, modifier] = timeStr.trim().split(" ");
  if (time) {
    const [h, m] = time.split(":").map(Number);
    hours = modifier === "PM" && h !== 12 ? h + 12 : modifier === "AM" && h === 12 ? 0 : h;
    minutes = m || 0;
  }
  
  return new Date(
    new Date(Date.UTC(Number(year), Number(month) - 1, Number(day), hours, minutes)).toLocaleString(
      "en-US",
      { timeZone: INDIA_TIMEZONE }
    )
  );
}

export async function GET() {
  try {
    const db = await getDatabase()
    const highlights = await db.collection(COLLECTIONS.HIGHLIGHTS)
      .findOne({ type: 'main_highlights' })

    if (!highlights) {
      return NextResponse.json({ 
        success: true, 
        data: { 
          _id: null, 
          type: 'main_highlights', 
          gameIds: [], 
          topnotchGameId: null,
          resultIds: [],
          topnotchId: null,
          results: [],
          topnotch: null
        } 
      })
    }

    const today = formatDateToDDMMYYYY(new Date())
    const yesterdayDate = formatDateToDDMMYYYY(new Date(Date.now() - 24 * 60 * 60 * 1000))
    const nowIST = getIndiaTime()

    let results: any[] = []
    let topnotch: any = null

    const gameIds = highlights.gameIds || []
    const legacyResultIds = highlights.resultIds || []

    const gameTimes = await db.collection(COLLECTIONS.GAME_TIMES)
      .find({})
      .toArray()
    const gameTimeMap = new Map<string, string>()
    gameTimes.forEach((gt: any) => {
      gameTimeMap.set(gt.game.toUpperCase().trim(), gt.time)
    })

    if (gameIds.length > 0) {
      const validGameObjectIds = gameIds
        .filter(Boolean)
        .filter((id: string) => {
          try {
            new ObjectId(id)
            return true
          } catch {
            return false
          }
        })
        .map((id: string) => new ObjectId(id))

      const games = validGameObjectIds.length > 0
        ? await db.collection(COLLECTIONS.GAMES)
            .find({ _id: { $in: validGameObjectIds } })
            .toArray()
        : []

      const gameIdToNameMap = new Map<string, string>()
      games.forEach(game => {
        gameIdToNameMap.set(game._id.toString(), game.name)
      })

      const allTodayResults = await db.collection(COLLECTIONS.RESULTS)
        .find({ 
          date: today,
          status: 'Published'
        })
        .toArray()

      const allYesterdayResults = await db.collection(COLLECTIONS.RESULTS)
        .find({ 
          date: yesterdayDate,
          status: 'Published'
        })
        .toArray()

      const todayResultsMap = new Map<string, any>()
      allTodayResults.forEach(r => {
        if (r.game) {
          const key = r.game.toLowerCase().trim()
          const existing = todayResultsMap.get(key)
          if (!existing || (r.createdAt && existing.createdAt && new Date(r.createdAt) > new Date(existing.createdAt))) {
            todayResultsMap.set(key, r)
          }
        }
      })

      const yesterdayResultsMap = new Map<string, any>()
      allYesterdayResults.forEach(r => {
        if (r.game) {
          const key = r.game.toLowerCase().trim()
          const existing = yesterdayResultsMap.get(key)
          if (!existing || (r.createdAt && existing.createdAt && new Date(r.createdAt) > new Date(existing.createdAt))) {
            yesterdayResultsMap.set(key, r)
          }
        }
      })

      const allGameNamesInResults = new Set(allTodayResults.map(r => r.game?.toLowerCase().trim()).filter(Boolean))
      const allGameNamesInYesterdayResults = new Set(allYesterdayResults.map(r => r.game?.toLowerCase().trim()).filter(Boolean))

      results = gameIds.map((gameId: string) => {
        let gameName = gameIdToNameMap.get(gameId) || 'UNKNOWN'
        
        if (gameName === 'UNKNOWN') {
          console.warn(`Game not found for gameId: ${gameId} in highlights. Available games:`, Array.from(gameIdToNameMap.entries()))
        }
        
        const gameNameLower = gameName.toLowerCase().trim()
        
        let todayResult = todayResultsMap.get(gameNameLower)
        let yesterdayResult = yesterdayResultsMap.get(gameNameLower)
        
        if (!todayResult && gameName !== 'UNKNOWN') {
          const matchedGameName = Array.from(allGameNamesInResults).find(name => 
            name === gameNameLower || name.includes(gameNameLower) || gameNameLower.includes(name)
          )
          if (matchedGameName) {
            todayResult = todayResultsMap.get(matchedGameName)
            const actualGameName = allTodayResults.find(r => r.game?.toLowerCase().trim() === matchedGameName)?.game
            if (actualGameName) {
              gameName = actualGameName
            }
          }
        }
        
        if (!yesterdayResult && gameName !== 'UNKNOWN') {
          const matchedGameName = Array.from(allGameNamesInYesterdayResults).find(name => 
            name === gameNameLower || name.includes(gameNameLower) || gameNameLower.includes(name)
          )
          if (matchedGameName) {
            yesterdayResult = yesterdayResultsMap.get(matchedGameName)
          }
        }

        let todayResultValue = 'WAITING...'
        if (todayResult && todayResult.todayResult) {
          const resultValue = String(todayResult.todayResult).trim()
          if (resultValue && resultValue !== 'WAITING...' && resultValue !== '--' && resultValue !== 'N/A') {
            todayResultValue = resultValue
          }
        }

        let yesterdayResultValue = null
        if (yesterdayResult && yesterdayResult.todayResult) {
          const resultValue = String(yesterdayResult.todayResult).trim()
          if (resultValue && resultValue !== 'WAITING...' && resultValue !== '--' && resultValue !== 'N/A') {
            yesterdayResultValue = resultValue
          }
        } else if (todayResult && todayResult.yesterdayResult) {
          const resultValue = String(todayResult.yesterdayResult).trim()
          if (resultValue && resultValue !== 'WAITING...' && resultValue !== '--' && resultValue !== 'N/A') {
            yesterdayResultValue = resultValue
          }
        }

        const scheduledTime = gameTimeMap.get(gameName.toUpperCase().trim()) || null

        return {
          _id: gameId,
          game: gameName,
          todayResult: todayResultValue,
          yesterdayResult: yesterdayResultValue,
          time: todayResult?.time || scheduledTime || null,
          date: todayResult?.date || today
        }
      })
    } else if (legacyResultIds.length > 0) {
      const ids = legacyResultIds.filter(Boolean).map((id: string) => new ObjectId(id))
      const rawResults = await db.collection(COLLECTIONS.RESULTS)
        .find({ _id: { $in: ids } })
        .toArray()

      results = legacyResultIds.map((id: string) => {
        const result = rawResults.find(r => r._id.toString() === id)
        const gameName = result ? result.game : 'UNKNOWN'
        const scheduledTime = gameName !== 'UNKNOWN' ? (gameTimeMap.get(gameName.toUpperCase().trim()) || null) : null
        const todayResult = result && result.date === today ? result.todayResult || 'WAITING...' : 'WAITING...'
        const yesterdayResult = result && result.date === yesterdayDate ? result.todayResult || null : null
        return {
          _id: id,
          game: gameName,
          todayResult,
          yesterdayResult,
          time: result?.time || scheduledTime || null,
          date: result?.date || null
        }
      })
    }

    const topnotchGameId = highlights.topnotchGameId || highlights.topnotchId
    if (topnotchGameId) {
      try {
        let gameName: string | null = null
        
        try {
          const gameObjectId = new ObjectId(topnotchGameId)
          const game = await db.collection(COLLECTIONS.GAMES)
            .findOne({ _id: gameObjectId })
          if (game) {
            gameName = game.name
          }
        } catch {
        }

        if (!gameName) {
          try {
            const topnotchObjectId = new ObjectId(topnotchGameId)
            const topnotchResult = await db.collection(COLLECTIONS.RESULTS)
              .findOne({ _id: topnotchObjectId })
            if (topnotchResult) {
              gameName = topnotchResult.game
            }
          } catch {
          }
        }

        if (gameName) {
          const allTodayResults = await db.collection(COLLECTIONS.RESULTS)
            .find({ 
              date: today,
              status: 'Published'
            })
            .toArray()
          
          const allYesterdayResults = await db.collection(COLLECTIONS.RESULTS)
            .find({ 
              date: yesterdayDate,
              status: 'Published'
            })
            .toArray()

          const todayResultRecord = allTodayResults
            .filter(r => r.game && r.game.toLowerCase() === gameName.toLowerCase())
            .sort((a, b) => {
              if (a.createdAt && b.createdAt) {
                return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
              }
              return 0
            })[0]
          
          const yesterdayResultRecord = allYesterdayResults
            .filter(r => r.game && r.game.toLowerCase() === gameName.toLowerCase())
            .sort((a, b) => {
              if (a.createdAt && b.createdAt) {
                return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
              }
              return 0
            })[0]

          let todayResultValue = null
          if (todayResultRecord && todayResultRecord.todayResult) {
            const resultValue = todayResultRecord.todayResult.trim()
            if (resultValue && resultValue !== 'WAITING...' && resultValue !== '--' && resultValue !== 'N/A') {
              todayResultValue = resultValue
            }
          }

          let yesterdayResultValue = null
          if (yesterdayResultRecord && yesterdayResultRecord.todayResult) {
            const resultValue = yesterdayResultRecord.todayResult.trim()
            if (resultValue && resultValue !== 'WAITING...' && resultValue !== '--' && resultValue !== 'N/A') {
              yesterdayResultValue = resultValue
            }
          } else if (todayResultRecord && todayResultRecord.yesterdayResult) {
            const resultValue = String(todayResultRecord.yesterdayResult).trim()
            if (resultValue && resultValue !== 'WAITING...' && resultValue !== '--' && resultValue !== 'N/A') {
              yesterdayResultValue = resultValue
            }
          }

          const scheduledTime = gameTimeMap.get(gameName.toUpperCase().trim()) || null

          topnotch = {
            _id: topnotchGameId,
            game: gameName,
            todayResult: todayResultValue,
            yesterdayResult: yesterdayResultValue,
            time: todayResultRecord?.time || scheduledTime || null,
            date: today
          }
        }
      } catch (error) {
        console.error('Error fetching topnotch result:', error)
      }
    }

    return NextResponse.json({
      success: true,
      data: { 
        _id: highlights._id, 
        type: highlights.type, 
        gameIds: highlights.gameIds || [],
        topnotchGameId: highlights.topnotchGameId || null,
        resultIds: highlights.resultIds || [],
        topnotchId: highlights.topnotchId || null,
        results,
        topnotch
      }
    })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch highlights' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { gameIds, topnotchGameId, resultIds, topnotchId } = await request.json()

    let finalGameIds: string[] | null = null
    let finalTopnotchGameId: string | null = null

    if (gameIds) {
      if (!Array.isArray(gameIds) || gameIds.length !== 2) {
        return NextResponse.json({ success: false, error: 'Must provide exactly 2 game IDs' }, { status: 400 })
      }

      if (gameIds.some((id: string) => !id || typeof id !== 'string')) {
        return NextResponse.json({ success: false, error: 'Invalid game IDs' }, { status: 400 })
      }

      finalGameIds = gameIds
      finalTopnotchGameId = (topnotchGameId !== null && topnotchGameId !== undefined && typeof topnotchGameId === 'string' && topnotchGameId.trim() !== '') 
        ? topnotchGameId 
        : null
    } else if (resultIds) {
      if (!Array.isArray(resultIds) || resultIds.length !== 2) {
        return NextResponse.json({ success: false, error: 'Must provide exactly 2 result IDs' }, { status: 400 })
      }

      const db = await getDatabase()
      const resultObjectIds = resultIds.filter(Boolean).map((id: string) => new ObjectId(id))
      const results = await db.collection(COLLECTIONS.RESULTS)
        .find({ _id: { $in: resultObjectIds } })
        .toArray()

      const gameNames = results.map(r => r.game).filter(Boolean)
      const games = await db.collection(COLLECTIONS.GAMES)
        .find({ name: { $in: gameNames } })
        .toArray()

      const gameNameToId = new Map<string, string>()
      games.forEach(g => gameNameToId.set(g.name, g._id.toString()))

      finalGameIds = resultIds.map((resultId: string) => {
        const result = results.find(r => r._id.toString() === resultId)
        if (result && result.game) {
          return gameNameToId.get(result.game) || ''
        }
        return ''
      }).filter(Boolean)

      if (topnotchId) {
        const topnotchObjectId = new ObjectId(topnotchId)
        const topnotchResult = await db.collection(COLLECTIONS.RESULTS)
          .findOne({ _id: topnotchObjectId })
        if (topnotchResult && topnotchResult.game) {
          finalTopnotchGameId = gameNameToId.get(topnotchResult.game) || null
        }
      }
    } else {
      return NextResponse.json({ success: false, error: 'Must provide either gameIds or resultIds' }, { status: 400 })
    }

    const db = await getDatabase()

    const updateData: any = { 
      gameIds: finalGameIds,
      topnotchGameId: finalTopnotchGameId
    }

    await db.collection(COLLECTIONS.HIGHLIGHTS).updateOne(
      { type: 'main_highlights' },
      { $set: updateData },
      { upsert: true }
    )

    return NextResponse.json({ success: true, message: 'Highlights updated successfully' })
  } catch (error) {
    console.error('Error updating highlights:', error)
    return NextResponse.json({ success: false, error: 'Failed to update highlights' }, { status: 500 })
  }
}
