import { NextResponse } from 'next/server'
import { getDatabase, COLLECTIONS } from '@/lib/mongodb'

// GET /api/latest-settings - Get settings (priority fetch)
export async function GET() {
  try {
    const db = await getDatabase()
    
    const settings = await db.collection(COLLECTIONS.SETTINGS)
      .findOne({ type: 'general' })

    return NextResponse.json({ 
      success: true, 
      data: settings || {
        siteName: 'A7-SATTAKING',
        siteDescription: 'Official Satta King Results',
        companyTagline: '---मोती सट्टा कंपनी का No 1 खाईवाल---',
        contactEmail: 'admin@a7-sattaking.com',
        contactPhone: '+91-9876543210'
      }
    })
  } catch (error) {
    console.error('Error fetching settings:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch settings' },
      { status: 500 }
    )
  }
}
