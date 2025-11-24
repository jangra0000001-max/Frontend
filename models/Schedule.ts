import { ObjectId } from 'mongodb'

export interface ISchedule {
  _id?: ObjectId | string
  game: string
  time: string // Format: H:MM AM/PM
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export class ScheduleModel {
  static create(data: Partial<ISchedule>): ISchedule {
    return {
      game: data.game || '',
      time: data.time || '',
      isActive: data.isActive !== undefined ? data.isActive : true,
      createdAt: data.createdAt || new Date(),
      updatedAt: data.updatedAt || new Date(),
    }
  }

  static validate(data: Partial<ISchedule>): { isValid: boolean; errors: string[] } {
    const errors: string[] = []

    if (!data.game || data.game.trim() === '') {
      errors.push('Game name is required')
    }

    if (!data.time || data.time.trim() === '') {
      errors.push('Time is required')
    }

    // Validate time format
    if (data.time && !/^\d{1,2}:\d{2}\s?(AM|PM)$/i.test(data.time)) {
      errors.push('Time must be in H:MM AM/PM format')
    }

    return {
      isValid: errors.length === 0,
      errors,
    }
  }

  static toJSON(schedule: ISchedule): any {
    return {
      _id: schedule._id?.toString(),
      game: schedule.game,
      time: schedule.time,
      isActive: schedule.isActive,
      createdAt: schedule.createdAt,
      updatedAt: schedule.updatedAt,
    }
  }
}

