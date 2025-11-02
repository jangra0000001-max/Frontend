"use client"
import { useState } from "react";

interface HistoricalChartsProps {
  data?: {
    yearCharts: any[]
    gamesWithYears: any
  } | null
}

export default function HistoricalCharts({ data }: HistoricalChartsProps) {
  const [selectedGame, setSelectedGame] = useState("दिसावर");
  const monthNameHindi = "सितम्बर";
  const historicalData = [
    { date: "01/09/2025", गली: "12", दिसावर: "56", फरीदाबाद: "34", गाज़ियाबाद: "78" },
    { date: "02/09/2025", गली: "45", दिसावर: "89", फरीदाबाद: "67", गाज़ियाबाद: "23" },
    { date: "03/09/2025", गली: "33", दिसावर: "11", फरीदाबाद: "90", गाज़ियाबाद: "45" },
    { date: "04/09/2025", गली: "76", दिसावर: "22", फरीदाबाद: "58", गाज़ियाबाद: "69" },
    { date: "05/09/2025", गली: "81", दिसावर: "65", फरीदाबाद: "43", गाज़ियाबाद: "37" },
    { date: "06/09/2025", गली: "59", दिसावर: "77", फरीदाबाद: "25", गाज़ियाबाद: "88" },
    { date: "07/09/2025", गली: "92", दिसावर: "39", फरीदाबाद: "71", गाज़ियाबाद: "14" },
    { date: "08/09/2025", गली: "21", दिसावर: "84", फरीदाबाद: "62", गाज़ियाबाद: "47" },
    { date: "09/09/2025", गली: "63", दिसावर: "19", फरीदाबाद: "54", गाज़ियाबाद: "82" },
    { date: "10/09/2025", गली: "37", दिसावर: "91", फरीदाबाद: "33", गाज़ियाबाद: "56" },
    { date: "11/09/2025", गली: "44", दिसावर: "72", फरीदाबाद: "86", गाज़ियाबाद: "28" },
    { date: "12/09/2025", गली: "28", दिसावर: "36", फरीदाबाद: "95", गाज़ियाबाद: "63" },
    { date: "13/09/2025", गली: "53", दिसावर: "60", फरीदाबाद: "17", गाज़ियाबाद: "74" },
    { date: "14/09/2025", गली: "71", दिसावर: "48", फरीदाबाद: "39", गाज़ियाबाद: "92" },
    { date: "15/09/2025", गली: "18", दिसावर: "82", फरीदाबाद: "27", गाज़ियाबाद: "55" },
    { date: "16/09/2025", गली: "85", दिसावर: "24", फरीदाबाद: "68", गाज़ियाबाद: "31" },
    { date: "17/09/2025", गली: "66", दिसावर: "93", फरीदाबाद: "41", गाज़ियाबाद: "79" },
  ];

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

  return (
    <section className="bg-white py-10">
      <div className="mx-auto px-4">
        {/* Header */}
        <div className="bg-yellow-400 border-2 border-black text-center py-4">
          <h2 className="text-2xl md:text-3xl font-bold text-black">
            {monthNameHindi} {new Date().getFullYear()} का रिज़ल्ट चार्ट डेटा
          </h2>
        </div>

        {/* Dropdown */}
        <div className="flex flex-col md:flex-row justify-center items-center mt-6 gap-4">
          <select
            className="px-4 py-2 text-sm md:text-xl font-medium uppercase border-2 border-yellow-400 rounded-md outline-none text-black"
            aria-label="सट्टा गेम नाम"
            value={selectedGame}
            onChange={(e) => setSelectedGame(e.target.value)}
          >
            {gameOptions.map((game, i) => (
              <option key={i} value={game}>
                {game}
              </option>
            ))}
          </select>
        </div>

        {/* Table */}
        <div className="border-2 border-black border-t-0 mt-6 overflow-x-auto">
          <table className="w-full table-auto border-collapse text-center">
            <thead className="bg-yellow-400 text-black">
              <tr>
                <th className="border border-black px-4 py-2 text-base font-bold">तारीख</th>
                <th className="border border-black px-4 py-2 text-base font-bold">गली</th>
                <th className="border border-black px-4 py-2 text-base font-bold">दिसावर</th>
                <th className="border border-black px-4 py-2 text-base font-bold">फरीदाबाद</th>
                <th className="border border-black px-4 py-2 text-base font-bold">गाज़ियाबाद</th>
              </tr>
            </thead>
            <tbody>
              {historicalData.map((row, idx) => (
                <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                  <td className="border border-black px-4 py-2 font-semibold bg-yellow-400 text-black">
                    {row.date}
                  </td>
                  <td className="border border-black px-4 py-2 text-red-600 font-bold text-lg">{row.गली}</td>
                  <td className="border border-black px-4 py-2 text-red-600 font-bold text-lg">{row.दिसावर}</td>
                  <td className="border border-black px-4 py-2 text-red-600 font-bold text-lg">{row.फरीदाबाद}</td>
                  <td className="border border-black px-4 py-2 text-red-600 font-bold text-lg">{row.गाज़ियाबाद}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
