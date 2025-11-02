"use client"
import { useState, useEffect } from 'react'
import Header from "@/components/header"
import LiveResults from "@/components/live-results"
import Schedule from "@/components/schedule"
import ResultsTables from "@/components/results-tables"
import GameSchedule from "@/components/game-schedule"
import HistoricalCharts from "@/components/historical-charts"
import ImportantNotices from "@/components/important-notices"
import Footer from "@/components/footer"
import { 
  LiveResultsSkeleton, 
  ScheduleSkeleton, 
  ResultsTablesSkeleton,
  GameScheduleSkeleton,
  HistoricalChartsSkeleton
} from "@/components/skeleton-loaders"

interface HomeData {
  todaysResults: any[]
  yesterdaysResults: any[]
  latestResults: any[]
  socialLinks: any[]
  settings: any
  schedules: any[]
  yearCharts: any[]
  gamesWithYears: any
  stats: any
}

export default function Home() {
  const [data, setData] = useState<HomeData | null>(null)
  const [loadingStates, setLoadingStates] = useState({
    latestResults: true,
    socialLinks: true,
    settings: true,
    schedules: true,
    yearCharts: true
  })
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    fetchDataInPriority()
  }, [])

  const handleRefresh = async () => {
    setRefreshing(true)
    // Reset all loading states
    setLoadingStates({
      latestResults: true,
      socialLinks: true,
      settings: true,
      schedules: true,
      yearCharts: true
    })
    await fetchDataInPriority()
    setRefreshing(false)
  }

  const fetchDataInPriority = async () => {
    // 1. Fetch latestResults first (highest priority)
    try {
      const resultsRes = await fetch('/api/latest-results')
      const resultsData = await resultsRes.json()
      if (resultsData.success) {
        setData(prev => ({
          todaysResults: resultsData.data.todaysResults,
          yesterdaysResults: resultsData.data.yesterdaysResults,
          latestResults: resultsData.data.latestResults,
          socialLinks: prev?.socialLinks || [],
          settings: prev?.settings || {},
          schedules: prev?.schedules || [],
          yearCharts: prev?.yearCharts || [],
          gamesWithYears: prev?.gamesWithYears || {},
          stats: prev?.stats || {}
        }))
      }
    } catch (error) {
      console.error('Error fetching latest results:', error)
    } finally {
      setLoadingStates(prev => ({ ...prev, latestResults: false }))
    }

    // 2. Fetch socialLinks second
    try {
      const socialRes = await fetch('/api/social')
      const socialData = await socialRes.json()
      if (socialData.success) {
        setData(prev => ({
          todaysResults: prev?.todaysResults || [],
          yesterdaysResults: prev?.yesterdaysResults || [],
          latestResults: prev?.latestResults || [],
          socialLinks: socialData.data,
          settings: prev?.settings || {},
          schedules: prev?.schedules || [],
          yearCharts: prev?.yearCharts || [],
          gamesWithYears: prev?.gamesWithYears || {},
          stats: prev?.stats || {}
        }))
      }
    } catch (error) {
      console.error('Error fetching social links:', error)
    } finally {
      setLoadingStates(prev => ({ ...prev, socialLinks: false }))
    }

    // 3. Fetch settings third
    try {
      const settingsRes = await fetch('/api/latest-settings')
      const settingsData = await settingsRes.json()
      if (settingsData.success) {
        setData(prev => ({
          todaysResults: prev?.todaysResults || [],
          yesterdaysResults: prev?.yesterdaysResults || [],
          latestResults: prev?.latestResults || [],
          socialLinks: prev?.socialLinks || [],
          settings: settingsData.data,
          schedules: prev?.schedules || [],
          yearCharts: prev?.yearCharts || [],
          gamesWithYears: prev?.gamesWithYears || {},
          stats: prev?.stats || {}
        }))
      }
    } catch (error) {
      console.error('Error fetching settings:', error)
    } finally {
      setLoadingStates(prev => ({ ...prev, settings: false }))
    }

    // 4. Fetch schedules fourth
    try {
      const schedulesRes = await fetch('/api/latest-schedules')
      const schedulesData = await schedulesRes.json()
      if (schedulesData.success) {
        setData(prev => ({
          todaysResults: prev?.todaysResults || [],
          yesterdaysResults: prev?.yesterdaysResults || [],
          latestResults: prev?.latestResults || [],
          socialLinks: prev?.socialLinks || [],
          settings: prev?.settings || {},
          schedules: schedulesData.data,
          yearCharts: prev?.yearCharts || [],
          gamesWithYears: prev?.gamesWithYears || {},
          stats: prev?.stats || {}
        }))
      }
    } catch (error) {
      console.error('Error fetching schedules:', error)
    } finally {
      setLoadingStates(prev => ({ ...prev, schedules: false }))
    }

    // 5. Fetch yearCharts last (lowest priority - largest data)
    try {
      const chartsRes = await fetch('/api/latest-yearcharts')
      const chartsData = await chartsRes.json()
      if (chartsData.success) {
        setData(prev => ({
          todaysResults: prev?.todaysResults || [],
          yesterdaysResults: prev?.yesterdaysResults || [],
          latestResults: prev?.latestResults || [],
          socialLinks: prev?.socialLinks || [],
          settings: prev?.settings || {},
          schedules: prev?.schedules || [],
          yearCharts: chartsData.data.yearCharts,
          gamesWithYears: chartsData.data.gamesWithYears,
          stats: prev?.stats || {}
        }))
      }
    } catch (error) {
      console.error('Error fetching year charts:', error)
    } finally {
      setLoadingStates(prev => ({ ...prev, yearCharts: false }))
    }
  }

  return (
    <div style={{ backgroundColor: "#ffffff", minHeight: "100vh" }}>
      <Header settings={data?.settings} />
      
      {/* Live Results - Show skeleton while loading */}
      {loadingStates.latestResults ? (
        <LiveResultsSkeleton />
      ) : (
        <LiveResults data={data} />
      )}

      {/* Schedule - Show skeleton while loading */}
      {loadingStates.schedules ? (
        <ScheduleSkeleton />
      ) : (
        <Schedule data={data} />
      )}

      {/* Results Tables - Show skeleton while loading */}
      {loadingStates.latestResults ? (
        <ResultsTablesSkeleton />
      ) : (
        <ResultsTables data={data} />
      )}

      {/* Game Schedule - Show skeleton while loading */}
      {loadingStates.schedules ? (
        <GameScheduleSkeleton />
      ) : (
        <GameSchedule data={data} />
      )}

      {/* Historical Charts - Show skeleton while loading (fetched last) */}
      {loadingStates.yearCharts ? (
        <HistoricalChartsSkeleton />
      ) : (
        <HistoricalCharts data={data} />
      )}

      <ImportantNotices settings={data?.settings} />
      <Footer settings={data?.settings} />

      {/* Refresh Button - Fixed Bottom Right */}
      <button
        onClick={handleRefresh}
        disabled={refreshing || Object.values(loadingStates).some(loading => loading)}
        style={{
          position: "fixed",
          bottom: "24px",
          right: "24px",
          backgroundColor: "#000",
          color: "#fff",
          border: "none",
          borderRadius: "8px",
          padding: "12px 20px",
          fontSize: "16px",
          fontWeight: "bold",
          cursor: refreshing || Object.values(loadingStates).some(loading => loading) ? "not-allowed" : "pointer",
          display: "flex",
          alignItems: "center",
          gap: "10px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
          zIndex: 1000,
          transition: "all 0.3s ease",
          opacity: refreshing || Object.values(loadingStates).some(loading => loading) ? 0.6 : 1,
        }}
        onMouseEnter={(e) => {
          if (!refreshing && !Object.values(loadingStates).some(loading => loading)) {
            e.currentTarget.style.transform = "scale(1.05)"
            e.currentTarget.style.boxShadow = "0 6px 16px rgba(0,0,0,0.4)"
          }
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)"
          e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.3)"
        }}
        title="Refresh Page Data"
      >
        <span>Refresh</span>
        <div
          className={refreshing ? "refresh-icon-spin" : ""}
          style={{
            width: "32px",
            height: "32px",
            backgroundColor: "#007BFF",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "18px",
            color: "#fff",
          }}
        >
          🔄
        </div>
      </button>

      {/* Add CSS for spin animation */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          .refresh-icon-spin {
            animation: spin 1s linear infinite;
          }
        `
      }} />
    </div>
  )
}
