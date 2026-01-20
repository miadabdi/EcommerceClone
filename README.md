# E-Commerce API Backend

A robust e-commerce backend API built with NestJS, Supabase, and Drizzle ORM.

## Features

- **Products Module**: Browse products with pagination, view details with variants and images
- **Reviews Module**: View and post product reviews (authenticated users only)
- **Cart Module**: Guest and authenticated shopping cart with session-based persistence
- **Authentication**: Supabase JWT authentication with automatic user profile sync
- **Storage**: Supabase Storage integration for product images

## Tech Stack

- **Framework**: NestJS (TypeScript)
- **Database**: Supabase (PostgreSQL)
- **ORM**: Drizzle ORM
- **Authentication**: Supabase Auth
- **Validation**: Zod
- **Documentation**: Swagger/OpenAPI

## Prerequisites

- Node.js 18+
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
npm run db:generate

# Push schema to database
npm run db:push
```

After pushing the schema, run the trigger SQL manually in Supabase SQL Editor:

```sql
-- Copy contents from src/database/migrations/0001_average_rating_trigger.sql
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

## API Endpoints

### Products

| Method | Endpoint        | Description                       |
| ------ | --------------- | --------------------------------- |
| GET    | `/products`     | Get paginated product list        |
| GET    | `/products/:id` | Get product details with variants |

### Reviews

| Method | Endpoint                | Description         | Auth |
| ------ | ----------------------- | ------------------- | ---- |
| GET    | `/products/:id/reviews` | Get product reviews | No   |
| POST   | `/products/:id/reviews` | Create a review     | Yes  |

### Cart

| Method | Endpoint              | Description                  | Auth     |
| ------ | --------------------- | ---------------------------- | -------- |
| GET    | `/cart`               | Get current cart             | Optional |
| POST   | `/cart/items`         | Add item to cart             | Optional |
| PATCH  | `/cart/items/:itemId` | Update item quantity         | Optional |
| DELETE | `/cart/items/:itemId` | Remove item from cart        | Optional |
| POST   | `/cart/merge`         | Merge guest cart after login | Yes      |

## Authentication

The API uses Supabase JWT tokens. To authenticate:

1. Sign up/sign in via Supabase Auth
2. Include the access token in requests:

```
Authorization: Bearer <your-supabase-access-token>
```

## Database Schema

### Tables

- `users` - User profiles (synced with Supabase Auth)
- `products` - Product catalog
- `product_images` - Product image gallery
- `product_variants` - Product color/size variants
- `reviews` - Product reviews
- `carts` - Shopping carts (supports guests via session)
- `cart_items` - Cart line items

### Key Features

- **Average Rating Trigger**: Automatically updates `products.average_rating` when reviews are added/updated/deleted
- **Guest Carts**: Session-based carts that merge on authentication
- **Stock Validation**: Prevents adding items that exceed available stock

## Project Structure

```
src/
├── auth/           # Supabase authentication
├── cart/           # Shopping cart module
├── config/         # Environment configuration
├── database/       # Drizzle ORM setup and schema
├── products/       # Products module
├── reviews/        # Reviews module
├── storage/        # Supabase Storage service
├── app.module.ts   # Root module
└── main.ts         # Application bootstrap
```

## Scripts

```bash
npm run start:dev    # Start development server
npm run build        # Build for production
npm run db:generate  # Generate Drizzle migrations
npm run db:push      # Push schema to database
npm run db:seed      # Seed database with mock data
npm run db:studio    # Open Drizzle Studio
npm run lint         # Run ESLint
npm run test         # Run tests
```

## Environment Variables

| Variable                    | Description                          | Required               |
| --------------------------- | ------------------------------------ | ---------------------- |
| `NODE_ENV`                  | Environment (development/production) | No                     |
| `PORT`                      | Server port                          | No (default: 3000)     |
| `DATABASE_URL`              | PostgreSQL connection string         | Yes                    |
| `SUPABASE_URL`              | Supabase project URL                 | Yes                    |
| `SUPABASE_ANON_KEY`         | Supabase anonymous key               | Yes                    |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key            | Yes                    |
| `SUPABASE_STORAGE_BUCKET`   | Storage bucket name                  | No (default: products) |
| `SESSION_SECRET`            | Session signing secret               | Yes                    |
| `SESSION_COOKIE_NAME`       | Session cookie name                  | No                     |
| `SESSION_MAX_AGE_MS`        | Session duration in ms               | No                     |
| `SESSION_SECURE_COOKIE`     | Use secure cookies                   | No                     |
| `API_DEFAULT_PAGE_LIMIT`    | Default pagination limit             | No (default: 10)       |
| `API_MAX_PAGE_LIMIT`        | Maximum pagination limit             | No (default: 100)      |
| `SWAGGER_ENABLED`           | Enable Swagger UI                    | No (default: true)     |
| `SWAGGER_PATH`              | Swagger UI path                      | No (default: api/docs) |
| `CORS_ORIGIN`               | Allowed CORS origin                  | No                     |
| `CORS_CREDENTIALS`          | Allow CORS credentials               | No                     |

## License

UNLICENSED
