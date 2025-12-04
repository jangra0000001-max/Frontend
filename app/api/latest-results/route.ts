import { NextResponse } from "next/server";
import { getDatabase, COLLECTIONS } from "@/lib/mongodb";

const INDIA_TIMEZONE = "Asia/Kolkata";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: INDIA_TIMEZONE,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

function formatDate(date = new Date()) {
  return dateFormatter.format(
    new Date(date.toLocaleString("en-US", { timeZone: INDIA_TIMEZONE }))
  );
}

function getIndiaTime() {
  return new Date(new Date().toLocaleString("en-US", { timeZone: INDIA_TIMEZONE }));
}

function buildDate(dateStr: string, timeStr: string) {
  const [day, month, year] = dateStr.split("/");
  let hours = 0, minutes = 0;
  if (timeStr && timeStr !== "N/A") {
    const [time, modifier] = timeStr.split(" ");
    const [h, m] = time.split(":").map(Number);
    hours = modifier === "PM" && h !== 12 ? h + 12 : modifier === "AM" && h === 12 ? 0 : h;
    minutes = m;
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
    const db = await getDatabase();
    const nowIST = getIndiaTime();
    const today = formatDate();

    // Fetch all active games (master list)
    const games = await db.collection(COLLECTIONS.GAMES)
      .find({ isActive: true })
      .toArray();

    // Fetch game times
    const gameTimes = await db.collection(COLLECTIONS.GAME_TIMES)
      .find({})
      .toArray();
    const gameTimeMap = new Map<string, string>();
    gameTimes.forEach((gt: any) => {
      gameTimeMap.set(gt.game.toUpperCase().trim(), gt.time);
    });

    // Fetch published results for today only
    const resultsToday = await db
      .collection(COLLECTIONS.RESULTS)
      .find({ date: today, status: "Published" })
      .toArray();

    // Map results by game for fast lookup
    const resultsMap: Record<string, any> = {};
    resultsToday.forEach(r => resultsMap[r.game] = r);

    // Build today's results array
    const todaysResults = games.map(game => {
      const result = resultsMap[game.name];
      const scheduledTime = gameTimeMap.get(game.name.toUpperCase().trim()) || null;
      
      if (result) {
        const resultTime = result.time || scheduledTime || null;
        const scheduledDateTime = resultTime ? buildDate(result.date, resultTime) : null;
        return {
          _id: result._id,
          game: result.game,
          todayResult: scheduledDateTime && scheduledDateTime <= nowIST ? result.todayResult || "WAITING..." : "WAITING...",
          yesterdayResult: result.yesterdayResult || null,
          date: result.date,
          time: resultTime,
          status: result.status || null,
          isEmpty: false,
        };
      } else {
        return {
          _id: game._id,
          game: game.name,
          todayResult: null,
          yesterdayResult: null,
          date: today,
          time: scheduledTime || null,
          status: null,
          isEmpty: true,
        };
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        todaysResults
      }
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, error: "Failed to fetch today's results" }, { status: 500 });
  }
}
