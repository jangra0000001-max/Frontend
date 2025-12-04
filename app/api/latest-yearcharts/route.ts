import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, COLLECTIONS } from '@/lib/mongodb';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month');
    const year = searchParams.get('year');

    const db = await getDatabase();

    // If month and year are provided, fetch only that month's data
    if (month && year) {
      const monthNum = parseInt(month);
      const yearNum = parseInt(year);

      if (isNaN(monthNum) || isNaN(yearNum) || monthNum < 1 || monthNum > 12) {
        return NextResponse.json(
          { success: false, error: 'Invalid month or year' },
          { status: 400 }
        );
      }

      // Fetch all year charts for the specified year (handle both string and number years)
    const yearCharts = await db
        .collection(COLLECTIONS.YEAR_CHARTS)
        .find({ 
          $or: [
            { year: yearNum },
            { year: yearNum.toString() }
          ]
        })
        .sort({ game: 1 })
        .toArray();

      // Get today's date for filtering future dates
      const today = new Date();
      const todayYear = today.getFullYear();
      const todayMonth = today.getMonth() + 1; // 1-12
      const todayDay = today.getDate();

      // Format date helper function
      function formatDateToDDMMYYYY(date: Date): string {
        const d = new Date(date.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        return `${day}/${month}/${year}`;
      }

      // Determine the relationship between selected date and today
      const isCurrentMonth = monthNum === todayMonth && yearNum === todayYear;
      const isPastMonth = yearNum < todayYear || (yearNum === todayYear && monthNum < todayMonth);
      const isFutureMonth = yearNum > todayYear || (yearNum === todayYear && monthNum > todayMonth);

      /**
       * Filtering logic based on three cases:
       * 
       * Case 1: Current Month (e.g., today is Dec 12, viewing Dec 2025)
       *   - Read from RESULTS collection (shows current day-by-day data including empty entries from cron)
       *   - Show dates from 1 to today (12) only
       *   - Filter out future dates (13-31) to prevent showing future results
       * 
       * Case 2: Past Month (e.g., viewing Nov 2025)
       *   - Read from YEAR_CHARTS collection (historical data)
       *   - Show all dates in the month (1-30/31)
       * 
       * Case 3: Future Month (e.g., viewing Jan 2026)
       *   - Don't show any dates (month hasn't occurred yet)
       *   - Return empty data array
       */

      let monthData: any[] = [];

      // If current month, read from RESULTS collection instead of YEAR_CHARTS
      if (isCurrentMonth) {
        // Get all active games from GAMES collection
        const allGames = await db.collection(COLLECTIONS.GAMES)
          .find({ isActive: true })
          .toArray();
        
        // Get all games from yearCharts (for backward compatibility)
        const yearChartGames = yearCharts.map((chart: any) => ({
          key: chart.game?.toLowerCase().replace(/\s+/g, '-').replace(/_/g, '-') || '',
          original: chart.game
        })).filter(g => g.key);
        
        // Create a combined list of games (from GAMES collection and YEAR_CHARTS)
        const allGamesMap = new Map<string, string>();
        allGames.forEach((game: any) => {
          const normalized = game.name?.toLowerCase().trim() || '';
          if (normalized) {
            allGamesMap.set(normalized, game.name);
          }
        });
        yearChartGames.forEach(({ key, original }) => {
          const normalized = key.toLowerCase().replace(/\s+/g, ' ').trim();
          if (normalized && !allGamesMap.has(normalized)) {
            allGamesMap.set(normalized, original);
          }
        });
        
        const combinedGames = Array.from(allGamesMap.entries()).map(([normalized, original]) => ({
          key: normalized.replace(/\s+/g, '-').replace(/_/g, '-'),
          original: original
        }));
        
        if (combinedGames.length > 0) {
          // Normalize game name for matching (lowercase, replace spaces/hyphens consistently)
          const normalizeGameName = (name: string) => {
            return name?.toLowerCase().replace(/\s+/g, ' ').trim() || '';
          };

          // Fetch all results for the current month from RESULTS collection
          // Query by building date strings for each day up to today
          const dateStrings: string[] = [];
          for (let day = 1; day <= todayDay; day++) {
            dateStrings.push(formatDateToDDMMYYYY(new Date(yearNum, monthNum - 1, day)));
          }

          const monthResults = await db.collection(COLLECTIONS.RESULTS)
            .find({
              status: 'Published',
              date: { $in: dateStrings }
            })
            .toArray();

          // Group results by normalized game name
          const resultsByGame = new Map<string, any[]>();
          monthResults.forEach((result: any) => {
            const normalizedGame = normalizeGameName(result.game);
            if (normalizedGame) {
              if (!resultsByGame.has(normalizedGame)) {
                resultsByGame.set(normalizedGame, []);
              }
              resultsByGame.get(normalizedGame)!.push(result);
            }
          });

          // Build monthData from RESULTS collection
          // First, get all unique games from RESULTS for better matching
          const allResultsGames = new Set<string>();
          monthResults.forEach((result: any) => {
            if (result.game) {
              allResultsGames.add(normalizeGameName(result.game));
            }
          });

          monthData = combinedGames.map(({ key, original }) => {
            // Try to find matching game in RESULTS (flexible matching)
            let gameResults: any[] = [];
            const normalizedKey = normalizeGameName(key);
            
            // Try multiple matching strategies
            for (const [normalizedGame, results] of resultsByGame.entries()) {
              // Exact match
              if (normalizedGame === normalizedKey) {
                gameResults = results;
                break;
              }
              // Remove hyphens/spaces and compare
              const keyCleaned = normalizedKey.replace(/[-\s_]/g, '');
              const gameCleaned = normalizedGame.replace(/[-\s_]/g, '');
              if (keyCleaned === gameCleaned) {
                gameResults = results;
                break;
              }
              // Contains match (for partial matches like "delhi-bazar" vs "delhi bazar")
              if (normalizedGame.includes(normalizedKey) || normalizedKey.includes(normalizedGame)) {
                if (gameResults.length === 0 || results.length > gameResults.length) {
                  gameResults = results;
                }
              }
            }

            // Build map of results by day
            const gameResultsMap = new Map<string, any>();
            gameResults.forEach((result: any) => {
              const [day, month, year] = result.date.split('/').map(Number);
              if (month === monthNum && year === yearNum && day <= todayDay) {
                gameResultsMap.set(day.toString(), result);
              }
            });

            // Build data array for days 1 to today
            const data = [];
            for (let day = 1; day <= todayDay; day++) {
              const dayStr = day.toString().padStart(2, '0');
              const result = gameResultsMap.get(day.toString());
              
              let resultValue = '-';
              if (result && result.todayResult) {
                const todayResult = result.todayResult;
                if (todayResult !== null && 
                    typeof todayResult === 'string' && 
                    todayResult.trim() !== '' && 
                    todayResult.trim() !== 'WAITING...' && 
                    todayResult.trim() !== '--' && 
                    todayResult.trim() !== 'N/A') {
                  resultValue = todayResult.toString().trim();
                }
              }
              
              data.push({
                day: dayStr,
                result: resultValue
              });
            }

            return {
              game: original || key,
              year: yearNum,
              month: monthNum,
              data: data
            };
          }).filter((item: any) => item !== null);
        }
      } else if (!isFutureMonth) {
        // Past month: Extract only the selected month's data from chartData (YEAR_CHARTS)
        // Also include all active games from GAMES collection
        
        // Get all active games
        const allGames = await db.collection(COLLECTIONS.GAMES)
          .find({ isActive: true })
          .toArray();
        
        // Create map of games that have year chart data
        const yearChartGamesMap = new Map<string, any>();
        yearCharts.forEach((chart: any) => {
          if (chart.game) {
            const normalized = chart.game.toLowerCase().trim();
            if (!yearChartGamesMap.has(normalized)) {
              yearChartGamesMap.set(normalized, chart);
            }
          }
        });
        
        // Process year charts that exist
        monthData = yearCharts.map((chart: any) => {
        if (!chart.chartData || !Array.isArray(chart.chartData)) {
          return null;
        }

        // chartData structure: [[day, jan, feb, mar, ...], ...]
        // monthNum corresponds to column index (1 = January = index 1, 2 = February = index 2, etc.)
        const monthColumnIndex = monthNum; // 1-12 for months

        const monthResults = chart.chartData.map((row: any[]) => {
          if (!row || row.length < 2) return null;
          const day = row[0];
          const monthValue = row[monthColumnIndex] || '-';
          
          // Convert day to number for comparison (handle both string "01" and number 1)
          let dayNum: number;
          if (typeof day === 'string') {
            dayNum = parseInt(day, 10);
          } else {
            dayNum = Number(day);
          }
          
          // Validate day number (should be 1-31)
          if (isNaN(dayNum) || dayNum < 1 || dayNum > 31) {
            return null;
          }

          // Filter logic:
          // Case 1: Current month - only show dates from 1 to today (inclusive)
          if (isCurrentMonth) {
            if (dayNum > todayDay) {
              return null; // Filter out future dates (day 13, 14, etc. if today is day 12)
            }
            // Show days 1 to today, even if result is "-" (empty)
          }
          
          // Case 2: Future month - don't show any dates (month hasn't occurred yet)
          if (isFutureMonth) {
            return null;
          }

          // Case 3: Past month - show all dates (month is complete)
          // Also handles current month up to today
          
          return {
            day: dayNum.toString().padStart(2, '0'),
            result: monthValue // Can be a number, "-", or empty string
          };
        }).filter((item: any) => item !== null);

          return {
            game: chart.game,
            year: chart.year,
            month: monthNum,
            data: monthResults
          };
        }).filter((item: any) => item !== null);
        
        // Add games from GAMES collection that don't have year chart data
        const existingGamesSet = new Set(monthData.map((item: any) => item.game?.toLowerCase().trim()).filter(Boolean));
        
        const daysInMonth = new Date(yearNum, monthNum, 0).getDate();
        const emptyData = Array.from({ length: daysInMonth }, (_, i) => ({
          day: String(i + 1).padStart(2, '0'),
          result: '-'
        }));
        
        allGames.forEach((game: any) => {
          const gameName = game.name;
          const normalized = gameName?.toLowerCase().trim();
          if (normalized && !existingGamesSet.has(normalized) && !yearChartGamesMap.has(normalized)) {
            monthData.push({
              game: gameName,
              year: yearNum,
              month: monthNum,
              data: emptyData
            });
          }
        });
      }
      // Future month: monthData stays empty array

      return NextResponse.json({
        success: true,
        data: {
          monthData,
          month: monthNum,
          year: yearNum
        }
      });
    }

    // If no month/year specified, return only gamesWithYears for dropdowns
    const allYearCharts = await db
      .collection(COLLECTIONS.YEAR_CHARTS)
      .find({})
      .sort({ game: 1, year: -1 })
      .toArray();

    // Get all active games to include them in gamesWithYears
    const allGames = await db.collection(COLLECTIONS.GAMES)
      .find({ isActive: true })
      .toArray();

    const gamesWithYears: Record<string, number[]> = {};

    allYearCharts.forEach((chart: any) => {
      if (!chart.game) return;
      const year = typeof chart.year === 'string' ? parseInt(chart.year) : chart.year;
      if (isNaN(year)) return;
      
      if (!gamesWithYears[chart.game]) {
        gamesWithYears[chart.game] = [];
      }
      if (!gamesWithYears[chart.game].includes(year)) {
        gamesWithYears[chart.game].push(year);
      }
    });

    // Add active games that don't have year charts (with current year)
    const currentYear = new Date().getFullYear();
    allGames.forEach((game: any) => {
      if (game.name && !gamesWithYears[game.name]) {
        gamesWithYears[game.name] = [currentYear];
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        gamesWithYears
      }
    });
  } catch (error) {
    console.error('Error fetching year charts:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch year charts' },
      { status: 500 }
    );
  }
}
