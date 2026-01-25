# E-Commerce API Backend

A robust e-commerce backend API built with NestJS, Supabase, and Drizzle ORM.

## Features

- **Products Module**: Browse products with pagination, view details with variants and images
- **Reviews Module**: View and post product reviews (authenticated users only)
- **Cart Module**: Guest and authenticated shopping cart with session-based persistence
- **Authentication**: Supabase JWT authentication with automatic user profile sync (with db triggers)
- **Storage**: Supabase Storage integration for product images

## Tech Stack

- **Framework**: NestJS (TypeScript)
- **Database**: Supabase (PostgreSQL)
- **ORM**: Drizzle ORM
- **Authentication**: Supabase Auth
- **Validation**: Class-Validator/Class-Transformer
- **Documentation**: Swagger/OpenAPI

## Prerequisites

- Node.js 20+
- npm or yarn
- Supabase account and project

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy the example environment file:

```bash
cp .env.example .env
```

Update `.env` with your Supabase credentials:

```env
# Database (from Supabase Dashboard > Settings > Database)
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres

# Supabase (from Supabase Dashboard > Settings > API)
SUPABASE_URL=https://[YOUR-PROJECT-REF].supabase.co
SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Session (generate a secure random string)
SESSION_SECRET=your-super-secret-session-key-at-least-32-characters
```

### 3. Database Setup

Generate and run migrations:

```bash
# Generate migrations from schema
npm run db:migrate
```

### 4. Seed Database (Optional)

Populate the database with mock data:

```bash
npm run db:seed
```

### 5. Start the Server

```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
```

## API Documentation

Once running, access Swagger UI at: http://localhost:3000/api/docs

## Scripts

```bash
npm run start:dev    # Start development server
npm run build        # Build for production
npm run db:migrate      # Run Migrations
npm run db:seed      # Seed database with mock data
npm run db:studio    # Open Drizzle Studio
npm run lint         # Run ESLint
```

## License

MIT
