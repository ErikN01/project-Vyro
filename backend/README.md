# Vyro API - .NET Backend

ASP.NET Core backend API for Vyro fitness rewards platform.

## Prerequisites

- .NET 8.0 SDK or later
- MongoDB (local installation or MongoDB Atlas)
- Visual Studio 2022, VS Code, or Rider (optional)

## Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Restore NuGet packages:
```bash
dotnet restore
```

3. Configure `appsettings.json` or `appsettings.Development.json`:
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

4. Run the application:
```bash
dotnet run
```

The API will be available at `http://localhost:5000`

Swagger UI will be available at `http://localhost:5000/swagger` (in development mode)

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

### Waitlist
- `POST /api/waitlist` - Add email to waitlist
- `GET /api/waitlist` - Get all waitlist entries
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

## Technologies

- ASP.NET Core 8.0
- MongoDB.Driver
- JWT Authentication
- BCrypt.Net for password hashing
- Swagger/OpenAPI for API documentation

## Project Structure

```
backend/
├── Controllers/       # API controllers
├── Models/           # Data models
├── DTOs/             # Data transfer objects
├── Services/         # Business logic services
├── Settings/         # Configuration classes
├── Program.cs        # Application entry point
├── appsettings.json  # Configuration file
└── backend.csproj    # Project file
```

