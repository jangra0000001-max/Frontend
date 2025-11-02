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

  useEffect(() => {
    fetchDataInPriority()
  }, [])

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
    </div>
  )
}
