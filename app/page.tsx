"use client"
import { useState, useEffect, useRef } from 'react'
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
    schedules: false,
    yearCharts: false
  })
  const [refreshing, setRefreshing] = useState(false)

  const fetchedFlags = useRef({
    schedules: false,
    resultsTables: false,
    gameSchedule: false,
    historicalCharts: false
  })

  const scheduleRef = useRef<HTMLDivElement>(null)
  const resultsTablesRef = useRef<HTMLDivElement>(null)
  const gameScheduleRef = useRef<HTMLDivElement>(null)
  const historicalChartsRef = useRef<HTMLDivElement>(null)

  const fetchSchedules = async () => {
    setLoadingStates(prev => ({ ...prev, schedules: true }))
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
  }

  const fetchYearCharts = async () => {
    setLoadingStates(prev => ({ ...prev, yearCharts: true }))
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
          yearCharts: [],
          gamesWithYears: chartsData.data.gamesWithYears || {},
          stats: prev?.stats || {}
        }))
      }
    } catch (error) {
      console.error('Error fetching games with years:', error)
    } finally {
      setLoadingStates(prev => ({ ...prev, yearCharts: false }))
    }
  }

  useEffect(() => {
    fetchEssentialData()
  }, [])

  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: '200px',
      threshold: 0.1
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const targetId = entry.target.getAttribute('data-section-id')
          
          if (targetId === 'schedules' && !fetchedFlags.current.schedules) {
            fetchedFlags.current.schedules = true
            fetchSchedules()
          } else if (targetId === 'resultsTables' && !fetchedFlags.current.resultsTables) {
            fetchedFlags.current.resultsTables = true
            // Results tables data already loaded, no API call needed
            setLoadingStates(prev => ({ ...prev, latestResults: false }))
          } else if (targetId === 'gameSchedule' && !fetchedFlags.current.gameSchedule) {
            fetchedFlags.current.gameSchedule = true
            if (!fetchedFlags.current.schedules) {
              fetchedFlags.current.schedules = true
              fetchSchedules()
            }
          } else if (targetId === 'historicalCharts' && !fetchedFlags.current.historicalCharts) {
            fetchedFlags.current.historicalCharts = true
            fetchYearCharts()
          }
        }
      })
    }, observerOptions)

    const timeoutId = setTimeout(() => {
      if (scheduleRef.current) observer.observe(scheduleRef.current)
      if (resultsTablesRef.current) observer.observe(resultsTablesRef.current)
      if (gameScheduleRef.current) observer.observe(gameScheduleRef.current)
      if (historicalChartsRef.current) observer.observe(historicalChartsRef.current)
    }, 100)

    return () => {
      clearTimeout(timeoutId)
      observer.disconnect()
    }
    // Only run once on mount - don't re-run when data changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const fetchEssentialData = async () => {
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
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    fetchedFlags.current = {
      schedules: false,
      resultsTables: false,
      gameSchedule: false,
      historicalCharts: false
    }
    setLoadingStates({
      latestResults: true,
      socialLinks: true,
      settings: true,
      schedules: false,
      yearCharts: false
    })
    await fetchEssentialData()
    setRefreshing(false)
  }

  return (
    <div style={{ backgroundColor: "#ffffff", minHeight: "100vh" }}>
      <Header settings={data?.settings} />
      {loadingStates.latestResults ? (
        <LiveResultsSkeleton />
      ) : (
        <LiveResults data={data} />
      )}

      <div ref={scheduleRef} data-section-id="schedules">
      {loadingStates.schedules ? (
        <ScheduleSkeleton />
      ) : (
          <Schedule data={{ ...data, settings: data?.settings }} />
      )}
      </div>

      <div ref={resultsTablesRef} data-section-id="resultsTables">
        {loadingStates.latestResults && !data?.todaysResults ? (
        <ResultsTablesSkeleton />
      ) : (
        <ResultsTables data={data} />
      )}
      </div>

      <div ref={gameScheduleRef} data-section-id="gameSchedule">
      {loadingStates.schedules ? (
        <GameScheduleSkeleton />
      ) : (
        <GameSchedule data={data} />
      )}
      </div>

      <div ref={historicalChartsRef} data-section-id="historicalCharts">
      {loadingStates.yearCharts ? (
        <HistoricalChartsSkeleton />
      ) : (
        <HistoricalCharts data={data} />
      )}
      </div>

      <ImportantNotices settings={data?.settings} />
      <Footer settings={data?.settings} />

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
