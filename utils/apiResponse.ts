import { NextResponse } from 'next/server'

/**
 * Standard API response helpers
 */
export class ApiResponse {
  static success<T>(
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

  static error(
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

  static notFound(resource: string = 'Resource'): NextResponse {
    return NextResponse.json(
      {
        success: false,
        error: `${resource} not found`,
      },
      { status: 404 }
    )
  }

  static unauthorized(message: string = 'Unauthorized'): NextResponse {
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 401 }
    )
  }

  static forbidden(message: string = 'Forbidden'): NextResponse {
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 403 }
    )
  }

  static serverError(message: string = 'Internal server error'): NextResponse {
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    )
  }
}

