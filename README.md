# StudySprint AI

**Plan Smarter. Study Consistently. Achieve More.**

StudySprint AI is a full-stack, AI-powered personalized study planning and student productivity platform built with **Java 21 + Spring Boot 3.5 + Spring AI (Google Gemini)**, **Neon PostgreSQL**, and **React + TypeScript + Tailwind CSS**.

---

## Core Capabilities
- **Secure Cookie-Based Authentication**: Registration with BCrypt password hashing, SHA-256 hashed single-use email verification & password reset tokens, `HttpOnly` JWT cookies, Spring Security 6 SPA CSRF protection, role-based authorization (`STUDENT`, `ADMIN`), and in-memory rate limiting.
- **Dynamic Student Profile & Weekly Availability**: Tailored academic fields for School, 11th/12th, Diploma, Engineering, Competitive Exams, and Self Learning; Monday–Sunday availability with non-overlapping time slot validation.
- **Gemini AI Roadmap Generator**: Generates structured JSON roadmaps with weekly milestones, daily sprints, tasks, revisions, practice, mock tests, and completion criteria—validated with controlled retries before preview and transactional activation.
- **Daily Sprint System & Focus Timer**: Track today's tasks, start/pause/resume/complete live study sessions, and persist task completions directly to PostgreSQL.
- **GitHub-Style Streak & Activity Calendar**: Timezone-aware streak engine (`completed_tasks >= 1 || study_minutes >= 25`) with a 365-day contribution heatmap and monthly summaries.
- **AI Missed Task Rescheduler**: Generates a before/after reschedule preview (`PlanRevision`) for overdue tasks without ever modifying completed tasks, and honestly reports when a deadline is infeasible.
- **Learning Analytics & Admin Console**: Real-time Recharts visualizations and an admin platform overview.

---

## Repository Structure
```
study-sprint-ai/
├── backend/                  # Spring Boot 3.5 + Java 21 + Spring AI Maven project
│   ├── src/main/java/com/studysprint/ai/
│   │   ├── ai/               # Gemini ChatClient, prompts, schemas, validator
│   │   ├── config/           # Security, CORS, OpenAPI, DataInitializer
│   │   ├── controller/       # Versioned REST APIs (/api/v1/**)
│   │   ├── dto/              # Java record request/response DTOs
│   │   ├── entity/           # 19 JPA entities + enums
│   │   ├── exception/        # GlobalExceptionHandler + domain exceptions
│   │   ├── repository/       # Spring Data JPA repositories
│   │   ├── scheduler/        # Expired token cleanup
│   │   ├── security/         # JWT cookie filter, CSRF, rate limiter, CurrentUserService
│   │   ├── service/          # Transactional business services
│   │   ├── util/             # TokenUtil, JsonUtil, TimezoneUtil, StreakCalculator
│   │   └── validation/       # StrongPassword validator
│   ├── src/main/resources/   # application.yml, application-dev.yml, application-prod.yml
│   ├── src/test/             # JUnit 5, Mockito, MockMvc integration tests
│   ├── Dockerfile
│   └── .env.example
├── frontend/                 # React 19 + Vite + TypeScript + Tailwind CSS
│   ├── src/
│   │   ├── components/       # UI primitives, ContributionHeatmap, ProtectedRoute
│   │   ├── contexts/         # AuthContext, ThemeContext, ToastContext
│   │   ├── layouts/          # PublicLayout, AppLayout
│   │   ├── pages/            # 20 application pages
│   │   ├── schemas/          # Zod validation schemas
│   │   ├── services/api/     # Axios client + typed API modules
│   │   ├── test/             # Vitest + React Testing Library tests
│   │   ├── types/            # TypeScript DTO definitions
│   │   └── utils/
│   ├── vercel.json
│   └── .env.example
├── database/
│   └── schema.sql            # Production Neon PostgreSQL DDL (19 tables)
└── docs/
    ├── ARCHITECTURE.md
    ├── ER_DIAGRAM.md
    ├── API.md
    ├── DEPLOYMENT.md
    └── AI_PROMPTS.md
```

---

## Local Development Setup

### Prerequisites
- **Java 21 LTS** & **Maven 3.9+**
- **Node.js 20+** & **npm**
- **Neon PostgreSQL** database (or local PostgreSQL 15+)
- **Google Gemini API Key**

### 1. Database Setup
Run [`database/schema.sql`](database/schema.sql) against your Neon PostgreSQL database, or set `SPRING_PROFILES_ACTIVE=dev` to let Hibernate update tables locally (roles `ROLE_STUDENT` and `ROLE_ADMIN` are seeded automatically by `DataInitializer`).

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Fill in SPRING_DATASOURCE_URL, SPRING_DATASOURCE_USERNAME, SPRING_DATASOURCE_PASSWORD,
# JWT_SECRET, GEMINI_API_KEY, and SMTP credentials in .env (or export them in your shell)
mvn spring-boot:run
```
Backend runs on `http://localhost:8080` with Swagger UI at `http://localhost:8080/swagger-ui.html`.

### 3. Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.

---

## Running Tests

### Backend (JUnit 5 + Mockito + MockMvc)
```bash
cd backend
mvn test
```

### Frontend (Vitest + React Testing Library + Production Build)
```bash
cd frontend
npm test
npm run build
```

---

## Documentation Index
- [Architecture Overview](docs/ARCHITECTURE.md)
- [Entity Relationship Diagram](docs/ER_DIAGRAM.md)
- [PostgreSQL Schema Script](database/schema.sql)
- [REST API Reference](docs/API.md)
- [AI Prompt & Validation Design](docs/AI_PROMPTS.md)
- [Deployment Guide (Vercel + Render + Neon)](docs/DEPLOYMENT.md)
