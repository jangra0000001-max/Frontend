import { NextRequest, NextResponse } from 'next/server'
import { getDatabase, COLLECTIONS } from '@/lib/mongodb'

// GET /api/social - Get all social links
export async function GET() {
  try {
    const db = await getDatabase()
    const socialLinks = await db.collection(COLLECTIONS.SOCIAL_LINKS)
      .find({})
      .sort({ createdAt: -1 })
      .toArray()

    return NextResponse.json({ success: true, data: socialLinks })
  } catch (error) {
    console.error('Error fetching social links:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch social links' },
      { status: 500 }
    )
  }
}

// POST /api/social - Create new social link
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { platform, name, link, description, isActive } = body

    // Validation
    if (!platform || !name || !link || !description) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // URL validation
    try {
      new URL(link)
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid URL format' },
        { status: 400 }
      )
    }

    const db = await getDatabase()
    
    const newSocialLink = {
      platform,
      name,
      link,
      description,
      isActive: isActive !== undefined ? isActive : true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection(COLLECTIONS.SOCIAL_LINKS).insertOne(newSocialLink)

    return NextResponse.json({
      success: true,
      data: { ...newSocialLink, _id: result.insertedId },
      message: 'Social link created successfully'
    })
  } catch (error) {
    console.error('Error creating social link:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create social link' },
      { status: 500 }
    )
  }
}
