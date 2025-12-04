import { NextRequest, NextResponse } from 'next/server'
import { getDatabase, COLLECTIONS } from '@/lib/mongodb'

// GET /api/games - Get all games
export async function GET() {
  try {
    const db = await getDatabase()
    const games = await db.collection(COLLECTIONS.GAMES)
      .find({})
      .sort({ name: 1 })
      .toArray()

    // If no games exist, create default games
    if (games.length === 0) {
      const defaultGames = [
        "SADAR BAZAR", "GWALIOR", "DELHI MATKA", "SHRI GANESH", "AGRA", 
        "FARIDABAD", "ALWAR", "GAZIABAD", "DWARKA", "GALI", "DISAWAR", 
        "GHAZIABAD", "DELHI BAZAAR", "TAJ", "NEW DELHI"
      ]

      const gameDocuments = defaultGames.map(name => ({
        name,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }))

      await db.collection(COLLECTIONS.GAMES).insertMany(gameDocuments)
      
      // Fetch again after creating defaults
      const allGames = await db.collection(COLLECTIONS.GAMES)
        .find({})
        .sort({ name: 1 })
        .toArray()

      // Fetch game times and create a map
      const gameTimes = await db.collection(COLLECTIONS.GAME_TIMES)
        .find({})
        .toArray()
      const timesMap = new Map<string, string>()
      gameTimes.forEach((gt: any) => {
        timesMap.set(gt.game, gt.time)
      })

      return NextResponse.json({ 
        success: true, 
        data: allGames.map(g => ({
          _id: g._id.toString(),
          name: g.name,
          time: timesMap.get(g.name) || null
        }))
      })
    }

    // Fetch game times and create a map
    const gameTimes = await db.collection(COLLECTIONS.GAME_TIMES)
      .find({})
      .toArray()
    const timesMap = new Map<string, string>()
    gameTimes.forEach((gt: any) => {
      timesMap.set(gt.game, gt.time)
    })

    // Return games with _id and time
    const activeGames = games.filter(g => g.isActive)
    return NextResponse.json({ 
      success: true, 
      data: activeGames.map(g => ({
        _id: g._id.toString(),
        name: g.name,
        time: timesMap.get(g.name) || null
      }))
    })
  } catch (error) {
    console.error('Error fetching games:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch games' },
      { status: 500 }
    )
  }
}

// POST /api/games - Create new game
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name } = body

    if (!name || name.trim() === '') {
      return NextResponse.json(
        { success: false, error: 'Game name is required' },
        { status: 400 }
      )
    }

    const db = await getDatabase()
    
    // Check if game already exists
    const existingGame = await db.collection(COLLECTIONS.GAMES)
      .findOne({ name: name.toUpperCase().trim() })

    if (existingGame) {
      // If exists but inactive, make it active
      if (!existingGame.isActive) {
        await db.collection(COLLECTIONS.GAMES).updateOne(
          { _id: existingGame._id },
          { $set: { isActive: true, updatedAt: new Date() } }
        )
        return NextResponse.json({
          success: true,
          message: 'Game reactivated successfully',
          data: name.toUpperCase().trim()
        })
      }
      return NextResponse.json(
        { success: false, error: 'Game already exists' },
        { status: 400 }
      )
    }

    const newGame = {
      name: name.toUpperCase().trim(),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection(COLLECTIONS.GAMES).insertOne(newGame)

    return NextResponse.json({
      success: true,
      message: 'Game created successfully',
      data: newGame.name
    })
  } catch (error) {
    console.error('Error creating game:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create game' },
      { status: 500 }
    )
  }
}

