"use client"
import { useState, useMemo, useEffect } from "react";

interface HistoricalChartsProps {
  data?: {
    gamesWithYears?: any
  } | null
}

export default function HistoricalCharts({ data }: HistoricalChartsProps) {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1); // 1-12
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [monthData, setMonthData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [gamesWithYears, setGamesWithYears] = useState<Record<string, number[]>>(data?.gamesWithYears || {});

  const monthNames = [
    "जनवरी", "फरवरी", "मार्च", "अप्रैल", "मई", "जून",
    "जुलाई", "अगस्त", "सितम्बर", "अक्टूबर", "नवम्बर", "दिसम्बर"
  ];

  const monthNameHindi = monthNames[selectedMonth - 1];

  // Fetch data when month or year changes
  useEffect(() => {
    const fetchMonthData = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/latest-yearcharts?month=${selectedMonth}&year=${selectedYear}`);
        const result = await response.json();
        
        if (result.success && result.data.monthData) {
          setMonthData(result.data.monthData);
        } else {
          setMonthData([]);
        }
      } catch (error) {
        console.error("Error fetching month data:", error);
        setMonthData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMonthData();
  }, [selectedMonth, selectedYear]);

  // Fetch gamesWithYears on initial load if not provided
  useEffect(() => {
    // If gamesWithYears is already provided in props, use it
    if (data?.gamesWithYears && Object.keys(data.gamesWithYears).length > 0) {
      setGamesWithYears(data.gamesWithYears);
      return;
    }

    // Only fetch if not provided and component is visible (not lazy loaded yet)
    const fetchGamesWithYears = async () => {
      try {
        const response = await fetch('/api/latest-yearcharts');
        const result = await response.json();
        if (result.success && result.data.gamesWithYears) {
          setGamesWithYears(result.data.gamesWithYears);
        }
      } catch (error) {
        console.error("Error fetching games with years:", error);
      }
    };

    fetchGamesWithYears();
  }, [data?.gamesWithYears]);

  // Get dynamic game columns from the API data
  const gameColumns = useMemo(() => {
    if (!monthData || monthData.length === 0) {
      return [];
    }
    
    // Extract all unique game names from monthData and sort them alphabetically
    const games = monthData
      .map((gameMonthData: any) => {
        const gameNameRaw = gameMonthData.game?.toString().trim() || '';
        return gameNameRaw.toUpperCase();
      })
      .filter((game: string) => game.length > 0);
    
    // Remove duplicates and sort
    return Array.from(new Set(games)).sort((a, b) => a.localeCompare(b));
  }, [monthData]);

  // Process API data and group by date
  const historicalData = useMemo(() => {
    try {
      if (!monthData || monthData.length === 0) {
        return [];
      }

      // Create a map to group data by date
      const dateMap = new Map<string, Record<string, string>>();

      // Process each game's month data
      monthData.forEach((gameMonthData: any) => {
        if (!gameMonthData.data || !Array.isArray(gameMonthData.data)) {
          return;
        }

        // Normalize game name
        const gameNameRaw = gameMonthData.game?.toString().trim() || '';
        const gameName = gameNameRaw.toUpperCase();

        const monthNum = selectedMonth;

        gameMonthData.data.forEach((item: any) => {
          if (!item || item.day === null || item.day === undefined) return;

          // Handle day as both string and number
          const dayStr = typeof item.day === 'string' ? item.day : item.day.toString();
          const day = dayStr.padStart(2, '0');
          const dateKey = `${day}-${monthNum.toString().padStart(2, '0')}`;
        
        if (!dateMap.has(dateKey)) {
          dateMap.set(dateKey, { date: dateKey });
        }
        
        const row = dateMap.get(dateKey)!;
          // Handle result - could be string, number, or null/undefined
          let result = '-';
          if (item.result !== null && item.result !== undefined && item.result !== '-' && item.result !== '') {
            const resultStr = item.result.toString().trim();
            if (resultStr && resultStr !== '-') {
              result = resultStr.padStart(2, '0');
            }
          }
          row[gameName] = result;
        });
      });

      // Convert to array and sort by date
      const result = Array.from(dateMap.values()).sort((a, b) => {
        const [dayA] = a.date.split("-").map(Number);
        const [dayB] = b.date.split("-").map(Number);
        return dayA - dayB;
      });

      return result;
    } catch (error) {
      console.error("Error processing historical data:", error);
      return [];
    }
  }, [monthData, selectedMonth]);

  // Get available years from gamesWithYears or default to last 3 years
  const years = useMemo(() => {
    const allYears = new Set<number>();
    Object.values(gamesWithYears).forEach((yearArray: number[]) => {
      yearArray.forEach((year: number) => allYears.add(year));
    });
    const sortedYears = Array.from(allYears).sort((a, b) => b - a);
    return sortedYears.length > 0 ? sortedYears : Array.from({ length: 3 }, (_, i) => new Date().getFullYear() - i);
  }, [gamesWithYears]);

  return (
    <section className="bg-white py-10">
      <div className="mx-auto px-4">
        {/* Header */}
        <div className="bg-yellow-400 border-2 border-black text-center py-4">
          <h2 className="text-2xl md:text-3xl font-bold text-black uppercase">
            {monthNameHindi} {selectedYear} RESULT CHART
          </h2>
        </div>

        {/* Dropdowns */}
        <div className="flex flex-col md:flex-row justify-center items-center mt-6 gap-4">
          <select
            className="px-4 py-2 text-sm md:text-xl font-medium uppercase border-2 border-yellow-400 rounded-md outline-none text-black"
            aria-label="महीना"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
          >
            {monthNames.map((month, i) => (
              <option key={i} value={i + 1}>
                {month}
              </option>
            ))}
          </select>
          <select
            className="px-4 py-2 text-sm md:text-xl font-medium uppercase border-2 border-yellow-400 rounded-md outline-none text-black"
            aria-label="साल"
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
          >
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>

        {/* Scrollable Table Container */}
        <div className="border-2 border-black border-t-0 mt-6 overflow-x-auto" style={{ maxWidth: '100%' }}>
          {loading ? (
            <div className="text-center py-8">
              <div className="text-xl font-bold">Loading data for {monthNameHindi} {selectedYear}...</div>
            </div>
          ) : historicalData.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-xl font-bold">No data available for {monthNameHindi} {selectedYear}</div>
            </div>
          ) : (
            <div style={{ minWidth: 'max-content' }}>
              <table className="w-full table-auto border-collapse text-center" style={{ minWidth: '100%' }}>
                <thead className="bg-yellow-400 text-black">
                  <tr>
                    <th className="border border-black px-3 py-2 text-sm md:text-base font-bold sticky left-0 bg-yellow-400 z-10 min-w-[80px]">Date</th>
                    {gameColumns.map((game, idx) => (
                      <th key={idx} className="border border-black px-3 py-2 text-xs md:text-sm font-bold whitespace-nowrap min-w-[100px]">
                        {game}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {historicalData.map((row, idx) => (
                    <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                      <td className="border border-black px-3 py-2 font-semibold bg-yellow-400 text-black sticky left-0 z-10 min-w-[80px]">
                        {row.date}
                      </td>
                      {gameColumns.map((game, colIdx) => (
                        <td key={colIdx} className="border border-black px-3 py-2 text-red-600 font-bold text-base md:text-lg whitespace-nowrap min-w-[100px]">
                          {row[game as keyof typeof row] || "-"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
