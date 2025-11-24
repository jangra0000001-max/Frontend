import { ObjectId } from 'mongodb'

export interface IGame {
  _id?: ObjectId | string
  name: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export class GameModel {
  static create(data: Partial<IGame>): IGame {
    return {
      name: data.name?.toUpperCase().trim() || '',
      isActive: data.isActive !== undefined ? data.isActive : true,
      createdAt: data.createdAt || new Date(),
      updatedAt: data.updatedAt || new Date(),
    }
  }

  static validate(data: Partial<IGame>): { isValid: boolean; errors: string[] } {
    const errors: string[] = []

    if (!data.name || data.name.trim() === '') {
      errors.push('Game name is required')
    }

    if (data.name && data.name.length > 100) {
      errors.push('Game name must be less than 100 characters')
    }

    return {
      isValid: errors.length === 0,
      errors,
    }
  }

  static toJSON(game: IGame): any {
    return {
      _id: game._id?.toString(),
      name: game.name,
      isActive: game.isActive,
      createdAt: game.createdAt,
      updatedAt: game.updatedAt,
    }
  }
}

