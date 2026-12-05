# LinkSphere
<<<<<<< HEAD

LinkSphere is a learning project: a URL-shortening service built with Java 17 and Spring Boot.

## Current milestone

This starter milestone provides:
- Create a short URL
- Redirect from a short code to its original URL
- List saved URLs
- Delete a URL by short code
- MySQL persistence
- Redis connection configuration (caching will be implemented in the next milestone)
- Docker Compose for local MySQL and Redis

**Not implemented yet:** user registration/login, JWT authorization, per-user URL ownership, React UI, automated CI/CD, and production deployment. Do not describe these as completed until they are built and tested.

## Tech stack

- Java 17
- Spring Boot 3.4.5
- Spring Web, Validation, Spring Data JPA
- MySQL 8.4
- Redis 7
- Maven
- Docker and Docker Compose

## Requirements

Install Java 17+, Maven 3.9+, and Docker Desktop (or Docker Engine with Compose).

## Run locally

1. Copy `.env.example` to `.env`.
2. Change the sample database passwords in `.env`.
3. Start database services:

   ```bash
   docker compose up -d
   ```

4. Run the Spring Boot application:

   ```bash
   mvn spring-boot:run
   ```

The API will be available at `http://localhost:8080`.

## API endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/urls` | Create a short URL |
| GET | `/api/urls` | List saved URLs |
| GET | `/api/urls/{code}` | Get URL details |
| DELETE | `/api/urls/{code}` | Delete URL |
| GET | `/{code}` | Redirect to original URL |

### Create a short URL

```bash
curl -X POST http://localhost:8080/api/urls \
  -H "Content-Type: application/json" \
  -d '{"originalUrl":"https://example.com/articles/hello-world"}'
```

Example response:

```json
{
  "shortCode": "a1B2c3D",
  "originalUrl": "https://example.com/articles/hello-world",
  "shortUrl": "http://localhost:8080/a1B2c3D",
  "createdAt": "2026-12-04T12:00:00"
}
```

The short code is generated randomly. The service checks for collisions before saving.

## Configuration

Database and Redis connection settings are in `src/main/resources/application.properties`.
For local development, the default values match `docker-compose.yml`. Change credentials before sharing or deploying the project. Never commit real passwords or secret keys.

## Project structure

```text
src/main/java/com/linksphere/
├── LinkSphereApplication.java
├── config/
│   └── RedisConfig.java
├── controller/
│   ├── RedirectController.java
│   └── UrlController.java
├── dto/
│   ├── CreateUrlRequest.java
│   └── UrlResponse.java
├── entity/
│   └── Url.java
├── exception/
│   ├── GlobalExceptionHandler.java
│   └── ResourceNotFoundException.java
├── repository/
│   └── UrlRepository.java
└── service/
    └── UrlService.java
```

## Roadmap

1. Backend URL management foundation
2. Unit and integration tests
3. Redis caching
4. Authentication and JWT security
5. React frontend
6. Dockerize the backend and add GitHub Actions CI
7. Deploy using suitable free-tier hosting (subject to current provider limits)

## Learning and portfolio note

Build, run, test, and understand each feature before adding it to your resume. This repository is an independent educational implementation; it is not an Amazon or AWS product.
=======
Full-stack URL Shortener using Java, Spring Boot, React, MySQL and Redis
>>>>>>> c3ca116fec3b4033416c333c67a1b3ebe5041a29
