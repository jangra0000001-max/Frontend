import { NextRequest, NextResponse } from 'next/server'

export interface ApiError extends Error {
  statusCode?: number
  errors?: string[]
}

/**
 * Centralized error handler for API routes
 */
export function handleApiError(error: unknown): NextResponse {
  console.error('API Error:', error)

  // Handle known error types
  if (error instanceof Error) {
    const apiError = error as ApiError

    // Validation errors
    if (apiError.errors && apiError.errors.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: apiError.message || 'Validation failed',
          errors: apiError.errors,
        },
        { status: apiError.statusCode || 400 }
      )
    }

    // Other known errors
    if (apiError.statusCode) {
      return NextResponse.json(
        {
          success: false,
          error: apiError.message || 'An error occurred',
        },
        { status: apiError.statusCode }
      )
    }
  }

  // Unknown errors
  return NextResponse.json(
    {
      success: false,
      error: 'Internal server error',
    },
    { status: 500 }
  )
}

/**
 * Wrapper for API route handlers with error handling
 */
export function withErrorHandler(
  handler: (request: NextRequest) => Promise<NextResponse>
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    try {
      return await handler(request)
    } catch (error) {
      return handleApiError(error)
    }
  }
}

/**
 * Create a standardized success response
 */
export function successResponse<T>(
  data: T,
  message?: string,
  status: number = 200
): NextResponse {
  return NextResponse.json(
    {
      success: true,
      data,
      ...(message && { message }),
    },
    { status }
  )
}

/**
 * Create a standardized error response
 */
export function errorResponse(
  error: string,
  errors?: string[],
  status: number = 400
): NextResponse {
  return NextResponse.json(
    {
      success: false,
      error,
      ...(errors && { errors }),
    },
    { status }
  )
}

