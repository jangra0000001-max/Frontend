# Backend Structure Documentation

This document explains the professional backend structure with models, schemas, validators, and middleware.

## 📁 Directory Structure

```
/
├── models/              # Database models and schemas
│   ├── Result.ts
│   ├── Game.ts
│   ├── GameTime.ts
│   ├── Schedule.ts
│   ├── SocialLink.ts
│   ├── YearChart.ts
│   ├── Settings.ts
│   ├── ResultSection.ts
│   └── index.ts
├── middleware/          # Request/response middleware
│   ├── validator.ts    # Validation middleware
│   └── errorHandler.ts # Error handling middleware
├── utils/              # Utility functions
│   ├── apiResponse.ts  # Standardized API responses
│   └── database.ts     # Database helper functions
└── app/api/            # API routes (Next.js App Router)
```

## 🎯 Models

Each model contains:
- **Interface**: TypeScript interface for type safety
- **Model Class**: Methods for creating, validating, and serializing data

### Example: Using a Model

```typescript
import { ResultModel, IResult } from '@/models/Result'

// Create a new result
const newResult = ResultModel.create({
  game: 'GALI',
  todayResult: '78',
  time: '11:40 PM',
  date: '24/11/2025',
})

// Validate the result
const validation = ResultModel.validate(newResult)
if (!validation.isValid) {
  console.error('Validation errors:', validation.errors)
}

// Convert to JSON (handles ObjectId conversion)
const json = ResultModel.toJSON(newResult)
```

## ✅ Validation

### Using Validation Middleware

```typescript
import { withValidation } from '@/middleware/validator'
import { ResultModel, IResult } from '@/models/Result'

export const POST = withValidation(
  (data: Partial<IResult>) => ResultModel.validate(data),
  async (request: NextRequest, validatedData: Partial<IResult>) => {
    // validatedData is guaranteed to be valid here
    // Your handler code...
  }
)
```

### Custom Validator

```typescript
import { ValidationResult } from '@/middleware/validator'

function customValidator(data: any): ValidationResult {
  const errors: string[] = []
  
  if (!data.field) {
    errors.push('Field is required')
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  }
}
```

## 🗄️ Database Helpers

### Using DatabaseHelper

```typescript
import { DatabaseHelper } from '@/utils/database'
import { IResult } from '@/models/Result'

// Find one document
const result = await DatabaseHelper.findOne<IResult>('RESULTS', {
  game: 'GALI',
})

// Find many documents
const results = await DatabaseHelper.findMany<IResult>(
  'RESULTS',
  { status: 'Published' },
  { sort: { createdAt: -1 }, limit: 10 }
)

// Insert document
const id = await DatabaseHelper.insertOne('RESULTS', newResult)

// Update document
await DatabaseHelper.updateOne(
  'RESULTS',
  { _id: DatabaseHelper.toObjectId(id) },
  { $set: { todayResult: '88' } }
)

// Delete document
await DatabaseHelper.deleteOne('RESULTS', {
  _id: DatabaseHelper.toObjectId(id),
})

// Convert to JSON (handles ObjectId)
const json = DatabaseHelper.toJSON(result)
const jsonArray = DatabaseHelper.toJSONArray(results)
```

## 📤 API Responses

### Using ApiResponse

```typescript
import { ApiResponse } from '@/utils/apiResponse'

// Success response
return ApiResponse.success(data, 'Operation successful')

// Error response
return ApiResponse.error('Something went wrong', ['Error 1', 'Error 2'])

// Not found
return ApiResponse.notFound('Result')

// Unauthorized
return ApiResponse.unauthorized('Invalid credentials')

// Server error
return ApiResponse.serverError('Database connection failed')
```

## 🛡️ Error Handling

### Using Error Handler Middleware

```typescript
import { withErrorHandler } from '@/middleware/errorHandler'

export const GET = withErrorHandler(async (request: NextRequest) => {
  // Your code here - errors are automatically caught and formatted
  const data = await someOperation()
  return ApiResponse.success(data)
})
```

### Custom Error

