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
    // If no valid time, return a date far in the future so it's considered "not yet scheduled"
    return new Date(Date.now() + 365 * 24 * 60 * 60 * 1000); // 1 year in future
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
          resultIds: [], 
          topnotchId: null,
          results: [],
          topnotch: null
        } 
      })
    }

    const today = formatDateToDDMMYYYY(new Date())
    const yesterdayDate = formatDateToDDMMYYYY(new Date(Date.now() - 24 * 60 * 60 * 1000))

    let results: any[] = []
    let topnotch: any = null

    // Process highlighted results (first 2)
    if (Array.isArray(highlights.resultIds) && highlights.resultIds.length > 0) {
      const ids = highlights.resultIds.filter(Boolean).map((id: string) => new ObjectId(id))
      const rawResults = await db.collection(COLLECTIONS.RESULTS)
        .find({ _id: { $in: ids } })
        .toArray()

      results = highlights.resultIds.map(id => {
        const result = rawResults.find(r => r._id.toString() === id)
        const todayResult = result && result.date === today ? result.todayResult || 'WAITING...' : 'WAITING...'
        const yesterdayResult = result && result.date === yesterdayDate ? result.todayResult || null : null
        return {
          _id: id,
          game: result ? result.game : 'UNKNOWN',
          todayResult,
          yesterdayResult,
          time: result?.time || null,
          date: result?.date || null
        }
      })
    }

    // Process topnotch result (3rd position)
    if (highlights.topnotchId) {
      try {
        const topnotchObjectId = new ObjectId(highlights.topnotchId)
        const topnotchResult = await db.collection(COLLECTIONS.RESULTS)
          .findOne({ _id: topnotchObjectId })

        if (topnotchResult) {
          const gameName = topnotchResult.game
          const nowIST = getIndiaTime()
          
          // Fetch today's result for this game
          const todayResultRecord = await db.collection(COLLECTIONS.RESULTS)
            .findOne({ 
              game: gameName,
              date: today,
              status: 'Published'
            })
          
          // Fetch yesterday's result for this game
          const yesterdayResultRecord = await db.collection(COLLECTIONS.RESULTS)
            .findOne({ 
              game: gameName,
              date: yesterdayDate,
              status: 'Published'
            })

          // Determine today's result - only show if scheduled time has passed and result is valid
          let todayResultValue = null
          if (todayResultRecord) {
            const scheduledTime = buildDate(todayResultRecord.date, todayResultRecord.time || '')
            const hasTimePassed = scheduledTime <= nowIST
            
            // Only show result if:
            // 1. Scheduled time has passed
            // 2. Result exists and is not "WAITING..." or empty
            // 3. Result is a valid value
            if (hasTimePassed && todayResultRecord.todayResult) {
              const resultValue = todayResultRecord.todayResult.trim()
              if (resultValue && resultValue !== 'WAITING...' && resultValue !== '--' && resultValue !== 'N/A') {
                todayResultValue = resultValue
              }
            }
          }

          // Determine yesterday's result - only show if it exists and is valid
          let yesterdayResultValue = null
          if (yesterdayResultRecord && yesterdayResultRecord.todayResult) {
            const resultValue = yesterdayResultRecord.todayResult.trim()
            if (resultValue && resultValue !== 'WAITING...' && resultValue !== '--' && resultValue !== 'N/A') {
              yesterdayResultValue = resultValue
            }
          }

          // Always create topnotch object with game name
          // Show results if available, otherwise null (will display as '-' on frontend)
          topnotch = {
            _id: highlights.topnotchId,
            game: gameName,
            todayResult: todayResultValue,
            yesterdayResult: yesterdayResultValue,
            time: todayResultRecord?.time || topnotchResult.time || null,
            date: today
          }
        }
      } catch (error) {
        console.error('Error fetching topnotch result:', error)
        // Continue without topnotch if there's an error
      }
    }

    return NextResponse.json({
      success: true,
      data: { 
        _id: highlights._id, 
        type: highlights.type, 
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
    const { resultIds, topnotchId } = await request.json()

    if (!Array.isArray(resultIds) || resultIds.length !== 2) {
      return NextResponse.json({ success: false, error: 'Must provide exactly 2 result IDs' }, { status: 400 })
    }

    if (resultIds.some((id: string) => !id || typeof id !== 'string')) {
      return NextResponse.json({ success: false, error: 'Invalid result IDs' }, { status: 400 })
    }

    // topnotchId is optional - can be null or a valid string
    if (topnotchId !== null && topnotchId !== undefined && (typeof topnotchId !== 'string' || topnotchId.trim() === '')) {
      return NextResponse.json({ success: false, error: 'Invalid topnotch ID' }, { status: 400 })
    }

    const db = await getDatabase()

    const updateData: any = { resultIds }
    if (topnotchId !== undefined) {
      updateData.topnotchId = topnotchId || null
    }

    await db.collection(COLLECTIONS.HIGHLIGHTS).updateOne(
      { type: 'main_highlights' },
      { $set: updateData },
      { upsert: true }
    )

    return NextResponse.json({ success: true, message: 'Highlights updated successfully' })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to update highlights' }, { status: 500 })
  }
}
