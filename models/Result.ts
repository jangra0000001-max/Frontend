import { ObjectId } from 'mongodb'

export interface IResult {
  _id?: ObjectId | string
  game: string
  yesterdayResult: string | null
  todayResult: string
  time: string
  date: string // Format: DD/MM/YYYY
  status: 'Published' | 'Draft' | 'Archived'
  createdAt: Date
  updatedAt: Date
}

export class ResultModel {
  static create(data: Partial<IResult>): IResult {
    return {
      game: data.game || '',
      yesterdayResult: data.yesterdayResult || null,
      todayResult: data.todayResult || '',
      time: data.time || '',
      date: data.date || '',
      status: data.status || 'Published',
      createdAt: data.createdAt || new Date(),
      updatedAt: data.updatedAt || new Date(),
    }
  }

  static validate(data: Partial<IResult>): { isValid: boolean; errors: string[] } {
    const errors: string[] = []

    if (!data.game || data.game.trim() === '') {
      errors.push('Game name is required')
    }

    if (!data.todayResult || data.todayResult.trim() === '') {
      errors.push("Today's result is required")
    }

    if (!data.time || data.time.trim() === '') {
      errors.push('Time is required')
    }

    if (!data.date || data.date.trim() === '') {
      errors.push('Date is required')
    }

    // Validate date format (DD/MM/YYYY)
    if (data.date && !/^\d{2}\/\d{2}\/\d{4}$/.test(data.date)) {
      errors.push('Date must be in DD/MM/YYYY format')
    }

    // Validate time format (H:MM AM/PM)
    if (data.time && !/^\d{1,2}:\d{2}\s?(AM|PM)$/i.test(data.time)) {
      errors.push('Time must be in H:MM AM/PM format')
    }

    if (data.status && !['Published', 'Draft', 'Archived'].includes(data.status)) {
      errors.push('Status must be Published, Draft, or Archived')
    }

    return {
      isValid: errors.length === 0,
      errors,
    }
  }

  static toJSON(result: IResult): any {
    return {
      _id: result._id?.toString(),
      game: result.game,
      yesterdayResult: result.yesterdayResult,
      todayResult: result.todayResult,
      time: result.time,
      date: result.date,
      status: result.status,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    }
  }
}

