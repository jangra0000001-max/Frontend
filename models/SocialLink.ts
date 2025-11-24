import { ObjectId } from 'mongodb'

export interface ISocialLink {
  _id?: ObjectId | string
  platform: string
  name: string
  link: string
  description?: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export class SocialLinkModel {
  static create(data: Partial<ISocialLink>): ISocialLink {
    return {
      platform: data.platform || '',
      name: data.name || '',
      link: data.link || '',
      description: data.description || '',
      isActive: data.isActive !== undefined ? data.isActive : true,
      createdAt: data.createdAt || new Date(),
      updatedAt: data.updatedAt || new Date(),
    }
  }

  static validate(data: Partial<ISocialLink>): { isValid: boolean; errors: string[] } {
    const errors: string[] = []

    if (!data.platform || data.platform.trim() === '') {
      errors.push('Platform is required')
    }

    if (!data.name || data.name.trim() === '') {
      errors.push('Name is required')
    }

    if (!data.link || data.link.trim() === '') {
      errors.push('Link is required')
    }

    // URL validation
    if (data.link) {
      try {
        new URL(data.link)
      } catch {
        errors.push('Invalid URL format')
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    }
  }

  static toJSON(socialLink: ISocialLink): any {
    return {
      _id: socialLink._id?.toString(),
      platform: socialLink.platform,
      name: socialLink.name,
      link: socialLink.link,
      description: socialLink.description,
      isActive: socialLink.isActive,
      createdAt: socialLink.createdAt,
      updatedAt: socialLink.updatedAt,
    }
  }
}

