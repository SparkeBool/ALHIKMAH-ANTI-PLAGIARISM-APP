# AL-HIKMAH Plagiarism Detection System - Backend

Secure Express.js backend for the plagiarism detection system built with MongoDB.

## Features

✅ **Security First**

- JWT authentication with token validation
- Password hashing with bcryptjs
- CORS protection
- Helmet.js for HTTP headers security
- Express Rate Limiting for DDoS protection
- MongoDB data sanitization against NoSQL injection
- Input validation using express-validator

✅ **API Endpoints**

- User authentication (register, login)
- User profile management
- Project upload and management
- Plagiarism detection and results tracking
- Document repository

✅ **Database**

- MongoDB with Mongoose ODM
- Indexed queries for performance
- Proper data validation at model level

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Environment Configuration

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Configure the following variables:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/alhikmah

# Server
PORT=5000
NODE_ENV=development

# JWT
JWT_SECRET=your_super_secret_key_change_in_production
JWT_EXPIRE=7d

# CORS
CORS_ORIGIN=http://localhost:3001

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_DIR=./uploads

# Security
BCRYPT_ROUNDS=10
```

### 3. MongoDB Setup

**Option A: Local MongoDB**

```bash
# Install MongoDB Community Edition
# Then start the MongoDB service
mongod
```

**Option B: MongoDB Atlas (Cloud)**

1. Create account at https://www.mongodb.com/cloud/atlas
2. Create a cluster
3. Get connection string and update `MONGODB_URI`

### 4. Start the Server

**Development Mode (with auto-reload):**

```bash
npm run dev
```

**Production Mode:**

```bash
npm start
```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication Routes (`/api/auth`)

| Method | Endpoint           | Description         | Auth |
| ------ | ------------------ | ------------------- | ---- |
| POST   | `/register`        | Register new user   | ❌   |
| POST   | `/login`           | Login user          | ❌   |
| GET    | `/me`              | Get current user    | ✅   |
| PUT    | `/profile`         | Update user profile | ✅   |
| POST   | `/change-password` | Change password     | ✅   |

### Project Routes (`/api/projects`)

| Method | Endpoint      | Description           | Auth |
| ------ | ------------- | --------------------- | ---- |
| POST   | `/`           | Create new project    | ✅   |
| GET    | `/`           | Get all user projects | ✅   |
| GET    | `/:id`        | Get specific project  | ✅   |
| POST   | `/:id/submit` | Submit project        | ✅   |
| DELETE | `/:id`        | Delete project        | ✅   |

### Plagiarism Routes (`/api/plagiarism`)

| Method | Endpoint              | Description                | Auth |
| ------ | --------------------- | -------------------------- | ---- |
| POST   | `/check`              | Check plagiarism           | ✅   |
| GET    | `/`                   | Get all plagiarism results | ✅   |
| GET    | `/:id`                | Get specific result        | ✅   |
| GET    | `/project/:projectId` | Get results for project    | ✅   |
| DELETE | `/:id`                | Delete plagiarism result   | ✅   |

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## Request Examples

### Register User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "John Doe",
    "email": "john@example.com",
    "registrationNumber": "20230001",
    "supervisorName": "Dr. Smith",
    "degreeType": "masters",
    "password": "SecurePass123",
    "confirmPassword": "SecurePass123"
  }'
```

### Login User

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

### Check Plagiarism

```bash
curl -X POST http://localhost:5000/api/plagiarism/check \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "fileName": "thesis.pdf",
    "projectId": "project_id_here"
  }'
```

## Security Features

1. **Authentication**: JWT-based with 7-day expiration
2. **Authorization**: Role-based access control
3. **Password Security**: Bcryptjs hashing (10 rounds)
4. **Data Validation**: Input validation at API level
5. **Database Security**: NoSQL injection prevention
6. **Rate Limiting**: 100 requests per 15 minutes per IP
7. **Auth Limiting**: 5 login attempts per 15 minutes
8. **CORS**: Restricted to frontend origin only
9. **Headers Security**: Helmet.js protection
10. **Error Handling**: Proper error messages without sensitive data

## Project Structure

```
backend/
├── config/
│   └── database.js          # MongoDB connection
├── controllers/
│   ├── authController.js    # Auth logic
│   ├── projectController.js # Project management
│   └── plagiarismController.js # Plagiarism detection
├── models/
│   ├── User.js              # User schema
│   ├── Project.js           # Project schema
│   └── PlagiarismCheck.js   # Plagiarism check schema
├── routes/
│   ├── authRoutes.js        # Auth endpoints
│   ├── projectRoutes.js     # Project endpoints
│   └── plagiarismRoutes.js  # Plagiarism endpoints
├── middleware/
│   ├── auth.js              # JWT verification
│   └── errorHandler.js      # Error handling
├── utils/
│   └── helpers.js           # Helper functions
├── uploads/                 # File storage
├── server.js               # Main server file
├── .env                    # Environment variables
└── package.json            # Dependencies

```

## Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "error": "Error message here"
}
```

For validation errors:

```json
{
  "success": false,
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email"
    }
  ]
}
```

## Dependencies

- **express**: Web framework
- **mongoose**: MongoDB ODM
- **bcryptjs**: Password hashing
- **jsonwebtoken**: JWT authentication
- **dotenv**: Environment configuration
- **helmet**: HTTP security headers
- **express-validator**: Input validation
- **cors**: Cross-Origin Resource Sharing
- **express-rate-limit**: Rate limiting
- **express-mongo-sanitize**: NoSQL injection prevention
- **multer**: File upload handling
- **nodemon**: Development auto-reload

## Contributing

Please follow the existing code structure and naming conventions.

## License

ISC
