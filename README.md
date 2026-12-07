# RecruVision – Smart CV & Interview Evaluation Platform

RecruVision is a SaaS platform designed to help users manage, evaluate their CVs, get AI-powered interview evaluations, and receive smart job matching suggestions. Our platform enables users to prepare more effectively for their careers using AI and data-driven insights.

## Features

- **CV Management**
  - Upload and manage multiple CVs tailored for different jobs or companies.
  - Track version history for each CV.
  - Store parsed CV structure in a structured format (JSON) for analysis.

- **CV Evaluation & AI Suggestions**
  - Automatically analyze uploaded CVs for completeness, clarity, and keyword alignment.
  - Get AI-powered feedback on structure, grammar, keyword density, and relevance to job roles.
  - Receive actionable suggestions to improve formatting and content for better recruiter visibility.

- **AI Interview Simulator**
  - Practice realistic interviews with AI-generated questions based on your skills.
  - Evaluate responses with scoring models using NLP techniques.
  - Get detailed feedback reports: strengths, weaknesses, and improvement tips.

- **Career Profile & Characteristics**
  - Consolidate user traits from CVs, forms, and interviews into a unified profile.
  - View evolution over time via historical data tracking.

- **Job Matching**
  - Match CVs with job listings based on experience, skills, and location.
  - View match scores and breakdown of matching criteria.

- **Notifications**
  - Receive alerts for job matches, interview feedback, and CV updates.

## Tech stack

- Frontend: Next.js 15, React 18, TypeScript, Axios, pnpm
- Backend: ASP.NET Core 8, Entity Framework Core, SQL Server
- Cache: Redis
- External integrations: Google OAuth, Cloudinary, PayOS, SMTP, AI service

## Local development

### 1. Start SQL Server and Redis

```powershell
Set-Location "D:\.Net\RecruVision-Workspace\Recru_Backup"
docker compose -f "RecurVison API/docker-compose.yml" --env-file "RecurVison API/.env" up -d
```

Copy `.env.example` to `RecurVison API/.env` and set at least `DB_PASSWORD`.

### 2. Configure ASP.NET Core

The API uses ASP.NET Core User Secrets for local development:

```powershell
Set-Location "D:\.Net\RecruVision-Workspace\Recru_Backup\RecurVison API"
dotnet user-secrets init
dotnet user-secrets set "ConnectionStrings:DefaultSQLConnection" "Server=localhost,14330;Database=RecurVision_V1;User ID=sa;Password=<local-password>;TrustServerCertificate=True"
dotnet user-secrets set "ConnectionStrings:Redis" "localhost:8082"
dotnet user-secrets set "Cloudinary:CloudName" "<value>"
dotnet user-secrets set "Cloudinary:ApiKey" "<value>"
dotnet user-secrets set "Cloudinary:ApiSecret" "<value>"
dotnet user-secrets set "EmailSettings:Email" "<value>"
dotnet user-secrets set "EmailSettings:Password" "<value>"
dotnet user-secrets set "Authentication:Google:ClientId" "<value>"
dotnet user-secrets set "Authentication:Google:ClientSecret" "<value>"
dotnet user-secrets set "PayOS:ClientId" "<value>"
dotnet user-secrets set "PayOS:ApiKey" "<value>"
dotnet user-secrets set "PayOS:ChecksumKey" "<value>"
dotnet user-secrets set "AI:BaseUrl" "<value>"
dotnet user-secrets set "AI:Checksum" "<value>"
```

Create the database using your existing SQL tooling or Entity Framework migrations, if migrations are available:

```powershell
dotnet ef database update
```

Start the API:

```powershell
dotnet run --project "RecurVison API.csproj"
```

The HTTP launch profile is `http://localhost:5167`; Swagger is available at that URL.

### 3. Start the Frontend

```powershell
Set-Location "D:\.Net\RecruVision-Workspace\FE"
Copy-Item .env.example .env.local
pnpm install
pnpm dev
```

Open `http://localhost:3000`. Set `NEXT_PUBLIC_API_URL=http://localhost:5167/api` for the local API.

Test connectivity: open `http://localhost:5167/swagger` or call `http://localhost:5167/api/Auth/cookie-info`.

## Secrets and deployment

Do not place credentials in `appsettings.json`. Production values should come from environment variables or Azure App Service application settings. All previous credentials removed from source must be rotated if they were committed or deployed.

Important ASP.NET environment variable examples use double underscores for nested keys, for example `ConnectionStrings__DefaultSQLConnection`, `Cloudinary__ApiSecret`, and `Authentication__Google__ClientSecret`.
