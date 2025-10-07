# Backend Structure Document for lshs-library-admin

This document outlines the backend setup for the lshs-library-admin project. It describes the architecture, database design, APIs, hosting environment, infrastructure components, security measures, monitoring practices, and maintenance strategy. All explanations use everyday language to ensure clarity.

## 1. Backend Architecture

### Overall Design
- The backend is built into the Next.js application using **API Routes**. This means server-side code lives alongside the frontend, handling requests like a mini server.
- Written in **TypeScript** on **Node.js**, ensuring type safety and a unified codebase.
- Uses a **feature-based** folder structure under `/app/api`, grouping related routes (e.g., `auth`, `books`, `loans`).

### Design Patterns and Frameworks
- **Serverless Functions**: Each API route deploys as a function, scaling automatically with load.
- **Model-View-Controller (MVC)** (informal):
  - **Models**: Defined via an ORM (Prisma) to interact with the database.
  - **Controllers**: API route handlers process requests and call model methods.
  - **Views**: Frontend pages request data via these APIs.

### Scalability, Maintainability, and Performance
- **Scalability**: Serverless functions auto-scale, and the database is hosted on a managed cloud service that can grow with demand.
- **Maintainability**: Clear separation of concerns—authentication, data management, and business logic are organized in their own directories.
- **Performance**: Built-in Next.js caching and edge delivery for static assets, plus optional use of an in-memory cache (Redis) for frequent queries.

## 2. Database Management

### Technologies Used
- Relational database (SQL): **PostgreSQL**
- ORM/Query Builder: **Prisma** (TypeScript-friendly, auto-generated types)

### Data Structure and Access
- Data is organized into tables (Users, Books, Loans, etc.).
- Prisma manages migrations and provides an easy-to-use API for querying and updating data.
- Connections are pooled to improve performance under load.

### Data Management Practices
- **Migrations**: Version-controlled schema changes via Prisma Migrate.
- **Backups**: Automated daily snapshots of the database.
- **Connection Security**: SSL/TLS enforced between application and database.

## 3. Database Schema

Below is a human-readable outline of the main tables. In production, these map directly to SQL definitions.

Users Table
- **id**: unique user identifier (UUID)
- **email**: user’s email address (unique)
- **password_hash**: secure hash of the user’s password
- **role**: user role (e.g., admin, staff)
- **created_at**: timestamp of account creation

Books Table
- **id**: unique book identifier (UUID)
- **title**: name of the book
- **author**: author’s name
- **isbn**: ISBN code (unique)
- **total_copies**: how many copies the library owns
- **available_copies**: how many copies are currently available
- **added_at**: timestamp when the book was added

Loans Table
- **id**: unique loan identifier (UUID)
- **user_id**: references Users.id
- **book_id**: references Books.id
- **loan_date**: date when the book was checked out
- **return_date**: date when the book was returned (nullable)
- **status**: current status (e.g., "borrowed", "returned")

### SQL Example (PostgreSQL)
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(50) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE books (
  id UUID PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  isbn VARCHAR(20) UNIQUE NOT NULL,
  total_copies INTEGER NOT NULL,
  available_copies INTEGER NOT NULL,
  added_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE loans (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  book_id UUID REFERENCES books(id),
  loan_date DATE NOT NULL,
  return_date DATE,
  status VARCHAR(20) NOT NULL
);
```

## 4. API Design and Endpoints

### Design Approach
- Follows **RESTful** principles: clear resource-based URLs, standard HTTP methods (GET, POST, PUT, DELETE).
- All routes live under `/app/api`, matching Next.js conventions.
- Uses **JSON** for request and response bodies.

### Key Endpoints

Authentication
- `POST /api/auth/sign-up`: create a new administrator account.
- `POST /api/auth/sign-in`: validate credentials and issue a session token.
- `POST /api/auth/sign-out`: revoke the current session.

Books Management
- `GET /api/books`: list all books or search by query parameters.
- `POST /api/books`: add a new book.
- `GET /api/books/[id]`: get details for one book.
- `PUT /api/books/[id]`: update book information.
- `DELETE /api/books/[id]`: remove a book from the system.

Loans Management
- `GET /api/loans`: list all loans or filter by user/book.
- `POST /api/loans`: record a new loan (check-out).
- `PUT /api/loans/[id]`: update loan status (e.g., mark returned).

## 5. Hosting Solutions

### Environment
- **Frontend + API Routes**: Hosted on **Vercel**, leveraging its global edge network.
- **Database**: Hosted on **AWS RDS for PostgreSQL** (managed, auto-scaling read replicas available).

### Benefits
- **Reliability**: Vercel’s multi-region hosting and AWS’s SLA-backed database.
- **Scalability**: Serverless functions auto-scale; RDS can scale vertically and horizontally.
- **Cost-Effectiveness**: Pay-as-you-go pricing on Vercel and AWS, with free tiers for low-traffic periods.

## 6. Infrastructure Components

- **Load Balancer**: Managed by Vercel, distributing traffic across edge locations.
- **Content Delivery Network (CDN)**: Vercel Edge Network caches static assets globally for fast load times.
- **Caching Layer**: Redis instance (e.g., AWS ElastiCache or Upstash) to store session data and hot queries.
- **Object Storage**: (Optional) AWS S3 for file uploads (e.g., book cover images).
- **Environment Management**: Secrets and environment variables stored securely in Vercel and AWS Parameter Store.

## 7. Security Measures

- **Authentication**: Passwords hashed with **bcrypt**, sessions managed via **HttpOnly cookies** or **JWTs**.
- **Authorization**: Role-based access (admin vs. staff) enforced on every API endpoint.
- **Encryption**: All traffic secured via HTTPS/TLS.
- **Input Validation**: Server-side request validation using **Zod** to prevent malicious data.
- **Rate Limiting**: Throttle authentication endpoints to prevent brute-force attacks.
- **Environment Segregation**: Separate development, staging, and production environments with isolated databases.
- **Secret Management**: No secrets in code; credentials stored in environment variables.

## 8. Monitoring and Maintenance

- **Monitoring Tools**:
  - **Vercel Analytics**: real-time performance insights and error tracking.
  - **Sentry**: tracks application errors and exceptions.
  - **AWS CloudWatch**: monitors database health and resource usage.
- **Logging**: Structured logs written to Vercel’s log system and forwarded to a central log store (e.g., Logflare).
- **CI/CD Pipeline**:
  - **GitHub Actions**: runs tests, linting, and deploys to staging/production on merge.
- **Backup Strategy**: Daily automated database snapshots; retention policy of 30 days.
- **Routine Maintenance**: Quarterly dependency audits, security patching, and performance reviews.

## 9. Conclusion and Overall Backend Summary

The lshs-library-admin backend is a modern serverless setup built into a Next.js application. It uses PostgreSQL with Prisma for reliable data storage, and Vercel’s edge network for fast, scalable hosting. API routes cover authentication, book management, and loan tracking, all secured with industry best practices (encrypted traffic, hashed passwords, role checks, and input validation). Infrastructure components like Redis caching and a managed CDN ensure responsive performance. Monitoring with Sentry, Vercel Analytics, and AWS CloudWatch, combined with an automated CI/CD pipeline, keep the system healthy and up-to-date. This architecture aligns with the project goal: a secure, maintainable, and high-performing admin interface for library management.  