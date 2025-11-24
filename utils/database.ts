import { Collection, ObjectId } from 'mongodb'
import { getDatabase, COLLECTIONS } from '@/lib/mongodb'

/**
 * Database helper utilities
 */
export class DatabaseHelper {
  /**
   * Get a collection by name
   */
  static async getCollection<T = any>(
    collectionName: keyof typeof COLLECTIONS
  ): Promise<Collection<T>> {
    const db = await getDatabase()
    return db.collection<T>(COLLECTIONS[collectionName])
  }

  /**
   * Convert ObjectId to string in an object
   */
  static toJSON<T extends { _id?: ObjectId | string }>(doc: T): any {
    if (!doc) return null
    return {
      ...doc,
      _id: doc._id?.toString(),
    }
  }

  /**
   * Convert array of documents to JSON
   */
  static toJSONArray<T extends { _id?: ObjectId | string }>(
    docs: T[]
  ): any[] {
    return docs.map((doc) => this.toJSON(doc))
  }

  /**
   * Convert string ID to ObjectId
   */
  static toObjectId(id: string): ObjectId {
    try {
      return new ObjectId(id)
    } catch {
      throw new Error(`Invalid ObjectId: ${id}`)
    }
  }

  /**
   * Convert array of string IDs to ObjectIds
   */
  static toObjectIds(ids: string[]): ObjectId[] {
    return ids.map((id) => this.toObjectId(id))
  }

  /**
   * Check if a document exists
   */
  static async exists(
    collectionName: keyof typeof COLLECTIONS,
    filter: any
  ): Promise<boolean> {
    const collection = await this.getCollection(collectionName)
    const count = await collection.countDocuments(filter)
    return count > 0
  }

  /**
   * Find one document
   */
  static async findOne<T>(
    collectionName: keyof typeof COLLECTIONS,
    filter: any
  ): Promise<T | null> {
    const collection = await this.getCollection<T>(collectionName)
    return collection.findOne(filter)
  }

  /**
   * Find multiple documents
   */
  static async findMany<T>(
    collectionName: keyof typeof COLLECTIONS,
    filter: any = {},
    options: {
      sort?: any
      limit?: number
      skip?: number
    } = {}
  ): Promise<T[]> {
    const collection = await this.getCollection<T>(collectionName)
    let query = collection.find(filter)

    if (options.sort) {
      query = query.sort(options.sort)
    }

    if (options.skip) {
      query = query.skip(options.skip)
    }

    if (options.limit) {
      query = query.limit(options.limit)
    }

    return query.toArray()
  }

  /**
   * Insert one document
   */
  static async insertOne<T>(
    collectionName: keyof typeof COLLECTIONS,
    document: T
  ): Promise<string> {
    const collection = await this.getCollection<T>(collectionName)
    const result = await collection.insertOne(document as any)
    return result.insertedId.toString()
  }

  /**
   * Insert multiple documents
   */
  static async insertMany<T>(
    collectionName: keyof typeof COLLECTIONS,
    documents: T[]
  ): Promise<string[]> {
    const collection = await this.getCollection<T>(collectionName)
    const result = await collection.insertMany(documents as any)
    return Object.values(result.insertedIds).map((id) => id.toString())
  }

  /**
   * Update one document
   */
  static async updateOne(
    collectionName: keyof typeof COLLECTIONS,
    filter: any,
    update: any
  ): Promise<boolean> {
    const collection = await this.getCollection(collectionName)
    const result = await collection.updateOne(filter, update)
    return result.modifiedCount > 0
  }

  /**
   * Delete one document
   */
  static async deleteOne(
    collectionName: keyof typeof COLLECTIONS,
    filter: any
  ): Promise<boolean> {
    const collection = await this.getCollection(collectionName)
    const result = await collection.deleteOne(filter)
    return result.deletedCount > 0
  }
}

