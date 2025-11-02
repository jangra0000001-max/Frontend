"use client"
import Footer from "@/components/footer";
import Header from "@/components/header";
import React, { useState, useEffect } from "react";
import Link from "next/link";

interface ChartMatrix {
  game: string;
  years: string[];
  slug: string;
}

interface HomeData {
  chartMatrix: ChartMatrix[];
  allGames: string[];
  allYears: string[];
  stats: {
    totalCharts: number;
    totalGames: number;
    totalYears: number;
  };
}

export default function SattaChartPage() {
  const [data, setData] = useState<HomeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchChartData();
  }, []);

  const fetchChartData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/yearcharts');
      const result = await response.json();
      
      if (result.success) {
        setData(result.data);
      } else {
        setError(result.error || 'Failed to fetch chart data');
        // Fallback to static data
        setData({
          chartMatrix: [
            { game: "Gali", years: ["2025", "2024", "2023"], slug: "gali" },
            { game: "DISAWER", years: ["2025", "2024", "2023"], slug: "disawer" },
            { game: "Faridabad", years: ["2025", "2024", "2023"], slug: "faridabad" },
            { game: "Gaziyabad", years: ["2025", "2024", "2023"], slug: "gaziyabad" },
            { game: "Delhi Bazar", years: ["2025", "2024", "2023"], slug: "delhi-bazar" },
            { game: "Shri Ganesh", years: ["2025", "2024", "2023"], slug: "shri-ganesh" },
          ],
          allGames: ["Gali", "DISAWER", "Faridabad", "Gaziyabad", "Delhi Bazar", "Shri Ganesh"],
          allYears: ["2025", "2024", "2023", "2022", "2021"],
          stats: { totalCharts: 0, totalGames: 6, totalYears: 5 }
        });
      }
    } catch (err) {
      console.error('Error fetching chart data:', err);
      setError('Failed to fetch chart data');
      // Fallback to static data
      setData({
        chartMatrix: [
          { game: "Gali", years: ["2025", "2024", "2023"], slug: "gali" },
          { game: "DISAWER", years: ["2025", "2024", "2023"], slug: "disawer" },
          { game: "Faridabad", years: ["2025", "2024", "2023"], slug: "faridabad" },
          { game: "Gaziyabad", years: ["2025", "2024", "2023"], slug: "gaziyabad" },
          { game: "Delhi Bazar", years: ["2025", "2024", "2023"], slug: "delhi-bazar" },
          { game: "Shri Ganesh", years: ["2025", "2024", "2023"], slug: "shri-ganesh" },
        ],
        allGames: ["Gali", "DISAWER", "Faridabad", "Gaziyabad", "Delhi Bazar", "Shri Ganesh"],
        allYears: ["2025", "2024", "2023", "2022", "2021"],
        stats: { totalCharts: 0, totalGames: 6, totalYears: 5 }
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="font-sans bg-black min-h-screen flex flex-col">
          <div className="bg-gradient-to-b from-yellow-300 to-yellow-400 flex-1 pb-10">
            <div className="bg-yellow-500 text-black text-2xl font-bold text-center py-4 border-t-2 border-b-2 border-black">
              SATTA CHART
            </div>
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="text-center">
                <div className="text-2xl font-bold text-black mb-4">Loading Chart Data...</div>
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500 mx-auto"></div>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  if (!data) {
    return (
      <>
        <Header />
        <div className="font-sans bg-black min-h-screen flex flex-col">
          <div className="bg-gradient-to-b from-yellow-300 to-yellow-400 flex-1 pb-10">
            <div className="bg-yellow-500 text-black text-2xl font-bold text-center py-4 border-t-2 border-b-2 border-black">
              SATTA CHART
            </div>
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600 mb-4">Error Loading Charts</div>
                <div className="text-lg text-black mb-4">{error}</div>
                <button
                  onClick={fetchChartData}
                  className="bg-red-600 text-white px-6 py-2 rounded font-bold hover:bg-red-700 transition-colors"
                >
                  Retry
                </button>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="font-sans bg-black min-h-screen flex flex-col">
        <div className="bg-gradient-to-b from-yellow-300 to-yellow-400 flex-1 pb-10">
          <div className="bg-yellow-500 text-black text-2xl font-bold text-center py-4 border-t-2 border-b-2 border-black">
            SATTA CHART
          </div>
          
          {/* Stats */}
          <div className="bg-yellow-300 text-black text-center py-2 text-sm">
            <span className="font-bold">Total Charts: {data.stats.totalCharts}</span> | 
            <span className="font-bold"> Games: {data.stats.totalGames}</span> | 
            <span className="font-bold"> Years: {data.stats.totalYears}</span>
          </div>

          <div className="overflow-x-auto w-full">
            <table className="w-full text-base overflow-x-auto">
              <thead>
                <tr className="bg-yellow-300">
                  <th className="py-3 px-2 border-r-2 border-white text-left">Games</th>
                  {data.allYears.map((year) => (
                    <th key={year} className="py-3 px-2 border-r-2 border-white">{year} Charts</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.chartMatrix.map((gameData) => (
                  <tr key={gameData.game}>
                    <td className="bg-orange-600 text-white font-bold py-2 px-2 border-r-2 border-white">
                      {gameData.game}
                    </td>
                    {data.allYears.map((year) => {
                      const hasChart = gameData.years.includes(year);
                      const slug = `${gameData.slug}-${year}`;
                      return (
                        <td
                          key={year}
                          className={`py-2 px-2 text-center cursor-pointer border-r-2 border-white ${
                            hasChart 
                              ? 'bg-white text-black hover:bg-yellow-200' 
                              : 'bg-gray-200 text-gray-500'
                          }`}
                        >
                          {hasChart ? (
                            <Link
                              href={`/yearchart/${slug}`}
                              className="font-medium hover:underline"
                            >
                              {year}
                            </Link>
                          ) : (
                            <span className="text-gray-500">{year}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Add New Chart Button */}
          <div className="text-center mt-6">
            <button
              onClick={() => {
                const game = prompt('Enter game name:');
                const year = prompt('Enter year:');
                if (game && year) {
                  fetch('/api/yearcharts', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ game, year })
                  }).then(() => {
                    fetchChartData(); // Refresh data
                  });
                }
              }}
              className="bg-green-600 text-white px-6 py-2 rounded font-bold hover:bg-green-700 transition-colors"
            >
              ➕ Add New Chart
            </button>
          </div>

          {/* Footer */}
          <div className="bg-yellow-300 text-black font-bold text-center text-lg py-4 mt-8">
            © 2025 A7-SATTAKING All Rights Reserved
          </div>
          <div className="bg-yellow-300 text-black font-semibold text-xs text-center px-7 py-3 leading-relaxed">
            !! DISCLAIMER:- https://a7-sattaking.com is a non-commercial website. Viewing This Website Is Your Own Risk, 
            All The Information Shown On Website Is Sponsored And We Warn You That Matka Gambling/Satta May Be Banned Or 
            Illegal In Your Country..., We Are Not Responsible For Any Issues Or Scam..., We Respect All Country Rules/Laws... 
            If You Not Agree With Our Site Disclaimer... Please Quit Our Site Right Now. Thank You.
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
