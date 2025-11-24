import { ObjectId } from 'mongodb'

export interface IGameTime {
  _id?: ObjectId | string
  game: string
  time: string // Format: H:MM AM/PM
  createdAt?: Date
  updatedAt: Date
}

export class GameTimeModel {
  static create(data: Partial<IGameTime>): IGameTime {
    return {
      game: data.game?.toUpperCase().trim() || '',
      time: data.time || 'N/A',
      createdAt: data.createdAt || new Date(),
      updatedAt: data.updatedAt || new Date(),
    }
  }

  static validate(data: Partial<IGameTime>): { isValid: boolean; errors: string[] } {
    const errors: string[] = []

    if (!data.game || data.game.trim() === '') {
      errors.push('Game name is required')
    }

    if (data.time && data.time !== 'N/A') {
      // Validate time format (H:MM AM/PM)
      if (!/^\d{1,2}:\d{2}\s?(AM|PM)$/i.test(data.time)) {
        errors.push('Time must be in H:MM AM/PM format or N/A')
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    }
  }

  static toJSON(gameTime: IGameTime): any {
    return {
      _id: gameTime._id?.toString(),
      game: gameTime.game,
      time: gameTime.time,
      createdAt: gameTime.createdAt,
      updatedAt: gameTime.updatedAt,
    }
  }
}

