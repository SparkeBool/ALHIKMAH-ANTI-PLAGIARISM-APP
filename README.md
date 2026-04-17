# AL-HIKMAH Plagiarism Detection System

A comprehensive web application designed for academic institutions to help students detect plagiarism in their research projects and academic documents. Built with modern web technologies to ensure security, scalability, and user-friendly experience.

## 🚀 Features

### 🔐 Secure Authentication
- User registration and login with JWT tokens
- Role-based access control
- Password hashing and secure session management

### 📁 Project Management
- Upload and manage academic projects
- Support for multiple file formats
- Document repository with organized storage

### 🔍 Plagiarism Detection
- Advanced text similarity analysis
- Real-time plagiarism checking
- Detailed reports with similarity scores
- Highlighting of potentially plagiarized content

### 🛡️ Security Features
- CORS protection
- Rate limiting to prevent abuse
- Input validation and sanitization
- MongoDB injection protection
- Secure file upload handling

### 📊 Dashboard & Analytics
- User dashboard with project overview
- Plagiarism history and reports
- Progress tracking and statistics

## 🛠️ Technology Stack

### Backend
- **Node.js** with Express.js framework
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **bcryptjs** for password hashing
- **Multer** for file uploads
- **Helmet.js** for security headers
- **Express Rate Limit** for DDoS protection

### Frontend
- **React 18** with modern hooks
- **Vite** for fast development and building
- **React Router** for client-side routing
- **Axios** for API communication
- **CSS Modules** for component styling

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v16 or higher)
- **MongoDB** (local installation or MongoDB Atlas account)
- **npm** or **yarn** package manager

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone  https://github.com/SparkeBool/ALHIKMAH-ANTI-PLAGIARISM-APP.git
cd alhikmah-projects
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your configuration (MongoDB URI, JWT secret, etc.)

# Start MongoDB (if using local)
mongod

# Start the backend server
npm run dev
```

### 3. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```


### Authentication Endpoints
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /auth/profile` - Get user profile
- `PUT /auth/profile` - Update user profile

### Project Endpoints
- `POST /projects` - Upload new project
- `GET /projects` - Get user's projects
- `GET /projects/:id` - Get specific project
- `DELETE /projects/:id` - Delete project

### Plagiarism Endpoints
- `POST /plagiarism/check` - Check document for plagiarism
- `GET /plagiarism/history` - Get plagiarism check history
- `GET /plagiarism/:id` - Get specific plagiarism report

## 🏗️ Project Structure

```
alhikmah-projects/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── plagiarismController.js
│   │   └── projectController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   └── multer.js
│   ├── models/
│   │   ├── PlagiarismCheck.js
│   │   ├── Project.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── plagiarismRoutes.js
│   │   └── projectRoutes.js
│   ├── utils/
│   │   ├── helpers.js
│   │   └── plagiarismDetection.js
│   ├── uploads/
│   ├── server.js
│   ├── package.json
│   └── README.md
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── PlagiarismCheck.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Repository.jsx
│   │   │   ├── Settings.jsx
│   │   │   └── Upload.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── styles/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
└── README.md
```

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests (if implemented)
cd ../frontend
npm test
```

## 🚀 Deployment

### Backend Deployment
```bash
cd backend
npm run build
npm start
```

### Frontend Deployment
```bash
cd frontend
npm run build
npm run preview
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the ISC License - see the LICENSE file for details.

## 📞 Support

For support, email support@alhikmah.edu or create an issue in this repository.

## 🙏 Acknowledgments

- Built for AL-HIKMAH University academic excellence
- Special thanks to the development team and contributors