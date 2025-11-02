import { NextRequest, NextResponse } from 'next/server'
import { getDatabase, COLLECTIONS } from '@/lib/mongodb'

export async function GET(request: NextRequest) {
  try {
    const db = await getDatabase()

    // Fetch all data needed for home page
    const [
      todaysResults,
      yesterdaysResults,
      socialLinks,
      settings,
      schedules,
      yearCharts
    ] = await Promise.all([
      // Today's results
      db.collection(COLLECTIONS.RESULTS)
        .find({ 
          date: new Date().toLocaleDateString('en-GB'),
          status: 'Published' 
        })
        .sort({ time: 1 })
        .toArray(),
      
      // Yesterday's results
      db.collection(COLLECTIONS.RESULTS)
        .find({ 
          date: new Date(Date.now() - 24 * 60 * 60 * 1000).toLocaleDateString('en-GB'),
          status: 'Published' 
        })
        .sort({ time: 1 })
        .toArray(),
      
      // Social links
      db.collection(COLLECTIONS.SOCIAL_LINKS)
        .find({ isActive: true })
        .sort({ createdAt: 1 })
        .toArray(),
      
      // Settings
      db.collection(COLLECTIONS.SETTINGS)
        .findOne({ type: 'general' }),
      
      // Schedules
      db.collection(COLLECTIONS.SCHEDULES)
        .find({ isActive: true })
        .sort({ time: 1 })
        .toArray(),
      
      // Year charts for historical data
      db.collection(COLLECTIONS.YEAR_CHARTS)
        .find({})
        .sort({ game: 1, year: -1 })
        .toArray()
    ])

    // Calculate stats
    const stats = {
      todaysCount: todaysResults.length,
      yesterdaysCount: yesterdaysResults.length,
      totalResults: todaysResults.length + yesterdaysResults.length,
      activeSocialLinks: socialLinks.length,
      availableGames: [...new Set(todaysResults.map(r => r.game))].length,
      totalSchedules: schedules.length,
      totalYearCharts: yearCharts.length
    }

    // Get unique games and years for charts
    const gamesWithYears = yearCharts.reduce((acc: any, chart: any) => {
      if (!acc[chart.game]) {
        acc[chart.game] = []
      }
      if (!acc[chart.game].includes(chart.year)) {
        acc[chart.game].push(chart.year)
      }
      return acc
    }, {})

    // Get latest results (most recent)
    const latestResults = await db.collection(COLLECTIONS.RESULTS)
      .find({ status: 'Published' })
      .sort({ createdAt: -1 })
      .limit(10)
      .toArray()

    const homeData = {
      todaysResults,
      yesterdaysResults,
      latestResults,
      socialLinks,
      settings: settings || {
        siteName: 'A7-SATTAKING',
        siteDescription: '---मोती सट्टा कंपनी का No 1 खाईवाल---',
        contactEmail: 'admin@a7-sattaking.com',
        contactPhone: '+91-9876543210'
      },
      schedules,
      yearCharts,
      gamesWithYears,
      stats
    }

    return NextResponse.json({
      success: true,
      data: homeData
    })

  } catch (error) {
    console.error('Error fetching home data:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch home data'
    }, { status: 500 })
  }
}