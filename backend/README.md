# Vyro Backend

.NET 8 API for the Vyro app. Uses MongoDB and JWT for auth.

**Run:** `dotnet run` (MongoDB must be running on localhost:27017)

API runs on http://localhost:5001. Swagger at /swagger when in development.

Copy `appsettings.Development.json.example` to `appsettings.Development.json` and fill in if you need SendGrid etc. locally.
