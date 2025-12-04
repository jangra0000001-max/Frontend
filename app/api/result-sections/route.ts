import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, COLLECTIONS } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';

const INDIA_TIMEZONE = 'Asia/Kolkata';
const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: INDIA_TIMEZONE,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

function formatDate(date = new Date()) {
  return dateFormatter.format(date);
}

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

export async function GET(request: NextRequest) {
  try {
    const db = await getDatabase();
    const today = formatDateToDDMMYYYY(new Date());
    
    // Check if user is admin
    const user = verifyToken(request);
    const isAdmin = user?.role === 'admin';
    const nowIST = getIndiaTime();

    const sections = await db.collection(COLLECTIONS.RESULT_SECTIONS)
      .findOne({ type: 'main_sections' });

    if (!sections) {
      return NextResponse.json({
        success: true,
        data: {
          part1Results: [],
          part2Results: [],
        },
      });
    }

    const gameTimes = await db.collection(COLLECTIONS.GAME_TIMES)
      .find({})
      .toArray();
    const gameTimeMap = new Map<string, string>();
    gameTimes.forEach((gt: any) => {
      gameTimeMap.set(gt.game.toUpperCase().trim(), gt.time);
    });

    async function getResults(part: string) {
      const ids = sections[part] || [];
      if (ids.length === 0) return [];
      const { ObjectId } = await import('mongodb');
      const objectIds = ids.map((id: string) => new ObjectId(id));
      const storedResults = await db.collection(COLLECTIONS.RESULTS)
        .find({ _id: { $in: objectIds } })
        .toArray();
      const gameOrderMap = new Map<string, number>();
      storedResults.forEach(res => {
        const originalIndex = ids.findIndex((id: string) => id === res._id.toString());
        if (res.game) gameOrderMap.set(res.game, originalIndex);
      });
      const gameNames = Array.from(gameOrderMap.keys());
      if (gameNames.length === 0) return [];
      
      const yesterdayDate = formatDateToDDMMYYYY(new Date(Date.now() - 24 * 60 * 60 * 1000));
      
      // Fetch today's results
      const todaysResults = await db.collection(COLLECTIONS.RESULTS)
        .find({ game: { $in: gameNames }, date: today, status: 'Published' })
        .toArray();
      const todaysMap = new Map<string, any>();
      todaysResults.forEach(res => todaysMap.set(res.game, res));
      
      // Fetch yesterday's results
      const yesterdaysResults = await db.collection(COLLECTIONS.RESULTS)
        .find({ game: { $in: gameNames }, date: yesterdayDate, status: 'Published' })
        .toArray();
      const yesterdaysMap = new Map<string, any>();
      yesterdaysResults.forEach(res => yesterdaysMap.set(res.game, res));
      
      const finalResults = gameNames.map(game => {
        const todayResult = todaysMap.get(game);
        const yesterdayResult = yesterdaysMap.get(game);
        const scheduledTime = gameTimeMap.get(game.toUpperCase().trim()) || null;
        
        // Use today's result if available
        if (todayResult) {
          let todayResultValue = todayResult.todayResult;
          const resultTime = todayResult.time || scheduledTime || null;
          
          // If not admin, check if scheduled time has passed
          if (!isAdmin && todayResultValue !== null && todayResultValue !== undefined) {
            const timeToCheck = resultTime || '';
            const scheduledDateTime = buildDate(todayResult.date, timeToCheck);
            const hasTimePassed = scheduledDateTime <= nowIST;
            
            // Only show result if scheduled time has passed and result is valid
            if (!hasTimePassed) {
              // Time hasn't passed, don't show the result value
              todayResultValue = null;
            } else {
              // Time has passed, validate the result value
              const resultValue = String(todayResultValue).trim();
              if (resultValue === 'WAITING...' || resultValue === '--' || resultValue === 'N/A' || !resultValue) {
                todayResultValue = null;
              }
            }
          }
          // If admin, show all results regardless of time
          
          return {
            ...todayResult,
            todayResult: todayResultValue,
            time: resultTime,
            // Override yesterdayResult with actual yesterday's result
            yesterdayResult: yesterdayResult?.todayResult || todayResult.yesterdayResult || null
          };
        }
        
        // If no today's result, create empty entry but still try to get yesterday's result
        return {
          _id: null,
          game,
          yesterdayResult: yesterdayResult?.todayResult || null,
          todayResult: null,
          time: scheduledTime || null,
          date: today,
          status: null,
          isEmpty: true,
        };
      });
      finalResults.sort((a, b) => (gameOrderMap.get(a.game) ?? Infinity) - (gameOrderMap.get(b.game) ?? Infinity));
      return finalResults;
    }

    const part1Results = await getResults('part1');
    const part2Results = await getResults('part2');

    return NextResponse.json({
      success: true,
      data: {
        part1Results,
        part2Results,
      },
    });
  } catch (error) {
    console.error('Error fetching result sections:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch result sections' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { part, resultIds } = await request.json();
    if (!part || !['part1', 'part2'].includes(part)) return NextResponse.json({ success: false, error: 'Invalid part. Must be "part1" or "part2"' }, { status: 400 });
    if (!Array.isArray(resultIds)) return NextResponse.json({ success: false, error: 'resultIds must be an array' }, { status: 400 });
    const db = await getDatabase();
    const existing = await db.collection(COLLECTIONS.RESULT_SECTIONS).findOne({ type: 'main_sections' });
    const updateData: any = { updatedAt: new Date() };
    if (existing) {
      updateData[part] = resultIds;
      updateData.part1 = part === 'part1' ? resultIds : existing.part1 || [];
      updateData.part2 = part === 'part2' ? resultIds : existing.part2 || [];
    } else {
      updateData.type = 'main_sections';
      updateData.part1 = part === 'part1' ? resultIds : [];
      updateData.part2 = part === 'part2' ? resultIds : [];
      updateData.createdAt = new Date();
    }
    await db.collection(COLLECTIONS.RESULT_SECTIONS).updateOne(
      { type: 'main_sections' },
      { $set: updateData, $setOnInsert: { createdAt: new Date() } },
      { upsert: true }
    );
    return NextResponse.json({ success: true, message: `Result section ${part} updated successfully` });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to update result sections' }, { status: 500 });
  }
}
