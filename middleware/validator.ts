import { NextRequest, NextResponse } from 'next/server'

export interface ValidationResult {
  isValid: boolean
  errors: string[]
}

export type ValidatorFunction<T = any> = (data: T) => ValidationResult

/**
 * Middleware to validate request body using a validator function
 */
export function validateRequest<T = any>(
  validator: ValidatorFunction<T>
) {
  return async (request: NextRequest): Promise<NextRequest | NextResponse> => {
    try {
      const body = await request.json()
      const validation = validator(body)

      if (!validation.isValid) {
        return NextResponse.json(
          {
            success: false,
            error: 'Validation failed',
            errors: validation.errors,
          },
          { status: 400 }
        )
      }

      // Attach validated data to request
      ;(request as any).validatedBody = body
      return request
    } catch (error) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid JSON in request body',
        },
        { status: 400 }
      )
    }
  }
}

/**
 * Helper to create a validation wrapper for API routes
 */
export function withValidation<T = any>(
  validator: ValidatorFunction<T>,
  handler: (request: NextRequest, validatedData: T) => Promise<NextResponse>
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    try {
      const body = await request.json()
      const validation = validator(body)

      if (!validation.isValid) {
        return NextResponse.json(
          {
            success: false,
            error: 'Validation failed',
            errors: validation.errors,
          },
          { status: 400 }
        )
      }

      return handler(request, body as T)
    } catch (error: any) {
      if (error.message?.includes('JSON')) {
        return NextResponse.json(
          {
            success: false,
            error: 'Invalid JSON in request body',
          },
          { status: 400 }
        )
      }
      throw error
    }
  }
}

