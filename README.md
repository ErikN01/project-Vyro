# Vyro

Fitness rewards platform. Users complete challenges and progression plans to earn points and rewards.

## Stack

- **Website:** React, TypeScript, Vite
- **Authentication and profile data:** Firebase Authentication and Firestore
- **Backend API:** .NET 8, MongoDB, JWT

## Run locally

1. **Backend:** `cd backend` → `dotnet run` (requires MongoDB on `localhost:27017`)
2. **Frontend:** `cd frontend` → `npm install` → `npm run dev`
3. Open `http://localhost:3000`

Backend: `http://localhost:5001`. Copy `backend/appsettings.Development.json.example` to `appsettings.Development.json` if needed.

Firebase web configuration is stored in `frontend/src/lib/firebase.ts`. Never commit Firebase service-account credentials or private environment values.

## License

ISC
