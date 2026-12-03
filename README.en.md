# Soundwave

[Vietnamese version](README.md)

Soundwave is a music streaming application with a React frontend and a Spring Boot microservices backend. The project is under active development; some backend services are still infrastructure skeletons.

## Current features

- User registration and login with access and refresh tokens.
- Music discovery interface with songs, trending, albums, artists, genres, playlists, favorites, listening history, and livestream sections.
- API Gateway integration for YouTube search and trending content.
- Development infrastructure with PostgreSQL, Kafka, Debezium, Redis, MinIO, and Kafka UI.

## Technology stack

- **Frontend:** React 18, Vite, Tailwind CSS, hls.js.
- **Backend:** Java 17, Spring Boot 3.3, Maven.
- **Infrastructure:** Docker Compose, PostgreSQL, Kafka (KRaft), Debezium, Redis, and MinIO.

## Requirements

- Node.js and npm.
- Docker Desktop or Docker Engine with Docker Compose.
- Java 17 and Maven (only if you want to build or run the backend outside Docker).
- A YouTube Data API key for the YouTube search and trending endpoints.

## Run the application

### 1. Start the backend and infrastructure

```bash
cd BACK
YOUTUBE_API_KEY=your_youtube_data_api_key docker compose up -d --build
```

Replace `your_youtube_data_api_key` with your own API key. Do not commit API keys or put real keys in this README. Without a key, the YouTube integration endpoints will not work, but the other services can still start.

If the old Melodicity stack is running, stop its containers before starting Soundwave:

```bash
docker compose -p melodicity down
```

This command does not remove Docker volumes. Do not add `-v` if you need to keep existing data.

Check the containers:

```bash
docker compose ps
```

Stop the containers:

```bash
docker compose down
```

### 2. Start the frontend

From the repository root:

```bash
npm ci
npm run dev
```

Open the Vite URL shown in the terminal (usually `http://localhost:5173`). The frontend connects directly to the user service at `http://localhost:8081` for authentication.

### Build the frontend

```bash
npm run build
```

## Run or test the backend independently

Build and test the backend with Maven without Docker:

```bash
cd BACK
mvn test
```

Spring Boot services expose health checks at `/actuator/health`. For example:

```bash
curl http://localhost:8081/actuator/health
```

The user service currently uses an in-memory H2 database for development, so its data is cleared when the service restarts. Docker volumes keep their legacy names so existing data can be reused. The PostgreSQL database credentials and Kafka cluster ID also remain unchanged for compatibility with existing data.

## Default service addresses

| Service | Address/host port |
|---|---|
| Frontend (Vite) | `http://localhost:5173` |
| API Gateway | `http://localhost:8080` |
| User service | `http://localhost:8081` |
| Song service | `http://localhost:8182` |
| Audio processing | `http://localhost:8083` |
| Social service | `http://localhost:8084` |
| Notification service | `http://localhost:8085` |
| Recommendation service | `http://localhost:8086` |
| Analytics service | `http://localhost:8087` |
| Search service | `http://localhost:8088` |
| Live service | `http://localhost:8089` |
| Kafka UI | `http://localhost:8090` |
| MinIO API / Console | `http://localhost:9000` / `http://localhost:9001` |
| Kafka Connect API | `http://localhost:18083` |

With the default development configuration, MinIO credentials are `minio_admin` / `minio_password`. Do not use these defaults in production.

## Main API endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `http://localhost:8081/api/auth/register` | Register a user |
| `POST` | `http://localhost:8081/api/auth/login` | Log in |
| `GET` | `http://localhost:8081/api/auth/me` | Get the current user (Bearer access token required) |
| `POST` | `http://localhost:8081/api/auth/refresh` | Refresh tokens |
| `GET` | `http://localhost:8080/api/youtube/search?q=...` | Search YouTube content |
| `GET` | `http://localhost:8080/api/youtube/trending?regionCodes=US` | Get trending content |

## Repository structure

```text
.
├── BACK/       # Spring Boot backend, Docker Compose, and infrastructure configuration
├── FRONT/      # React/Vite application
├── package.json
└── README.md
```

See [BACK/README.md](BACK/README.md) for more details about the backend and infrastructure.
