import { ObjectId } from 'mongodb'

export interface IYearChart {
  _id?: ObjectId | string
  game: string
  year: string | number
  data: Record<string, any> // Chart data (months, results, etc.)
  createdAt: Date
  updatedAt: Date
}

export class YearChartModel {
  static create(data: Partial<IYearChart>): IYearChart {
    return {
      game: data.game || '',
      year: data.year || new Date().getFullYear(),
      data: data.data || {},
      createdAt: data.createdAt || new Date(),
      updatedAt: data.updatedAt || new Date(),
    }
  }

  static validate(data: Partial<IYearChart>): { isValid: boolean; errors: string[] } {
    const errors: string[] = []

    if (!data.game || data.game.trim() === '') {
      errors.push('Game name is required')
    }

    if (!data.year) {
      errors.push('Year is required')
    }

    if (data.year && typeof data.year === 'string' && !/^\d{4}$/.test(data.year)) {
      errors.push('Year must be a 4-digit number')
    }

    if (data.year && typeof data.year === 'number' && (data.year < 1900 || data.year > 2100)) {
      errors.push('Year must be between 1900 and 2100')
    }

    return {
      isValid: errors.length === 0,
      errors,
    }
  }

  static toJSON(yearChart: IYearChart): any {
    return {
      _id: yearChart._id?.toString(),
      game: yearChart.game,
      year: yearChart.year,
      data: yearChart.data,
      createdAt: yearChart.createdAt,
      updatedAt: yearChart.updatedAt,
    }
  }
}

