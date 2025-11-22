import { config } from 'dotenv'
import { getDatabase, COLLECTIONS } from '../lib/mongodb'

config({ path: '.env.local' })

const TARGET_YEAR = 2025

type DailyResults = {
  date: string
  [game: string]: string
}

const novemberPart1: DailyResults[] = [
  {
    date: '01-11',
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
  },
  {
    date: '02-11',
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
  },
  {
    date: '03-11',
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
  },
  {
    date: '04-11',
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
  },
  {
    date: '05-11',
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
  },
  {
    date: '06-11',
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
  },
  {
    date: '07-11',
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
  },
  {
    date: '08-11',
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
  },
  {
    date: '09-11',
    'SADAR BAZAR': '--',
    GWALIOR: '--',
    'DELHI BAZAR': '--',
    'DELHI MATKA': '--',
    'SHRI GANESH': '--',
    AGRA: '--',
    FARIDABAD: '--',
    ALWAR: '--',
    GAZIYABAD: '--',
    DWARKA: '--',
    GALI: '--',
    DISAWER: '--',
  },
]

const novemberPart2: DailyResults[] = [
  {
    date: '01-11',
    'DEHRADUN CITY': '21',
    'KAROL BAGH': '95',
    DAMAN: '--',
    'NEW GANGA': '60',
    'DELHI DARBAR': '02',
    'MANDI BAZAR': '37',
    'HR SATTA': '48',
    'DELHI SUPER': '01',
    'RAJ SHREE': '83',
    'DIAMOND SATTA': '91',
  },
  {
    date: '02-11',
    'DEHRADUN CITY': '44',
    'KAROL BAGH': '20',
    DAMAN: '69',
    'NEW GANGA': '59',
    'DELHI DARBAR': '52',
    'MANDI BAZAR': '93',
    'HR SATTA': '18',
    'DELHI SUPER': '87',
    'RAJ SHREE': '88',
    'DIAMOND SATTA': '30',
  },
  {
    date: '03-11',
    'DEHRADUN CITY': '15',
    'KAROL BAGH': '59',
    DAMAN: '60',
    'NEW GANGA': '13',
    'DELHI DARBAR': '64',
    'MANDI BAZAR': '51',
    'HR SATTA': '65',
    'DELHI SUPER': '16',
    'RAJ SHREE': '17',
    'DIAMOND SATTA': '30',
  },
  {
    date: '04-11',
    'DEHRADUN CITY': '85',
    'KAROL BAGH': '77',
    DAMAN: '69',
    'NEW GANGA': '30',
    'DELHI DARBAR': '21',
    'MANDI BAZAR': '40',
    'HR SATTA': '77',
    'DELHI SUPER': '60',
    'RAJ SHREE': '69',
    'DIAMOND SATTA': '99',
  },
  {
    date: '05-11',
    'DEHRADUN CITY': '13',
    'KAROL BAGH': '25',
    DAMAN: '11',
    'NEW GANGA': '78',
    'DELHI DARBAR': '73',
    'MANDI BAZAR': '03',
    'HR SATTA': '77',
    'DELHI SUPER': '57',
    'RAJ SHREE': '63',
    'DIAMOND SATTA': '51',
  },
  {
    date: '06-11',
    'DEHRADUN CITY': '10',
    'KAROL BAGH': '74',
    DAMAN: '26',
    'NEW GANGA': '77',
    'DELHI DARBAR': '41',
    'MANDI BAZAR': '66',
    'HR SATTA': '28',
    'DELHI SUPER': '69',
    'RAJ SHREE': '43',
    'DIAMOND SATTA': '91',
  },
  {
    date: '07-11',
    'DEHRADUN CITY': '83',
    'KAROL BAGH': '36',
    DAMAN: '18',
    'NEW GANGA': '58',
    'DELHI DARBAR': '36',
    'MANDI BAZAR': '71',
    'HR SATTA': '73',
    'DELHI SUPER': '27',
    'RAJ SHREE': '84',
    'DIAMOND SATTA': '46',
  },
  {
    date: '08-11',
    'DEHRADUN CITY': '22',
    'KAROL BAGH': '04',
    DAMAN: '24',
    'NEW GANGA': '90',
    'DELHI DARBAR': '03',
    'MANDI BAZAR': '53',
    'HR SATTA': '91',
    'DELHI SUPER': '34',
    'RAJ SHREE': '93',
    'DIAMOND SATTA': '26',
  },
  {
    date: '09-11',
    'DEHRADUN CITY': '--',
    'KAROL BAGH': '--',
    DAMAN: '--',
    'NEW GANGA': '--',
    'DELHI DARBAR': '--',
    'MANDI BAZAR': '--',
    'HR SATTA': '--',
    'DELHI SUPER': '--',
    'RAJ SHREE': '--',
    'DIAMOND SATTA': '--',
  },
]

