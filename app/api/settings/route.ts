import { NextRequest, NextResponse } from 'next/server'
import { getDatabase, COLLECTIONS } from '@/lib/mongodb'

export async function GET() {
  try {
    const db = await getDatabase()
    const settings = await db.collection(COLLECTIONS.SETTINGS)
      .findOne({ type: 'general' })

    if (!settings) {
      // Return default settings if none exist
      const defaultSettings = {
        siteName: 'Satta King',
        siteDescription: 'Official Satta King Results',
        companyTagline: '---मोती सट्टा कंपनी का No 1 खाईवाल---',
        contactEmail: 'admin@sattaking.com',
        contactPhone: '+91-9876543210',
        maintenanceMode: false,
        allowRegistration: true,
        maxResultsPerPage: 50,
        minBetAmount: '10',
        maxBetAmount: '10000',
        timezone: 'Asia/Kolkata',
        currency: 'INR',
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const result = await db.collection(COLLECTIONS.SETTINGS).insertOne({
        type: 'general',
        ...defaultSettings,
      })

      return NextResponse.json({ 
        success: true, 
        data: { ...defaultSettings, _id: result.insertedId } 
      })
    }

    return NextResponse.json({ success: true, data: settings })
  } catch (error) {
    console.error('Error fetching settings:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch settings' },
      { status: 500 }
    )
  }
}

// PUT /api/settings - Update settings
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      siteName,
      siteDescription,
      companyTagline,
      contactEmail,
      contactPhone,
      maintenanceMode,
      allowRegistration,
      maxResultsPerPage,
      minBetAmount,
      maxBetAmount,
      timezone,
      currency,
    } = body

    // Validation
    if (!siteName || !siteDescription || !contactEmail) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(contactEmail)) {
      return NextResponse.json(
        { success: false, error: 'Invalid email format' },
        { status: 400 }
      )
    }

    const db = await getDatabase()
    
    const updateData = {
      siteName,
      siteDescription,
      companyTagline: companyTagline || '---मोती सट्टा कंपनी का No 1 खाईवाल---',
      contactEmail,
      contactPhone: contactPhone || '',
      maintenanceMode: maintenanceMode !== undefined ? maintenanceMode : false,
      allowRegistration: allowRegistration !== undefined ? allowRegistration : true,
      maxResultsPerPage: maxResultsPerPage || 50,
      minBetAmount: minBetAmount || '10',
      maxBetAmount: maxBetAmount || '10000',
      timezone: timezone || 'Asia/Kolkata',
      currency: currency || 'INR',
      updatedAt: new Date(),
    }

    const result = await db.collection(COLLECTIONS.SETTINGS)
      .updateOne(
        { type: 'general' },
        { $set: updateData },
        { upsert: true }
      )

    return NextResponse.json({
      success: true,
      message: 'Settings updated successfully'
    })
  } catch (error) {
    console.error('Error updating settings:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update settings' },
      { status: 500 }
    )
  }
}
