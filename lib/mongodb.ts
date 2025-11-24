import { MongoClient, Db } from 'mongodb'
import { config } from 'dotenv'

// Load environment variables
config({ path: '.env.local' })


const uri = process.env.MONGODB_URI || "mongodb+srv://amitsuthar316_db_user:kb6abXDE4BNtTt0g@siteproject.hu5usoj.mongodb.net/satta_king"
const options = {}

let client: MongoClient
let clientPromise: Promise<MongoClient>

if (process.env.NODE_ENV === 'development') {
  // In development mode, use a global variable so that the value
  // is preserved across module reloads caused by HMR (Hot Module Replacement).
  let globalWithMongo = global as typeof globalThis & {
    _mongoClientPromise?: Promise<MongoClient>
  }

  if (!globalWithMongo._mongoClientPromise) {
    client = new MongoClient(uri, options)
    globalWithMongo._mongoClientPromise = client.connect()
  }
  clientPromise = globalWithMongo._mongoClientPromise
} else {
  // In production mode, it's best to not use a global variable.
  client = new MongoClient(uri, options)
  clientPromise = client.connect()
}

// Export a module-scoped MongoClient promise. By doing this in a
// separate module, the client can be shared across functions.
export default clientPromise

export async function getDatabase(): Promise<Db> {
  const client = await clientPromise
  return client.db('satta_king')
}

// Database collections
export const COLLECTIONS = {
  RESULTS: 'results',
  SOCIAL_LINKS: 'social_links',
  SCHEDULES: 'schedules',
  SCHEDULE_CARDS: 'schedule_cards',
  SETTINGS: 'settings',
  USERS: 'users',
  YEAR_CHARTS: 'year_charts',
  HIGHLIGHTS: 'highlights',
  RESULT_SECTIONS: 'result_sections',
  GAMES: 'games',
  PAGES: 'pages',
  GAME_TIMES: 'game_times',
} as const
