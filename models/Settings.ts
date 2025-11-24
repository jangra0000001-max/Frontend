import { ObjectId } from 'mongodb'

export interface ISettings {
  _id?: ObjectId | string
  type: string
  data: Record<string, any>
  createdAt: Date
  updatedAt: Date
}

export class SettingsModel {
  static create(data: Partial<ISettings>): ISettings {
    return {
      type: data.type || 'general',
      data: data.data || {},
      createdAt: data.createdAt || new Date(),
      updatedAt: data.updatedAt || new Date(),
    }
  }

  static validate(data: Partial<ISettings>): { isValid: boolean; errors: string[] } {
    const errors: string[] = []

    if (!data.type || data.type.trim() === '') {
      errors.push('Settings type is required')
    }

    if (!data.data || typeof data.data !== 'object') {
      errors.push('Settings data must be an object')
    }

    return {
      isValid: errors.length === 0,
      errors,
    }
  }

  static toJSON(settings: ISettings): any {
    return {
      _id: settings._id?.toString(),
      type: settings.type,
      data: settings.data,
      createdAt: settings.createdAt,
      updatedAt: settings.updatedAt,
    }
  }
}

