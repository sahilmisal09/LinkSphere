# LinkSphere - Distributed URL Shortener

LinkSphere is a backend-focused URL shortening application built with Java and Spring Boot. It provides secure user authentication, personalized URL management, public redirection, and Redis-based caching.

The project demonstrates backend engineering concepts including REST API design, authentication, database integration, caching, containerization, and automated testing.

## Features

- **User Authentication:** User registration and login using JWT.
- **Password Security:** Password hashing using BCrypt.
- **URL Shortening:** Generate unique 7-character alphanumeric short codes.
- **URL Management:** Create, list, retrieve, and delete URLs.
- **User Isolation:** Users can access and manage only their own URLs.
- **Public Redirection:** Redirect short URLs to their original destinations using HTTP 302.
- **Redis Caching:** Cache URL lookup results to improve redirect performance.
- **Cache Eviction:** Remove cached entries when URLs are deleted.
- **Input Validation:** Validate user details and submitted URLs.
- **Containerization:** Run the application and its dependencies using Docker Compose.

## Technology Stack

| Category | Technologies |
|---|---|
| Language | Java 17 |
| Backend | Spring Boot 3 |
| Security | Spring Security, JWT, BCrypt |
| Database | MySQL 8.4 |
| Caching | Redis 7 |
| Build Tool | Maven |
| Containerization | Docker, Docker Compose |
| Testing | JUnit 5, Spring Boot Test |
| Version Control | Git, GitHub |

## Architecture Overview

```text
                 Client
                   |
                   v
             Spring Boot API
                   |
          +--------+--------+
          |                 |
          v                 v
     Spring Security     URL Services
          |                 |
          v            +----+----+
       JWT Auth        |         |
                       v         v
                    MySQL     Redis
                  (Storage)   (Cache)
```

## API Endpoints

### Authentication

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | Public |
| POST | `/api/auth/login` | Authenticate a user | Public |

### URL Management

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/urls` | Create a short URL | Authenticated |
| GET | `/api/urls` | Get the current user's URLs | Authenticated |
| GET | `/api/urls/{code}` | Get a URL by short code | Authenticated |
| DELETE | `/api/urls/{code}` | Delete a URL | Authenticated |

### Public Redirection

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/{code}` | Redirect to the original URL | Public |

## Getting Started

### Prerequisites

- Java 17
- Maven
- Docker Desktop
- Git

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd LinkSphere
```

### 2. Configure Environment Variables

Copy the example environment file:

```powershell
Copy-Item .env.example .env
```

Update the local `.env` file with your own database passwords and a secure Base64-encoded JWT secret.

**Important:** Never commit `.env` or share your credentials publicly.

### 3. Start the Application

Start the application and its dependencies:

```bash
docker compose up -d --build
```

Check the running containers:

```bash
docker compose ps
```

The application is configured to use:

- Application: `http://localhost:8081`
- MySQL: `localhost:3306`
- Redis: `localhost:6379`

### 4. Stop the Application

```bash
docker compose down
```

To also remove the persistent MySQL data volume:

```bash
docker compose down -v
```

**Warning:** The `-v` option deletes the database volume and its stored data.

## Example API Requests

### Register

```http
POST /api/auth/register
Content-Type: application/json
```

```json
{
  "name": "Your Name",
  "email": "user@example.com",
  "password": "your-password"
}
```

### Login

```http
POST /api/auth/login
Content-Type: application/json
```

```json
{
  "email": "user@example.com",
  "password": "your-password"
}
```

Use the returned JWT as a Bearer token for protected endpoints:

```http
Authorization: Bearer <YOUR_JWT_TOKEN>
```

### Create a Short URL

```http
POST /api/urls
Authorization: Bearer <YOUR_JWT_TOKEN>
Content-Type: application/json
```

```json
{
  "originalUrl": "https://www.example.com"
}
```

### Redirect

Open the generated short URL in a browser:

```text
http://localhost:8081/Ab12Cd3
```

The application responds with an HTTP 302 redirect when the short code exists.

## Testing

Run the automated tests using Maven:

```bash
mvn test
```

The integration tests require the configured application dependencies, including MySQL and Redis, and the required environment variables.

## Project Structure

```text
LinkSphere/
â”œâ”€â”€ .github/
â”‚   â””â”€â”€ workflows/
â”‚       â””â”€â”€ ci.yml
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ main/
â”‚   â”‚   â”œâ”€â”€ java/com/linksphere/
â”‚   â”‚   â”‚   â”œâ”€â”€ config/
â”‚   â”‚   â”‚   â”œâ”€â”€ controller/
â”‚   â”‚   â”‚   â”œâ”€â”€ dto/
â”‚   â”‚   â”‚   â”œâ”€â”€ entity/
â”‚   â”‚   â”‚   â”œâ”€â”€ exception/
â”‚   â”‚   â”‚   â”œâ”€â”€ repository/
â”‚   â”‚   â”‚   â”œâ”€â”€ security/
â”‚   â”‚   â”‚   â””â”€â”€ service/
â”‚   â”‚   â””â”€â”€ resources/
â”‚   â””â”€â”€ test/
â”œâ”€â”€ .dockerignore
â”œâ”€â”€ .env.example
â”œâ”€â”€ .gitignore
â”œâ”€â”€ Dockerfile
â”œâ”€â”€ docker-compose.yml
â”œâ”€â”€ pom.xml
â””â”€â”€ README.md
```

## Security Notes

- JWT-based stateless authentication.
- BCrypt password hashing.
- Protected URL-management endpoints.
- User-level resource ownership checks.
- Input validation for registration and URL creation.
- Credentials and JWT secrets are supplied through environment variables.

## Future Improvements

- GitHub Actions CI pipeline.
- API documentation using OpenAPI/Swagger.
- Rate limiting.
- Monitoring and application metrics.
- Free-platform deployment.
- Performance and load testing.

## Project Status

**Development:** In progress

LinkSphere is an educational backend engineering project focused on demonstrating practical Java, Spring Boot, database, caching, security, and DevOps fundamentals.

## Author

**Sahil Misal**

GitHub: https://github.com/sahilmisal09
