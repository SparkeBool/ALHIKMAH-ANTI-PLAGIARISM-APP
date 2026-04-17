# Backend Setup Guide

## Quick Start

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

```bash
# Copy the example file
cp .env.example .env

# Edit .env with your configuration
```

### 3. Start MongoDB

**Local MongoDB:**

```bash
mongod
```

**MongoDB Atlas (Cloud):**
Get your connection string from MongoDB Atlas dashboard and update `.env`

### 4. Start Backend Server

```bash
# Development (with hot reload)
npm run dev

# Production
npm start
```

Server runs on `http://localhost:5000`

---

## API Documentation

### Base URL

```
http://localhost:5000/api
```

### Authentication Endpoints `/auth`

#### Register User

```
POST /auth/register
Content-Type: application/json

{
  "fullName": "John Doe",
  "email": "john@university.edu",
  "registrationNumber": "20230001",
  "supervisorName": "Dr. Smith",
  "degreeType": "masters",
  "password": "SecurePassword123",
  "confirmPassword": "SecurePassword123"
}

Response (201):
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "_id": "...",
    "fullName": "John Doe",
    "email": "john@university.edu",
    "registrationNumber": "20230001",
    "role": "user"
  }
}
```

#### Login User

```
POST /auth/login
Content-Type: application/json

{
  "email": "john@university.edu",
  "password": "SecurePassword123"
}

Response (200):
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "_id": "...",
    "fullName": "John Doe",
    "email": "john@university.edu",
    "role": "user"
  }
}
```

#### Get Current User

```
GET /auth/me
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "user": {
    "_id": "...",
    "fullName": "John Doe",
    "email": "john@university.edu",
    "registrationNumber": "20230001",
    "supervisorName": "Dr. Smith",
    "degreeType": "masters",
    "role": "user",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

#### Update Profile

```
PUT /auth/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "fullName": "John Updated",
  "supervisorName": "Dr. Johnson",
  "degreeType": "phd"
}

Response (200):
{
  "success": true,
  "user": { ... }
}
```

#### Change Password

```
POST /auth/change-password
Authorization: Bearer <token>
Content-Type: application/json

{
  "currentPassword": "OldPassword123",
  "newPassword": "NewPassword123",
  "confirmPassword": "NewPassword123"
}

Response (200):
{
  "success": true,
  "message": "Password changed successfully"
}
```

---

### Project Endpoints `/projects`

#### Upload Project

```
POST /projects
Authorization: Bearer <token>
Content-Type: application/json

{
  "projectTitle": "Machine Learning in Healthcare",
  "abstract": {
    "filename": "abstract.pdf",
    "size": 245000
  },
  "chapter1": {
    "filename": "chapter1.pdf",
    "size": 512000
  },
  "chapter2": {
    "filename": "chapter2.pdf",
    "size": 612000
  },
  "chapter3": {
    "filename": "chapter3.pdf",
    "size": 712000
  }
}