```typescript
import { ApiError } from '@/middleware/errorHandler'

throw new ApiError('Custom error message', 400, ['Error detail 1', 'Error detail 2'])
```

## 📝 Complete API Route Example

```typescript
import { NextRequest } from 'next/server'
import { ResultModel, IResult } from '@/models/Result'
import { DatabaseHelper } from '@/utils/database'
import { ApiResponse } from '@/utils/apiResponse'
import { withErrorHandler } from '@/middleware/errorHandler'
import { withValidation } from '@/middleware/validator'

// GET endpoint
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

// POST endpoint with validation
export const POST = withErrorHandler(
  withValidation(
    (data: Partial<IResult>) => ResultModel.validate(data),
    async (request: NextRequest, validatedData: Partial<IResult>) => {
      const newResult = ResultModel.create({
        ...validatedData,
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

// PUT endpoint
export const PUT = withErrorHandler(
  withValidation(
    (data: Partial<IResult>) => ResultModel.validate(data),
    async (request: NextRequest, validatedData: Partial<IResult>) => {
      const { id } = await request.json()
      
      if (!id) {
        return ApiResponse.error('ID is required')
      }

      const exists = await DatabaseHelper.exists('RESULTS', {
        _id: DatabaseHelper.toObjectId(id),
      })

      if (!exists) {
        return ApiResponse.notFound('Result')
      }

      await DatabaseHelper.updateOne(
        'RESULTS',
        { _id: DatabaseHelper.toObjectId(id) },
        { $set: { ...validatedData, updatedAt: new Date() } }
      )

      return ApiResponse.success(null, 'Result updated successfully')
    }
  )
)

// DELETE endpoint
export const DELETE = withErrorHandler(async (request: NextRequest) => {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')

  if (!id) {
    return ApiResponse.error('ID is required')
  }

  const deleted = await DatabaseHelper.deleteOne('RESULTS', {
    _id: DatabaseHelper.toObjectId(id),
  })

  if (!deleted) {
    return ApiResponse.notFound('Result')
  }

  return ApiResponse.success(null, 'Result deleted successfully')
})
```

## 🔄 Migration Guide

### Before (Old Pattern)

```typescript
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { game, todayResult, time, date } = body

    // Manual validation
    if (!game || !todayResult || !time || !date) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const db = await getDatabase()
    const result = await db.collection(COLLECTIONS.RESULTS).insertOne({
      game,
      todayResult,
      time,
      date,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    return NextResponse.json({
      success: true,
      data: { ...newResult, _id: result.insertedId },
    })
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create result' },
      { status: 500 }
    )
  }
}
```

### After (New Pattern)

```typescript
import { ResultModel, IResult } from '@/models/Result'
import { DatabaseHelper } from '@/utils/database'
import { ApiResponse } from '@/utils/apiResponse'
import { withErrorHandler } from '@/middleware/errorHandler'
import { withValidation } from '@/middleware/validator'

export const POST = withErrorHandler(
  withValidation(
    (data: Partial<IResult>) => ResultModel.validate(data),
    async (request: NextRequest, validatedData: Partial<IResult>) => {
      const newResult = ResultModel.create({
        ...validatedData,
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
```

## 📋 Available Models

1. **ResultModel** - Satta results
2. **GameModel** - Game/location names
3. **GameTimeModel** - Default times for games
4. **ScheduleModel** - Game schedules
5. **SocialLinkModel** - Social media links
6. **YearChartModel** - Yearly chart data
7. **SettingsModel** - Application settings
8. **ResultSectionModel** - Result section configurations

## 🎨 Benefits

1. **Type Safety**: Full TypeScript support with interfaces
2. **Validation**: Centralized validation logic
3. **Consistency**: Standardized API responses
4. **Error Handling**: Automatic error catching and formatting
5. **Maintainability**: Clean, organized code structure
6. **Reusability**: Models and utilities can be reused across routes
7. **Professional**: Similar to Express.js backend patterns

## 🚀 Next Steps

1. Gradually migrate existing API routes to use the new structure
2. Add more models as needed
3. Extend validation rules as requirements grow
4. Add authentication middleware if needed
5. Add rate limiting middleware if needed

