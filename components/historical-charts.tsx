"use client"
import { useState, useMemo } from "react";

// Import JSON data files
import sadarBazarData from "./sadar-bazar.json";
import gwaliorData from "./gwalior.json";
import delhiMatkaData from "./delhi-matka.json";
import delhiBazarData from "./delhi-bazar.json";
import shriGaneshData from "./shri-ganesh.json";
import agraData from "./agra.json";
import faridabadData from "./faridabad.json";
import alwarData from "./alwar.json";
import gaziabadData from "./gaziabad.json";
import dwarkaData from "./dwarka.json";
import galiData from "./gali.json";
import hrSattaData from "./hr-satta.json";

interface HistoricalChartsProps {
  data?: {
    yearCharts: any[]
    gamesWithYears: any
  } | null
}

interface GameData {
  gameName: string;
  result: number;
  resultDate: string;
  createdAt: string;
}

// Mapping JSON files to game column names
const gameDataSources: Record<string, any> = {
  "SADAR BAZAR": sadarBazarData,
  "GWALIOR": gwaliorData,
  "DELHI MATKA": delhiMatkaData,
  "DELHI BAZAR": delhiBazarData,
  "SHRI GANESH": shriGaneshData,
  "AGRA": agraData,
  "FARIDABAD": faridabadData,
  "ALWAR": alwarData,
  "GAZIABAD": gaziabadData,
  "DWARKA": dwarkaData,
  "GALI": galiData,
  "HR SATTA": hrSattaData,
};

// Game columns in order
const gameColumns = [
  "SADAR BAZAR",
  "GWALIOR",
  "DELHI MATKA",
  "DELHI BAZAR",
  "SHRI GANESH",
  "AGRA",
  "FARIDABAD",
  "ALWAR",
  "GAZIABAD",
  "DWARKA",
  "GALI",
  "HR SATTA"
];

export default function HistoricalCharts({ data }: HistoricalChartsProps) {
  const [selectedGame, setSelectedGame] = useState("दिसावर");
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1); // 1-12
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const monthNames = [
    "जनवरी", "फरवरी", "मार्च", "अप्रैल", "मई", "जून",
    "जुलाई", "अगस्त", "सितम्बर", "अक्टूबर", "नवम्बर", "दिसम्बर"
  ];

  const monthNameHindi = monthNames[selectedMonth - 1];

  // Process and group data by date
  const historicalData = useMemo(() => {
    try {
      // Collect all data from JSON files
      const allData: Array<GameData & { columnName: string }> = [];
      
      Object.entries(gameDataSources).forEach(([columnName, jsonData]) => {
        if (jsonData?.pageProps?.data) {
          jsonData.pageProps.data.forEach((item: GameData) => {
            allData.push({
              ...item,
              columnName: columnName // Use the column name from mapping
            });
          });
        }
      });

      // Filter by selected month and year
      const filteredData = allData.filter((item) => {
        const [day, month, year] = item.resultDate.split("-").map(Number);
        return month === selectedMonth && year === selectedYear;
      });

      // Group by date (DD-MM format)
      const dateMap = new Map<string, Record<string, string>>();

      filteredData.forEach((item) => {
        const [day, month] = item.resultDate.split("-");
        const dateKey = `${day}-${month}`;
        
        if (!dateMap.has(dateKey)) {
          dateMap.set(dateKey, { date: dateKey });
        }
        
        const row = dateMap.get(dateKey)!;
        // Use the column name from the mapping
        row[item.columnName] = item.result.toString().padStart(2, '0');
      });

      // Convert to array and sort by date
      const result = Array.from(dateMap.values()).sort((a, b) => {
        const [dayA, monthA] = a.date.split("-").map(Number);
        const [dayB, monthB] = b.date.split("-").map(Number);
        if (monthA !== monthB) return monthA - monthB;
        return dayA - dayB;
      });

      return result;
    } catch (error) {
      console.error("Error processing historical data:", error);
      return [];
    }
  }, [selectedMonth, selectedYear]);

  const gameOptions = [
    "दिसावर", "सदर बाजार", "ग्वालियर", "दिल्ली मटका", "श्री गणेश", "आगरा",
    "फरीदाबाद", "अलवर", "गाज़ियाबाद", "द्वारका", "गली", "मून डे", "जय दुर्गा",
    "नोएडा नाइट", "राज श्री", "गंगोत्री", "करोल बाग", "नैनीताल", "तिरुपति",
    "दमण", "ऋषिकेश", "दिसावर किंग", "एमजे किंग", "फ़िरोज़ाबाद", "डायमंड सट्टा",
    "पलवल", "दिसावर नाइट", "यूपी सट्टा", "गुजरात सिटी", "यूपी बाजार", "एचआर सट्टा",
    "भीम बाजार", "वृंदावन सिटी", "दिल्ली सुपर", "मिर्ज़ापुर किंग", "खाटू नरेश",
    "सवेरा", "उज्जला सुपर", "न्यू ताज", "न्यू गंगा", "महाकुंभ", "फ़ैज़ाबाद-5",
    "सूरत बाजार", "निज़ामुद्दीन", "दिल्ली मटका", "ग़ाज़ीपुर सिटी", "श्री नगर", "जौनपुर",
    "देहरादून सिटी", "धन लक्ष्मी", "मीना बाजार", "अलीगढ़", "शिव नगरी", "मुंबई स्टार",
    "सैनी सिटी", "ओम बाजार", "उदयपुर", "सरोजिनी", "दिल्ली सिटी", "फतेहगढ़", "सुपर फरीदाबाद"
  ];

  const years = Array.from({ length: 3 }, (_, i) => new Date().getFullYear() - i);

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
          {historicalData.length === 0 ? (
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
