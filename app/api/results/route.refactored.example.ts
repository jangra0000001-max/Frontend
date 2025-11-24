/**
 * EXAMPLE: Refactored Results API Route
 * This shows how to use the new models, validators, and middleware
 * 
 * To use this pattern:
 * 1. Import the model and utilities
 * 2. Use validation middleware
 * 3. Use DatabaseHelper for database operations
 * 4. Use ApiResponse for standardized responses
 */

import { NextRequest } from 'next/server'
import { ResultModel, IResult } from '@/models/Result'
import { DatabaseHelper } from '@/utils/database'
import { ApiResponse } from '@/utils/apiResponse'
import { withErrorHandler } from '@/middleware/errorHandler'
import { withValidation } from '@/middleware/validator'

// GET /api/results - Get all results
export const GET = withErrorHandler(async (request: NextRequest) => {
  const results = await DatabaseHelper.findMany<IResult>(
    'RESULTS',
    {},
    { sort: { createdAt: -1 } }
  )

  return ApiResponse.success(
    DatabaseHelper.toJSONArray(results),
    'Results fetched successfully'
  )
})

// POST /api/results - Create new result
export const POST = withErrorHandler(
  withValidation(
    (data: Partial<IResult>) => ResultModel.validate(data),
    async (request: NextRequest, validatedData: Partial<IResult>) => {
      // Auto-fill yesterday's result from previous entry
      const previousResult = await DatabaseHelper.findOne<IResult>('RESULTS', {
        game: validatedData.game,
      })

      const finalYesterdayResult = previousResult
        ? previousResult.todayResult
        : 'N/A'

      const newResult = ResultModel.create({
        ...validatedData,
        yesterdayResult: finalYesterdayResult,
        status: 'Published',
      })

      const resultId = await DatabaseHelper.insertOne('RESULTS', newResult)

      return ApiResponse.success(
        { ...newResult, _id: resultId },
        'Result created successfully',
        201
      )
    }
  )
)

