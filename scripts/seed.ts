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

    // Create November 2024 daily results from provided chart
    const rawResultsByDate: Array<{
      date: string
      games: Record<string, string>
    }> = [
      {
        date: '2024-11-01',
        games: {
          'SADAR BAZAR': '49',
          GWALIOR: '21',
          'DELHI BAZAR': '88',
          'DELHI MATKA': '67',
          'SHRI GANESH': '54',
          AGRA: '74',
          FARIDABAD: '26',
          ALWAR: '34',
          GAZIYABAD: '89',
          DWARKA: '07',
          GALI: '40',
          DISAWER: '--',
          'NEW GANGA': '60',
          'DELHI DARBAR': '02',
          'MANDI BAZAR': '37',
          'HR SATTA': '48',
          'DELHI SUPER': '01',
          'RAJ SHREE': '83',
          'DIAMOND SATTA': '91',
        },
      },
      {
        date: '2024-11-02',
        games: {
          'SADAR BAZAR': '68',
          GWALIOR: '87',
          'DELHI BAZAR': '91',
          'DELHI MATKA': '90',
          'SHRI GANESH': '30',
          AGRA: '67',
          FARIDABAD: '08',
          ALWAR: '05',
          GAZIYABAD: '69',
          DWARKA: '41',
          GALI: '75',
          DISAWER: '37',
          'NEW GANGA': '59',
          'DELHI DARBAR': '52',
          'MANDI BAZAR': '93',
          'HR SATTA': '18',
          'DELHI SUPER': '87',
          'RAJ SHREE': '88',
          'DIAMOND SATTA': '30',
        },
      },
      {
        date: '2024-11-03',
        games: {
          'SADAR BAZAR': '24',
          GWALIOR: '33',
          'DELHI BAZAR': '87',
          'DELHI MATKA': '83',
          'SHRI GANESH': '30',
          AGRA: '63',
          FARIDABAD: '28',
          ALWAR: '87',
          GAZIYABAD: '35',
          DWARKA: '70',
          GALI: '07',
          DISAWER: '89',
          'NEW GANGA': '13',
          'DELHI DARBAR': '64',
          'MANDI BAZAR': '51',
          'HR SATTA': '65',
          'DELHI SUPER': '16',
          'RAJ SHREE': '17',
          'DIAMOND SATTA': '30',
        },
      },
      {
        date: '2024-11-04',
        games: {
          'SADAR BAZAR': '98',
          GWALIOR: '50',
          'DELHI BAZAR': '57',
          'DELHI MATKA': '58',
          'SHRI GANESH': '76',
          AGRA: '93',
          FARIDABAD: '74',
          ALWAR: '98',
          GAZIYABAD: '20',
          DWARKA: '89',
          GALI: '79',
          DISAWER: '29',
          'NEW GANGA': '30',
          'DELHI DARBAR': '21',
          'MANDI BAZAR': '40',
          'HR SATTA': '77',
          'DELHI SUPER': '60',
          'RAJ SHREE': '69',
          'DIAMOND SATTA': '99',
        },
      },
      {
        date: '2024-11-05',
        games: {
          'SADAR BAZAR': '67',
          GWALIOR: '51',
          'DELHI BAZAR': '94',
          'DELHI MATKA': '94',
          'SHRI GANESH': '02',
          AGRA: '10',
          FARIDABAD: '02',
          ALWAR: '82',
          GAZIYABAD: '92',
          DWARKA: '41',
          GALI: '80',
          DISAWER: '92',
          'NEW GANGA': '78',
          'DELHI DARBAR': '73',
          'MANDI BAZAR': '03',
          'HR SATTA': '77',
          'DELHI SUPER': '57',
          'RAJ SHREE': '63',
          'DIAMOND SATTA': '51',
        },
      },
      {
        date: '2024-11-06',
        games: {
          'SADAR BAZAR': '84',
          GWALIOR: '04',
          'DELHI BAZAR': '16',
          'DELHI MATKA': '75',
          'SHRI GANESH': '73',
          AGRA: '92',
          FARIDABAD: '60',
          ALWAR: '42',
          GAZIYABAD: '06',
          DWARKA: '34',
          GALI: '73',
          DISAWER: '68',
          'NEW GANGA': '77',
          'DELHI DARBAR': '41',
          'MANDI BAZAR': '66',
          'HR SATTA': '28',
          'DELHI SUPER': '69',
          'RAJ SHREE': '43',
          'DIAMOND SATTA': '91',
        },
      },
      {
        date: '2024-11-07',
        games: {
          'SADAR BAZAR': '68',
          GWALIOR: '79',
          'DELHI BAZAR': '53',
          'DELHI MATKA': '51',
          'SHRI GANESH': '76',
          AGRA: '16',
          FARIDABAD: '05',
          ALWAR: '71',
          GAZIYABAD: '08',
          DWARKA: '06',
          GALI: '19',
          DISAWER: '94',
          'NEW GANGA': '58',
          'DELHI DARBAR': '36',
          'MANDI BAZAR': '71',
          'HR SATTA': '73',
          'DELHI SUPER': '27',
          'RAJ SHREE': '84',
          'DIAMOND SATTA': '46',
        },
      },
      {
        date: '2024-11-08',
        games: {
          'SADAR BAZAR': '52',
          GWALIOR: '74',
          'DELHI BAZAR': '07',
          'DELHI MATKA': '95',
          'SHRI GANESH': '62',
          AGRA: '32',
          FARIDABAD: '17',
          ALWAR: '47',
          GAZIYABAD: '79',
          DWARKA: '71',
          GALI: '53',
          DISAWER: '85',
          'NEW GANGA': '90',
          'DELHI DARBAR': '03',
          'MANDI BAZAR': '53',
          'HR SATTA': '91',
          'DELHI SUPER': '34',
          'RAJ SHREE': '93',
          'DIAMOND SATTA': '26',
        },
      },
    ]

    const lastResults = new Map<string, string>()
    const seededResults = rawResultsByDate.flatMap(({ date, games }) => {
      const entryDate = new Date(`${date}T00:00:00Z`)

      return Object.entries(games).map(([game, todayResultRaw]) => {
        const todayResult = todayResultRaw.trim()
        const yesterdayResult = lastResults.get(game) ?? '--'
        const status = todayResult === '--' ? 'Pending' : 'Published'

        if (todayResult !== '--') {
          lastResults.set(game, todayResult)
        }

        return {
          game,
          yesterdayResult,
          todayResult,
          time: 'N/A',
          date,
          status,
          createdAt: entryDate,
          updatedAt: entryDate,
        }
      })
    })

    // Clear existing results and create fresh data
    await db.collection(COLLECTIONS.RESULTS).deleteMany({})
    await db.collection(COLLECTIONS.RESULTS).insertMany(seededResults)
    console.log('✅ November 2024 results created successfully')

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
