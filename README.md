# Vyro - Fitness Rewards Platform

A full-stack web application where users can complete fitness challenges and follow progression plans to earn rewards like gift cards, points, and badges.

## Features

- **Landing Page & Waitlist**: Simple landing page with waitlist for early access sign-ups
- **User Authentication**: Register and login system with JWT tokens
- **Challenges**: Users can join challenges (e.g., run 10km) and earn rewards upon completion
- **Progression Plans**: Structured training plans that track user journey with milestone rewards
- **Points System**: Users earn points for completing challenges
- **Dashboard**: View active challenges/plans and track progress
- **Admin Panel**: View waitlist statistics and sign-ups

## Tech Stack

### Backend (.NET)
- ASP.NET Core 8.0
- C#
- MongoDB with MongoDB.Driver
- JWT for authentication
- BCrypt.Net for password hashing
- Swagger/OpenAPI for API documentation

### Frontend
- React with TypeScript
- React Router for navigation
- Axios for API calls
- Vite for build tooling

## Project Structure

```
.
├── backend/                 # .NET Backend
│   ├── Controllers/         # API controllers
│   ├── Models/              # Data models
│   ├── DTOs/                # Data transfer objects
│   ├── Services/            # Business logic
│   ├── Settings/            # Configuration
│   ├── Program.cs           # Entry point
│   └── backend.csproj       # Project file
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── context/         # React context (Auth)
│   │   └── App.tsx
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

## Deploy to production

**Konkret sjekkliste:** Se **`DEPLOY_NOW.md`** – der står nøyaktig hva du skal gjøre (backend + frontend + MongoDB Atlas + SendGrid).

---

## Setup Instructions

### Prerequisites
- .NET 8.0 SDK or later
- MongoDB (local installation or MongoDB Atlas)
- Node.js (v18 or higher) for frontend
- npm or yarn

### Backend Setup (.NET)

1. Navigate to the backend directory:
```bash
cd backend
```

2. Restore NuGet packages:
```bash
dotnet restore
```

3. Configure `appsettings.Development.json` (or `appsettings.json`):
```json
{
  "MongoDbSettings": {
    "ConnectionString": "mongodb://localhost:27017",
    "DatabaseName": "fitness-rewards"
  },
  "JwtSettings": {
    "Secret": "your-secret-key-change-this-in-production-min-32-chars",
    "ExpirationInDays": 7
  }
}
```

4. Make sure MongoDB is running (if using local MongoDB)

5. Start the backend server:
```bash
dotnet run
```

The backend will run on `http://localhost:5000`
Swagger UI available at `http://localhost:5000/swagger` (in development mode)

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

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

### Waitlist
- `POST /api/waitlist` - Add email to waitlist
- `GET /api/waitlist` - Get all waitlist entries (admin)
- `GET /api/waitlist/stats` - Get waitlist statistics

### Challenges
- `GET /api/challenges` - Get all active challenges
- `GET /api/challenges/{id}` - Get a specific challenge
- `POST /api/challenges/{id}/join` - Join a challenge (authenticated)

### Progression Plans
- `GET /api/progression` - Get all active progression plans
- `GET /api/progression/{id}` - Get a specific progression plan
- `POST /api/progression/{id}/join` - Join a progression plan (authenticated)

### Users
- `GET /api/users/me` - Get current user profile (authenticated)

### Health
- `GET /api/health` - Health check endpoint

## Usage

1. Start both backend and frontend servers
2. Visit `http://localhost:3000` in your browser
3. View the landing page and sign up for the waitlist
4. Register a new account or login
5. Browse challenges or progression plans
6. Join a challenge or start a progression plan
7. Complete activities and earn rewards!

## Database Models

- **User**: Stores user information, points, active challenges/plans
- **Challenge**: Defines challenges with targets and rewards
- **ProgressionPlan**: Defines structured training plans with milestones
- **UserProgress**: Tracks user's training sessions and progress
- **Waitlist**: Stores waitlist sign-ups with email, name, and source

## Development Notes

- The backend uses .NET 8.0 with C#
- Authentication is handled via JWT tokens stored in localStorage
- Users can only have one active challenge OR one active progression plan at a time
- MongoDB is used as the database
- Swagger UI is available in development mode for API testing

## Future Enhancements

- Add image uploads for proof of completion
- Implement milestone validation for progression plans
- Add social features (leaderboards, sharing)
- Add more reward types and redemption system
- Add email notifications
- Add admin panel for managing challenges/plans

## License

ISC
