import { ObjectId } from 'mongodb'

export interface IResultSection {
  _id?: ObjectId | string
  type: string
  part1: string[] // Array of result IDs
  part2: string[] // Array of result IDs
  createdAt: Date
  updatedAt: Date
}

export class ResultSectionModel {
  static create(data: Partial<IResultSection>): IResultSection {
    return {
      type: data.type || 'main_sections',
      part1: data.part1 || [],
      part2: data.part2 || [],
      createdAt: data.createdAt || new Date(),
      updatedAt: data.updatedAt || new Date(),
    }
  }

  static validate(data: Partial<IResultSection>): { isValid: boolean; errors: string[] } {
    const errors: string[] = []

    if (!data.type || data.type.trim() === '') {
      errors.push('Section type is required')
    }

    if (data.part1 && !Array.isArray(data.part1)) {
      errors.push('Part1 must be an array')
    }

    if (data.part2 && !Array.isArray(data.part2)) {
      errors.push('Part2 must be an array')
    }

    return {
      isValid: errors.length === 0,
      errors,
    }
  }

  static toJSON(resultSection: IResultSection): any {
    return {
      _id: resultSection._id?.toString(),
      type: resultSection.type,
      part1: resultSection.part1,
      part2: resultSection.part2,
      createdAt: resultSection.createdAt,
      updatedAt: resultSection.updatedAt,
    }
  }
}

