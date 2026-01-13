"use client";

import { useState, useEffect } from "react";

interface LiveResultsProps {
  data?: {
    todaysResults: any[]
    yesterdaysResults: any[]
    latestResults: any[]
    settings: any
  } | null
}

export default function SattaStyleResults({ data }: LiveResultsProps) {
  const [currentDate, setCurrentDateTime] = useState("");
  const [highlightedResults, setHighlightedResults] = useState<any[]>([]);
  const [topnotchResult, setTopnotchResult] = useState<any>(null);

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

      // If existing time is considerably in the future (e.g. > 12 hours), it might be a logic edge case, 
      // but for daily games, simple comparison usually works.
      // We assume results are for the "current" day relevant to the user.
      return istDate >= resultDate;
    } catch (error) {
      return true;
    }
  };

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      const formatted = now
        .toLocaleString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
        .replace(",", "");
      setCurrentDateTime(formatted);
    };
    updateDateTime();
    const timer = setInterval(updateDateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchHighlights();
    const interval = setInterval(fetchHighlights, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchHighlights = async () => {
    try {
      const response = await fetch('/api/highlights');
      const result = await response.json();
      if (result.success) {
        if (result.data.results && result.data.results.length > 0) {
          setHighlightedResults(result.data.results);
        }
        // Set topnotch result if available
        if (result.data.topnotch) {
          setTopnotchResult(result.data.topnotch);
        } else {
          setTopnotchResult(null);
        }
      }
    } catch (error) {
      console.error('Error fetching highlights:', error);
      // Fallback to default behavior
    }
  };

  // Use highlighted results if available, otherwise fallback to first 2 from todaysResults
  const displayResults = highlightedResults.length > 0
    ? highlightedResults.slice(0, 2)
    : (data?.todaysResults?.slice(0, 2) || []);

  return (
    <section className="font-sans bg-black text-white">
      <div className="text-center pt-6">
        <div className="text-yellow-400 text-xl font-bold mb-2">{currentDate}</div>
        <div className="text-2xl font-bold mb-3">
          हा भाई यहीं आती है सबसे पहले खबर रूको और देखो
        </div>
        <div className="my-6 mb-14">
          {/* Show highlighted games with results or waiting */}
          {displayResults.map((result, index) => {
            const resultValue = String(result.todayResult || '').trim();
            const timePassed = isResultLive(result.time);
            const hasResult = timePassed && resultValue &&
              resultValue !== 'WAITING...' &&
              resultValue !== '--' &&
              resultValue !== 'N/A' &&
              resultValue !== 'null' &&
              resultValue !== 'undefined';

            return (
              <div key={result._id || result.id || index}>
                <div className="text-3xl font-bold mb-2 tracking-wider">{result.game}</div>
                {hasResult ? (
                  <div className="bg-green-600 text-white font-bold w-[70px] mx-auto rounded-xl text-lg mb-5 py-1.5">
                    {resultValue}
                  </div>
                ) : (
                  <div className="bg-red-600 text-white font-bold w-[70px] mx-auto rounded-xl text-lg mb-5 py-1.5">
                    WAIT
                  </div>
                )}
              </div>
            );
          })}
          {displayResults.length === 0 && (
            <div className="text-gray-400">No results to display</div>
          )}
        </div>

        {/* Topnotch Result - Show today and yesterday result */}
        {topnotchResult && (
          <div className="bg-yellow-400 text-black py-2.5 min-w-[300px] mb-6">
            <div className="font-bold text-[22px] mb-1.5 tracking-wide">
              {topnotchResult.game}
            </div>
            <div className="text-sm my-1.5 mb-2.5">{topnotchResult.time || ''}</div>
            <div className="text-[28px] mb-2.5">
              <span className="text-green-600 font-bold mr-1.5">
                {topnotchResult.yesterdayResult || 'N/A'}
              </span>
              <span className="text-blue-600 mx-1.5">➡️</span>
              <span className="text-sky-500 font-bold ml-1.5">
                {isResultLive(topnotchResult.time) ? (topnotchResult.todayResult || 'WAITING...') : 'WAITING...'}
              </span>
            </div>
          </div>
        )}

        {/* Bottom Result Banner - Show latest result */}
        {data?.latestResults?.[0] && (
          <div className="bg-yellow-400 text-black py-2.5 min-w-[300px]">
            <div className="font-bold text-[22px] mb-1.5 tracking-wide">
              {data.latestResults[0].game}
            </div>
            <div className="text-sm my-1.5 mb-2.5">{data.latestResults[0].time}</div>
            <div className="text-[28px] mb-2.5">
              <span className="text-green-600 font-bold mr-1.5">{data.latestResults[0].yesterdayResult}</span>
              <span className="text-blue-600 mx-1.5">➡️</span>
              <span className="text-sky-500 font-bold ml-1.5">
                {isResultLive(data.latestResults[0].time) ? data.latestResults[0].todayResult : (data.latestResults[0].todayResult === 'WAITING...' ? 'WAITING...' : 'WAITING...')}
              </span>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="bg-yellow-400 text-blue-600 font-bold text-[12px] text-center py-2 mt-1.5 rounded-b-md">
          DELHI BAZAR SATTA CHART 2025 IS AVAILABLE FREE ON {data?.settings?.siteName || 'A7-SATTAKING'}.COM
        </div>
      </div>
    </section>
  );
}
