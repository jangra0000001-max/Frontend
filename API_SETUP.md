# API Setup Guide for Satta King Admin Panel

## Prerequisites

1. **MongoDB**: Install MongoDB locally or use MongoDB Atlas
2. **Node.js**: Version 18 or higher
3. **npm/yarn**: Package manager

## Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Create a `.env.local` file in the root directory with the following variables:
   ```env
   # MongoDB Connection
   MONGODB_URI=mongodb://localhost:27017/satta_king
   # For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/satta_king

   # JWT Secret for authentication
   JWT_SECRET=your-super-secret-jwt-key-here

   # API Configuration
   NEXT_PUBLIC_API_URL=/api
   ```

3. **Database Seeding**
   Run the seed script to create initial data:
   ```bash
   npm run seed
   ```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login

### Results Management
- `GET /api/results` - Get all results
- `POST /api/results` - Create new result
- `GET /api/results/[id]` - Get single result
- `PUT /api/results/[id]` - Update result
- `DELETE /api/results/[id]` - Delete result

### Social Media Management
- `GET /api/social` - Get all social links
- `POST /api/social` - Create new social link
- `GET /api/social/[id]` - Get single social link
- `PUT /api/social/[id]` - Update social link
- `DELETE /api/social/[id]` - Delete social link
- `PATCH /api/social/[id]` - Toggle social link status

### Schedules Management
- `GET /api/schedules` - Get all schedules
- `POST /api/schedules` - Create new schedule
- `GET /api/schedules/[id]` - Get single schedule
- `PUT /api/schedules/[id]` - Update schedule
- `DELETE /api/schedules/[id]` - Delete schedule

### Settings Management
- `GET /api/settings` - Get site settings
- `PUT /api/settings` - Update site settings

## Database Collections

### Users Collection
```javascript
{
  _id: ObjectId,
  username: String,
  password: String (hashed),
  role: String, // 'admin'
  isActive: Boolean,
  createdAt: Date,
  lastLogin: Date
}
```

### Results Collection
```javascript
{
  _id: ObjectId,
  game: String,
  yesterdayResult: String,
  todayResult: String,
  time: String,
  date: String,
  status: String, // 'Published'
  createdAt: Date,
  updatedAt: Date
}
```

### Social Links Collection
```javascript
{
  _id: ObjectId,
  platform: String, // 'WhatsApp', 'Telegram', etc.
  name: String,
  link: String,
  description: String,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Schedules Collection
```javascript
{
  _id: ObjectId,
  game: String,
  time: String,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Settings Collection
```javascript
{
  _id: ObjectId,
  type: String, // 'general'
  siteName: String,
  siteDescription: String,
  contactEmail: String,
  contactPhone: String,
  maintenanceMode: Boolean,
  allowRegistration: Boolean,
  maxResultsPerPage: Number,
  timezone: String,
  currency: String,
  createdAt: Date,
  updatedAt: Date
}
```

## Default Admin Credentials

After running the seed script:
- **Username**: `admin`
- **Password**: `admin123`

## Usage

1. **Start Development Server**
   ```bash
   npm run dev
   ```

2. **Access Admin Panel**
   - Navigate to `http://localhost:3000/admin`
   - Login with admin credentials

3. **API Testing**
   - Use tools like Postman or curl to test API endpoints
   - Include JWT token in Authorization header: `Bearer <token>`

## Features

- ✅ Complete CRUD operations for all entities
- ✅ JWT-based authentication
- ✅ MongoDB integration
- ✅ Input validation
- ✅ Error handling
- ✅ TypeScript support
- ✅ Auto-fill yesterday's results
- ✅ Social media link management
- ✅ Schedule management
- ✅ Site settings management

## Security Notes

1. Change default admin password after first login
2. Use strong JWT secret in production
3. Enable MongoDB authentication
4. Use HTTPS in production
5. Implement rate limiting for API endpoints
