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

// Animated Lucide spinner for waiting state, with color based on type
const WaitIndicator = ({ type }) => {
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

const renderResult = value => {
  if (value === "WAIT-YELLOW" || value === "WAIT-RED")
    return <WaitIndicator type={value} />;
  return <span className="text-red-600 font-bold">{value}</span>;
};

const TableComponent = ({ title, data }) => (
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
          {data.map((row, idx) => (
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

// Default fallback data
const defaultTableOneData = [
  { name: "SADAR BAZAR", time: "1:40 PM", yesterday: "78", today: "78" },
  { name: "GWALIOR", time: "2:40 PM", yesterday: "20", today: "38" },
  { name: "DELHI MATKA", time: "3:40 PM", yesterday: "31", today: "21" },
  { name: "SHRI GANESH", time: "4:40 PM", yesterday: "32", today: "53" },
  { name: "AGRA", time: "5:30 PM", yesterday: "66", today: "16" },
];

const defaultTableTwoData = [
  { name: "HR SATTA", time: "12:15 PM", yesterday: "84", today: "52" },
  { name: "UJJALA SUPER", time: "12:30 PM", yesterday: "44", today: "WAIT-RED" },
  { name: "UDAIPUR", time: "12:35 PM", yesterday: "35", today: "75" },
  { name: "KAROL BAGH", time: "1:45 PM", yesterday: "55", today: "44" },
  { name: "DELHI BAZAR", time: "3:15 PM", yesterday: "95", today: "58" },
];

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

  // Convert database results to table format
  const convertToTableData = (results: any[]) => {
    return results.map(result => ({
      name: result.game || "N/A",
      time: result.time || "N/A",
      yesterday: result.yesterdayResult || "N/A",
      today: result.todayResult || "WAIT-YELLOW"
    }))
  }

  // Use managed sections if available, otherwise fallback to default data
  const tableOneData = part1Results.length > 0
    ? convertToTableData(part1Results)
    : (data?.todaysResults?.length > 0 
      ? convertToTableData(data.todaysResults.slice(0, 10))
      : defaultTableOneData)

  const tableTwoData = part2Results.length > 0
    ? convertToTableData(part2Results)
    : (data?.yesterdaysResults?.length > 0 
      ? convertToTableData(data.yesterdaysResults.slice(0, 10))
      : defaultTableTwoData)

  if (loading) {
    return (
      <div className="min-h-screen bg-yellow-50 py-3 flex items-center justify-center">
        <div className="text-xl font-bold">Loading results...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-yellow-50 py-3">
      <TableComponent title="📊 आज के नतीजे - भाग 1" data={tableOneData} />
      <TableComponent title="📊 आज के नतीजे - भाग 2" data={tableTwoData} />
    </div>
  );
}
