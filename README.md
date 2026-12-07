# RecruVision Workspace

RecruVision has two independently runnable applications:

- `FE/`: Next.js frontend
- `Recru_Backup/RecurVison API/`: ASP.NET Core backend

## Local development

### Run Backend and Frontend together

From the workspace root:

```powershell
.\start-dev.ps1
```

This creates `FE/.env.local` from the example, installs Frontend dependencies if needed,
and opens separate terminal windows for the ASP.NET API and Next.js application.

To also start SQL Server and Redis with Docker Compose:

```powershell
.\start-dev.ps1 -StartInfrastructure
```

Make sure `Recur_Backup/RecurVison API/.env` exists and contains a strong `DB_PASSWORD`
before using `-StartInfrastructure`.

Prerequisites: Node.js/pnpm, .NET 8 SDK, Docker Desktop, and SQL Server access.

1. Start dependencies:

```powershell
Set-Location "D:\.Net\RecruVision-Workspace\Recru_Backup"
Copy-Item .env.example "RecurVison API\.env"
# Edit RecurVison API\.env and set a strong DB_PASSWORD.
docker compose -f "RecurVison API/docker-compose.yml" --env-file "RecurVison API\.env" up -d
```

2. Configure backend secrets with ASP.NET Core User Secrets. See [Recru_Backup/README.md](./Recru_Backup/README.md).

3. Start the backend:

```powershell
Set-Location "D:\.Net\RecruVision-Workspace\Recru_Backup\RecurVison API"
dotnet run --project "RecurVison API.csproj"
```

The API runs at `http://localhost:5167`; Swagger is `http://localhost:5167/swagger`.

4. Start the frontend:

```powershell
Set-Location "D:\.Net\RecruVision-Workspace\FE"
Copy-Item .env.example .env.local
pnpm install
pnpm dev
```

Open `http://localhost:3000`.

The frontend uses `NEXT_PUBLIC_API_URL=http://localhost:5167/api`. Production deployments should set `NEXT_PUBLIC_API_URL` to the deployed public API URL.
