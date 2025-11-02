import { config } from 'dotenv'
import { getDatabase, COLLECTIONS } from '../lib/mongodb'
import bcrypt from 'bcryptjs'

// Load environment variables
config({ path: '.env.local' })

async function seedDatabase() {
  try {
    const db = await getDatabase()
    
    // Create admin user
    const hashedPassword = await bcrypt.hash('admin123', 10)
    const adminUser = {
      username: 'admin',
      password: hashedPassword,
      role: 'admin',
      isActive: true,
      createdAt: new Date(),
      lastLogin: null,
    }

    // Check if admin user already exists
    const existingAdmin = await db.collection(COLLECTIONS.USERS)
      .findOne({ username: 'admin' })

    if (!existingAdmin) {
      await db.collection(COLLECTIONS.USERS).insertOne(adminUser)
      console.log('✅ Admin user created successfully')
    } else {
      console.log('ℹ️ Admin user already exists')
    }

    // Create default settings
    const defaultSettings = {
      type: 'general',
      siteName: 'Satta King',
      siteDescription: 'Official Satta King Results - Get Latest Results and Charts',
      contactEmail: 'admin@sattaking.com',
      contactPhone: '+91-9876543210',
      maintenanceMode: false,
      allowRegistration: true,
      maxResultsPerPage: 50,
      timezone: 'Asia/Kolkata',
      currency: 'INR',
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const existingSettings = await db.collection(COLLECTIONS.SETTINGS)
      .findOne({ type: 'general' })

    if (!existingSettings) {
      await db.collection(COLLECTIONS.SETTINGS).insertOne(defaultSettings)
      console.log('✅ Default settings created successfully')
    } else {
      console.log('ℹ️ Settings already exist')
    }

    // Create sample results
    const sampleResults = [
      {
        game: "SADAR BAZAR",
        yesterdayResult: "78",
        todayResult: "78",
        time: "1:40 PM",
        date: "27/07/2025",
        status: "Published",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        game: "GWALIOR",
        yesterdayResult: "20",
        todayResult: "38",
        time: "2:40 PM",
        date: "27/07/2025",
        status: "Published",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        game: "DELHI MATKA",
        yesterdayResult: "31",
        todayResult: "21",
        time: "3:40 PM",
        date: "27/07/2025",
        status: "Published",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]

    // Clear existing results and create fresh data
    await db.collection(COLLECTIONS.RESULTS).deleteMany({})
    await db.collection(COLLECTIONS.RESULTS).insertMany(sampleResults)
    console.log('✅ Fresh results created successfully')

    // Create sample social links
    const sampleSocialLinks = [
      {
        platform: "WhatsApp",
        name: "Official WhatsApp Group",
        link: "https://wa.me/919876543210",
        description: "Join our official WhatsApp group for live updates and results",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        platform: "Telegram",
        name: "Satta King Channel",
        link: "https://t.me/sattakingofficial",
        description: "Get instant notifications and results on Telegram",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]

    const existingSocialLinks = await db.collection(COLLECTIONS.SOCIAL_LINKS).countDocuments()
    if (existingSocialLinks === 0) {
      await db.collection(COLLECTIONS.SOCIAL_LINKS).insertMany(sampleSocialLinks)
      console.log('✅ Sample social links created successfully')
    } else {
      console.log('ℹ️ Social links already exist')
    }

    // Create sample schedules
    const sampleSchedules = [
      {
        game: "SADAR BAZAR",
        time: "1:40 PM",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        game: "GWALIOR",
        time: "2:40 PM",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        game: "DELHI MATKA",
        time: "3:40 PM",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]

    const existingSchedules = await db.collection(COLLECTIONS.SCHEDULES).countDocuments()
    if (existingSchedules === 0) {
      await db.collection(COLLECTIONS.SCHEDULES).insertMany(sampleSchedules)
      console.log('✅ Sample schedules created successfully')
    } else {
      console.log('ℹ️ Schedules already exist')
    }

    // Create sample year chart data
    const games = ['gaziyabad', 'gali', 'disawer', 'faridabad', 'delhi-bazar', 'shri-ganesh']
    const years = ['2025', '2024', '2023']
    
    const sampleYearCharts = []
    
    games.forEach(game => {
      years.forEach(year => {
        sampleYearCharts.push({
          game,
          year,
          chartData: Array.from({ length: 31 }, (_, i) => {
            const row = []
            row.push(i + 1 < 10 ? `0${i + 1}` : `${i + 1}`)
            for (let j = 0; j < 12; j++) {
              if (Math.random() < 0.6) {
                row.push(Math.floor(Math.random() * 100).toString().padStart(2, "0"))
              } else {
                row.push("-")
              }
            }
            return row
          }),
          createdAt: new Date(),
          updatedAt: new Date(),
        })
      })
    })

    // Clear existing year charts and create fresh data
    await db.collection(COLLECTIONS.YEAR_CHARTS).deleteMany({})
    await db.collection(COLLECTIONS.YEAR_CHARTS).insertMany(sampleYearCharts)
    console.log('✅ Fresh year charts created successfully')

    console.log('🎉 Database seeding completed successfully!')
    console.log('📝 Admin credentials:')
    console.log('   Username: admin')
    console.log('   Password: admin123')
    console.log('📊 Test year chart:')
    console.log('   URL: http://localhost:3000/yearchart/gaziyabad-2025')

  } catch (error) {
    console.error('❌ Error seeding database:', error)
    process.exit(1)
  }
}

// Run the seed function
seedDatabase()
