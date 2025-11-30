import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, COLLECTIONS } from '@/lib/mongodb';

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

export async function GET() {
  try {
    const db = await getDatabase();
    const today = formatDate();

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
      
      const yesterdayDate = formatDate(new Date(Date.now() - 24 * 60 * 60 * 1000));
      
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
        
        // Use today's result if available, otherwise create empty entry
        if (todayResult) {
          return {
            ...todayResult,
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
          time: null,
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
