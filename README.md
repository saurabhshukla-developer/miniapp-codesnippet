# CodeSnippet - MERN Stack Application

A beautiful web application for creating, sharing, and downloading code snippets as PNG images. Built with the MERN stack (MongoDB, Express, React, Node.js).

## Features

- 🔐 User authentication (Login & Signup)
- ✨ Beautiful code snippet editor with syntax highlighting
- 📥 Download code snippets as high-quality PNG images
- 🌐 Share snippets with the community
- 💾 Store snippets in MongoDB database
- 🎨 Modern UI with Tailwind CSS
- ❤️ Like and view snippets

## Project Structure

```
codesnippet/
├── backend/          # Node.js + Express backend
│   ├── models/       # MongoDB models
│   ├── routes/       # API routes
│   ├── middleware/   # Auth middleware
│   └── server.js     # Express server
└── frontend/         # React frontend
    └── src/
        ├── components/
        ├── pages/
        ├── context/
        └── utils/
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher) - for local development
- MongoDB (local or MongoDB Atlas) - for local development
- Docker and Docker Compose - for containerized deployment
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/codesnippet
JWT_SECRET=your_jwt_secret_key_here_change_in_production
NODE_ENV=development
```

4. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## Docker Deployment

### Quick Start with Docker Compose

1. Clone the repository:
```bash
git clone <repository-url>
cd codesnippet
```

2. Create a `.env` file in the root directory (optional, defaults are provided):
```env
JWT_SECRET=your_secure_jwt_secret_key_here
OPENAI_API_KEY=your_openai_api_key_here
```

3. Build and start all services:
```bash
docker-compose up -d
```

4. Access the application:
   - Frontend: `http://localhost`
   - Backend API: `http://localhost:5000`
   - MongoDB: `localhost:27017`

### Docker Commands

- Start services: `docker-compose up -d`
- Stop services: `docker-compose down`
- View logs: `docker-compose logs -f`
- Rebuild services: `docker-compose up -d --build`
- Stop and remove volumes: `docker-compose down -v`

### Individual Service Deployment

#### Backend Only
```bash
cd backend
docker build -t codesnippet-backend .
docker run -p 5000:5000 --env-file .env codesnippet-backend
```

#### Frontend Only
```bash
cd frontend
docker build -t codesnippet-frontend .
docker run -p 80:80 codesnippet-frontend
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Snippets
- `GET /api/snippets` - Get all public snippets
- `GET /api/snippets/:id` - Get a single snippet
- `POST /api/snippets` - Create a new snippet (protected)
- `PUT /api/snippets/:id` - Update a snippet (protected)
- `DELETE /api/snippets/:id` - Delete a snippet (protected)
- `POST /api/snippets/:id/like` - Like/Unlike a snippet (protected)

## Technologies Used

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing
- express-validator for validation

### Frontend
- React
- React Router
- Tailwind CSS
- Axios for API calls
- react-syntax-highlighter for code highlighting
- html2canvas for PNG generation
- react-hot-toast for notifications

## Usage

1. Sign up for a new account or login
2. Create a new code snippet with title, code, and language
3. Share your snippet with the community
4. Download your snippet as a beautiful PNG image
5. Browse and like snippets from other developers

## License

MIT

