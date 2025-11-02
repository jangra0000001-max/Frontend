import { NextRequest, NextResponse } from 'next/server'
import { getDatabase, COLLECTIONS } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

// GET /api/social/[id] - Get single social link
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const db = await getDatabase()
    const socialLink = await db.collection(COLLECTIONS.SOCIAL_LINKS)
      .findOne({ _id: new ObjectId(params.id) })

    if (!socialLink) {
      return NextResponse.json(
        { success: false, error: 'Social link not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: socialLink })
  } catch (error) {
    console.error('Error fetching social link:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch social link' },
      { status: 500 }
    )
  }
}

// PUT /api/social/[id] - Update social link
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
    
    const updateData = {
      platform,
      name,
      link,
      description,
      isActive: isActive !== undefined ? isActive : true,
      updatedAt: new Date(),
    }

    const result = await db.collection(COLLECTIONS.SOCIAL_LINKS)
      .updateOne(
        { _id: new ObjectId(params.id) },
        { $set: updateData }
      )

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Social link not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Social link updated successfully'
    })
  } catch (error) {
    console.error('Error updating social link:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update social link' },
      { status: 500 }
    )
  }
}

// DELETE /api/social/[id] - Delete social link
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const db = await getDatabase()
    const result = await db.collection(COLLECTIONS.SOCIAL_LINKS)
      .deleteOne({ _id: new ObjectId(params.id) })

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Social link not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Social link deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting social link:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete social link' },
      { status: 500 }
    )
  }
}

// PATCH /api/social/[id] - Toggle status
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const db = await getDatabase()
    
    // Get current status
    const currentLink = await db.collection(COLLECTIONS.SOCIAL_LINKS)
      .findOne({ _id: new ObjectId(params.id) })

    if (!currentLink) {
      return NextResponse.json(
        { success: false, error: 'Social link not found' },
        { status: 404 }
      )
    }

    // Toggle status
    const newStatus = !currentLink.isActive
    
    const result = await db.collection(COLLECTIONS.SOCIAL_LINKS)
      .updateOne(
        { _id: new ObjectId(params.id) },
        { 
          $set: { 
            isActive: newStatus,
            updatedAt: new Date()
          } 
        }
      )

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Social link not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: `Social link ${newStatus ? 'activated' : 'deactivated'} successfully`,
      data: { isActive: newStatus }
    })
  } catch (error) {
    console.error('Error toggling social link status:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to toggle status' },
      { status: 500 }
    )
  }
}