Response (201):
{
  "success": true,
  "message": "Project uploaded successfully",
  "project": {
    "_id": "...",
    "user": "...",
    "projectTitle": "Machine Learning in Healthcare",
    "status": "draft",
    "chapters": { ... },
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

#### Get All Projects

```
GET /projects
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "count": 5,
  "projects": [ ... ]
}
```

#### Get Specific Project

```
GET /projects/:id
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "project": { ... }
}
```

#### Submit Project

```
POST /projects/:id/submit
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "Project submitted successfully",
  "project": {
    ...
    "status": "submitted",
    "submissionDate": "2024-01-15T10:30:00Z"
  }
}
```

#### Delete Project

```
DELETE /projects/:id
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "Project deleted successfully"
}
```

---

### Plagiarism Endpoints `/plagiarism`

#### Check Plagiarism

```
POST /plagiarism/check
Authorization: Bearer <token>
Content-Type: application/json

{
  "fileName": "thesis.pdf",
  "projectId": "project_id_here"
}

Response (201):
{
  "success": true,
  "message": "Plagiarism check completed",
  "result": {
    "_id": "...",
    "user": "...",
    "fileName": "thesis.pdf",
    "similarity": {
      "percentage": 32,
      "status": "warning"
    },
    "matchedSources": [
      {
        "source": "University Database",
        "percentage": 9.6,
        "matches": 45
      },
      {
        "source": "Online Sources",
        "percentage": 12.8,
        "matches": 67
      },
      {
        "source": "Published Papers",
        "percentage": 9.6,
        "matches": 28
      }
    ],
    "totalMatches": 140,
    "details": {
      "wordsAnalyzed": 4521,
      "uniqueWords": 2045,
      "language": "English"
    },
    "checkDate": "2024-01-15T10:30:00Z"
  }
}
```

#### Get All Plagiarism Results

```
GET /plagiarism
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "count": 10,
  "results": [ ... ]
}
```

#### Get Specific Result

```
GET /plagiarism/:id
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "result": { ... }
}
```

#### Get Project Results

```
GET /plagiarism/project/:projectId
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "count": 3,
  "results": [ ... ]
}
```

#### Delete Result

```
DELETE /plagiarism/:id
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "Plagiarism check result deleted successfully"
}
```

---

## Frontend Integration

### Update Frontend .env

Create/update `.env` in frontend folder:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### Update Frontend API Service

Create `frontend/src/services/api.js`:

```javascript
import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export default api;
```

### Use in React Components

```javascript
import api from "./services/api";

// Login
const login = async (email, password) => {
  const { data } = await api.post("/auth/login", { email, password });
  localStorage.setItem("token", data.token);
  return data.user;
};

// Check Plagiarism
const checkPlagiarism = async (fileName, projectId) => {
  const { data } = await api.post("/plagiarism/check", {
    fileName,
    projectId,
  });
  return data.result;
};
```

---

## Error Responses

### Validation Error (400)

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

### Unauthorized (401)

```json
{
  "success": false,
  "error": "Not authorized to access this route"
}
```

### Forbidden (403)

```json
{
  "success": false,
  "error": "Not authorized to access this project"
}
```

### Not Found (404)

```json
{
  "success": false,
  "error": "Project not found"
}
```

### Server Error (500)

```json
{
  "success": false,
  "error": "Internal server error"
}
```

---

## Security Checklist

- ✅ JWT authentication with expiration
- ✅ Password hashing (bcryptjs)
- ✅ Input validation and sanitization
- ✅ CORS restricted to frontend origin
- ✅ Rate limiting on all endpoints
- ✅ NoSQL injection prevention
- ✅ HTTP security headers (Helmet)
- ✅ Authorization checks for user resources
- ✅ Sensitive data excluded from responses
- ✅ HTTPS recommended for production

---

## Deployment (Production)

### Environment Variables for Production

```env
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/alhikmah
PORT=5000
NODE_ENV=production
JWT_SECRET=your_production_secret_key_minimum_32_chars
JWT_EXPIRE=7d
CORS_ORIGIN=https://yourdomain.com
```

### Deploy to Heroku

```bash
cd backend
heroku create your-app-name
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your_secret_key
heroku config:set MONGODB_URI=your_atlas_uri
git push heroku main
```

---

## Troubleshooting

### MongoDB Connection Failed

- Check MongoDB is running: `mongod`
- Verify connection string in `.env`
- For Atlas: Whitelist your IP in Security settings

### Token Expired

- Generate new token by logging in again
- Token expiration set to 7 days

### CORS Errors

- Check CORS_ORIGIN matches frontend URL
- Ensure credentials: true in frontend requests

### Rate Limit Exceeded

- Wait 15 minutes or use different IP
- Check `/api/health` for server status

---

## Helpful Commands

```bash
# Remove node_modules and reinstall
rm -rf node_modules
npm install

# Check for security vulnerabilities
npm audit

# Format code
npm run format

# Run tests (when added)
npm test
```

For more help, check MongoDB documentation or contact the development team.
