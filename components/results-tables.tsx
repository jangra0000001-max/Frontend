"use client"
// ResultsPage.jsx
import React, { useState, useEffect } from "react";
import { Loader } from "lucide-react";

interface ResultsTablesProps {
  data?: {
    todaysResults: any[]
    yesterdaysResults: any[]
  } | null
}

interface WaitIndicatorProps {
  type: "WAIT-YELLOW" | "WAIT-RED";
}

interface TableRow {
  name: string;
  time: string;
  yesterday: string;
  today: string;
}

interface TableComponentProps {
  title: string;
  data: TableRow[];
}

const WaitIndicator = ({ type }: WaitIndicatorProps) => {
  const color =
    type === "WAIT-YELLOW"
      ? "text-yellow-400"
      : "text-red-500";
  const textColor =
    type === "WAIT-YELLOW"
      ? "text-yellow-700"
      : "text-red-700";

  return (
    <span className="flex flex-col items-center justify-center min-h-[40px]">
      <Loader
        className={`w-8 h-8 animate-spin ${color}`}
        strokeWidth={2.8}
      />
      <span className={`mt-1 text-xs font-bold ${textColor} animate-pulse`}>
        WAITING...
      </span>
    </span>
  );
};

const renderResult = (value: string) => {
  if (value === "WAIT-YELLOW" || value === "WAIT-RED")
    return <WaitIndicator type={value as "WAIT-YELLOW" | "WAIT-RED"} />;
  return <span className="text-red-600 font-bold">{value}</span>;
};

const TableComponent = ({ title, data }: TableComponentProps) => (
  <div className="max-w-7xl mx-auto my-10 px-2 sm:px-6 text-black">
    <h2 className="text-2xl md:text-3xl font-extrabold mb-4 text-center bg-yellow-300 border-2 border-black py-2 rounded-t-lg shadow">
      {title}
    </h2>
    <div className="overflow-x-auto rounded-b-lg shadow-lg">
      <table className="w-full border border-black bg-white rounded-b-lg">
        <thead className="sticky top-0 z-10">
          <tr className="bg-black text-white text-xs md:text-base">
            <th className="border border-black py-2 px-2 font-semibold">सट्टा का नाम</th>
            <th className="border border-black py-2 px-2 font-semibold">कल आया था</th>
            <th className="border border-black py-2 px-2 font-semibold">आज का रिजल्ट</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row: TableRow, idx: number) => (
            <tr key={row.name} className={idx % 2 === 0 ? "bg-yellow-50" : "bg-white"}>
              <td className="border border-black text-left bg-yellow-200 font-bold px-2 py-2">
                <div className="uppercase text-black text-sm sm:text-base">{row.name}</div>
                <div className="text-xs font-medium text-gray-600">{row.time}</div>
              </td>
              <td className="border border-black font-semibold text-lg text-center">{row.yesterday}</td>
              <td className="border border-black font-semibold text-lg text-center">{renderResult(row.today)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default function ResultsPage({ data }: ResultsTablesProps) {
  const [part1Results, setPart1Results] = useState<any[]>([])
  const [part2Results, setPart2Results] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchResultSections()
  }, [])

  const fetchResultSections = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/result-sections')
      const result = await response.json()
      if (result.success) {
        setPart1Results(result.data.part1Results || [])
        setPart2Results(result.data.part2Results || [])
      }
    } catch (error) {
      console.error('Error fetching result sections:', error)
    } finally {
      setLoading(false)
    }
  }

  // Helper function to check if result time has passed
  const isResultLive = (timeStr: string | null | undefined) => {
    if (!timeStr) return true;
    try {
      const timeString = String(timeStr).trim().replace(/\s+/g, ' ').toUpperCase();
      const match = timeString.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/);
      if (!match) return true;

      let [_, hours, minutes, period] = match;
      let h = parseInt(hours);
      const m = parseInt(minutes);

      if (period === 'PM' && h !== 12) h += 12;
      if (period === 'AM' && h === 12) h = 0;

      const now = new Date();
      // Use IST time for comparison
      const istDate = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
      const resultDate = new Date(istDate);
      resultDate.setHours(h, m, 0, 0);

      return istDate >= resultDate;
    } catch (error) {
      return true;
    }
  };

  // Convert database results to table format
  const convertToTableData = (results: any[]) => {
    return results.map(result => {
      // Determine today's result display value
      let todayValue = "WAIT-YELLOW"
      const timePassed = isResultLive(result.time);

      if (result.todayResult && timePassed) {
        const trimmed = result.todayResult.trim()
        if (trimmed && trimmed !== 'WAITING...' && trimmed !== '--' && trimmed !== 'N/A') {
          todayValue = trimmed
        } else if (trimmed === 'WAITING...') {
          todayValue = "WAIT-YELLOW"
        }
      }

      return {
        name: result.game || "N/A",
        time: result.time || "N/A",
        yesterday: result.yesterdayResult || "N/A",
        today: todayValue
      }
    })
  }

  // Use only API results - no fallbacks
  const tableOneData = convertToTableData(part1Results)
  const tableTwoData = convertToTableData(part2Results)

  if (loading) {
    return (
      <div className="min-h-screen bg-yellow-50 py-3 flex items-center justify-center">
        <div className="text-xl font-bold">Loading results...</div>
      </div>
    )
  }

  // Show empty state if no results
  if (!loading && tableOneData.length === 0 && tableTwoData.length === 0) {
    return (
      <div className="min-h-screen bg-yellow-50 py-3 flex items-center justify-center">
        <div className="text-xl font-bold text-gray-600">No results available. Please configure result sections in admin panel.</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-yellow-50 py-3">
      {tableOneData.length > 0 && (
        <TableComponent title="📊 आज के नतीजे - भाग 1" data={tableOneData} />
      )}
      {tableTwoData.length > 0 && (
        <TableComponent title="📊 आज के नतीजे - भाग 2" data={tableTwoData} />
      )}
    </div>
  );
}