const mergeDailyResults = (...collections: DailyResults[][]): DailyResults[] => {
  const mergedByDate = new Map<string, DailyResults>()

  collections.flat().forEach((entry) => {
    const existing = mergedByDate.get(entry.date)
    if (existing) {
      mergedByDate.set(entry.date, { ...existing, ...entry })
    } else {
      mergedByDate.set(entry.date, { ...entry })
    }
  })

  return Array.from(mergedByDate.entries())
    .map(([_, value]) => value)
    .sort((a, b) => {
      const [dayA] = a.date.split('-').map(Number)
      const [dayB] = b.date.split('-').map(Number)
      return (dayA ?? 0) - (dayB ?? 0)
    })
}

const novemberResults = mergeDailyResults(novemberPart1, novemberPart2)

const toDisplayDate = (day: string, month: string, year: number) =>
  `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`

const toIsoDate = (day: string, month: string, year: number) =>
  `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`

const toCreatedDate = (isoDate: string) => new Date(`${isoDate}T00:00:00.000+05:30`)

async function seedNovemberResults() {
  const db = await getDatabase()
  const resultsCollection = db.collection(COLLECTIONS.RESULTS)

  const allGames = Array.from(
    new Set(
      novemberResults.flatMap((entry) =>
        Object.keys(entry).filter((key) => key !== 'date')
      )
    )
  )

  const latestResultsMap = new Map<string, string>()

  await Promise.all(
    allGames.map(async (game) => {
      const latest = await resultsCollection
        .find({ game })
        .sort({ createdAt: -1 })
        .limit(1)
        .next()

      if (latest && latest.todayResult && latest.todayResult !== 'WAITING...') {
        latestResultsMap.set(game, latest.todayResult)
      }
    })
  )

  for (const entry of novemberResults) {
    const [day, month] = entry.date.split('-')
    if (!day || !month) {
      console.warn(`⚠️ Skipping malformed date entry: ${entry.date}`)
      continue
    }

    const isoDate = toIsoDate(day, month, TARGET_YEAR)
    const displayDate = toDisplayDate(day, month, TARGET_YEAR)
    const createdAt = toCreatedDate(isoDate)

    for (const [game, todayRaw] of Object.entries(entry)) {
      if (game === 'date') continue

      const todayResult = todayRaw.trim() === '--' ? 'WAITING...' : todayRaw.trim()
      const yesterdayResult = latestResultsMap.get(game) ?? 'N/A'
      const status = todayResult === 'WAITING...' ? 'Pending' : 'Published'

      await resultsCollection.updateOne(
        { game, date: displayDate },
        {
          $set: {
            game,
            yesterdayResult,
            todayResult,
            time: 'N/A',
            date: displayDate,
            status,
            updatedAt: new Date(),
          },
          $setOnInsert: {
            createdAt,
          },
        },
        { upsert: true }
      )

      if (todayResult !== 'WAITING...') {
        latestResultsMap.set(game, todayResult)
      }
    }
  }

  console.log('✅ November 2025 results seeded successfully.')
}

seedNovemberResults()
  .then(() => {
    console.log('🎉 Done!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('❌ Failed to seed November results:', error)
    process.exit(1)
  })

