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
  return dateFormatter.format(date); // returns "09/11/2025"
}

export async function GET() {
  try {
    const db = await getDatabase();

    // Format today's and yesterday's date in YYYY-MM-DD
    const today = formatDate();
    const yesterday = formatDate(new Date(Date.now() - 24 * 60 * 60 * 1000));
    console.log("Today's Date:", { today });
    // Fetch today's results
    const results = await db
      .collection(COLLECTIONS.RESULTS)
      .find({ date: today, status: "Published" })
      .sort({ time: 1 })
      .toArray();
    const now = new Date(); // server time

    function buildDate(dateStr: any, timeStr: any) {
      // dateStr = "18/11/2025"
      // timeStr = "7:30 PM"

      const [day, month, year] = dateStr.split("/");

      // Convert time "7:30 PM" → "19:30"
      const parsedTime = new Date(`1970-01-01 ${timeStr}`);
      const hours = parsedTime.getHours();
      const minutes = parsedTime.getMinutes();

      return new Date(year, month - 1, day, hours, minutes);
    }

    const todaysResults = results.map((item) => {
      const recordDate = buildDate(item.date, item.time);

      if (recordDate > now) {
        return { ...item, todayResult: null };
      }

      return item;
    });

    // Fetch yesterday's results
    const yesterdaysResults = await db
      .collection(COLLECTIONS.RESULTS)
      .find({ date: yesterday, status: "Published" })
      .sort({ time: 1 })
      .toArray();

    // Fetch latest 10 results (regardless of date)
    const latestResults = await db
      .collection(COLLECTIONS.RESULTS)
      .find({ status: "Published" })
      .sort({ date: -1, time: 1 })
      .limit(10)
      .toArray();

    return NextResponse.json({
      success: true,
      data: {
        todaysResults,
        yesterdaysResults,
        latestResults,
      },
    });
  } catch (error) {
    console.error("Error fetching latest results:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch latest results" },
      { status: 500 }
    );
  }
}
