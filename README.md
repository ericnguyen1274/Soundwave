# Soundwave

[English version](README.en.md)

Soundwave là ứng dụng nghe nhạc với giao diện React và backend Spring Boot theo kiến trúc microservices. Dự án hiện đang trong quá trình phát triển; một số service backend vẫn là khung nền tảng.

## Tính năng hiện có

- Đăng ký, đăng nhập và duy trì phiên đăng nhập bằng access/refresh token.
- Giao diện khám phá nhạc với các mục bài hát, thịnh hành, album, nghệ sĩ, thể loại, playlist, yêu thích, lịch sử và livestream.
- API Gateway tích hợp tìm kiếm và danh sách thịnh hành từ YouTube.
- Hạ tầng phát triển gồm PostgreSQL, Kafka, Debezium, Redis, MinIO và Kafka UI.

## Công nghệ

- **Frontend:** React 18, Vite, Tailwind CSS, hls.js.
- **Backend:** Java 17, Spring Boot 3.3, Maven.
- **Hạ tầng:** Docker Compose, PostgreSQL, Kafka (KRaft), Debezium, Redis và MinIO.

## Yêu cầu

- Node.js và npm.
- Docker Desktop hoặc Docker Engine với Docker Compose.
- Java 17 và Maven (chỉ cần nếu muốn build/chạy backend ngoài Docker).
- YouTube Data API key để sử dụng các API tìm kiếm và thịnh hành.

## Chạy ứng dụng

### 1. Khởi chạy backend và hạ tầng

```bash
cd BACK
YOUTUBE_API_KEY=your_youtube_data_api_key docker compose up -d --build
```

Thay `your_youtube_data_api_key` bằng API key của bạn. Không commit API key hoặc lưu key thật vào README. Nếu chưa cấu hình key, các endpoint tích hợp YouTube sẽ không hoạt động; các service khác vẫn có thể được khởi chạy.

Nếu đang chạy stack Melodicity cũ, hãy dừng các container cũ trước khi khởi chạy Soundwave:

```bash
docker compose -p melodicity down
```

Lệnh trên không xóa Docker volumes; không thêm `-v` nếu cần giữ dữ liệu hiện có.

Kiểm tra các container:

```bash
docker compose ps
```

Dừng các container:

```bash
docker compose down
```

### 2. Khởi chạy frontend

Từ thư mục gốc của repository:

```bash
npm ci
npm run dev
```

Mở URL Vite hiển thị trong terminal (thường là `http://localhost:5173`). Frontend xác thực trực tiếp với user service tại `http://localhost:8081`.

### Build frontend

```bash
npm run build
```

## Backend độc lập

Có thể build và kiểm tra backend bằng Maven mà không cần Docker:

```bash
cd BACK
mvn test
```

Các service Spring Boot cung cấp health check tại `/actuator/health`. Ví dụ:

```bash
curl http://localhost:8081/actuator/health
```

User service hiện dùng cơ sở dữ liệu H2 trong bộ nhớ để phát triển; dữ liệu sẽ bị xóa khi service khởi động lại. Docker volumes, thông tin đăng nhập PostgreSQL và Kafka cluster ID được giữ nguyên để tương thích với dữ liệu hiện có.

## Các địa chỉ dịch vụ mặc định

| Dịch vụ | Địa chỉ/cổng trên máy host |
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

Thông tin đăng nhập MinIO khi chạy cấu hình mặc định dành cho phát triển là `minio_admin` / `minio_password`. Không sử dụng các thông tin mặc định này trong môi trường production.

## API chính

| Phương thức | Endpoint | Mô tả |
|---|---|---|
| `POST` | `http://localhost:8081/api/auth/register` | Tạo tài khoản |
| `POST` | `http://localhost:8081/api/auth/login` | Đăng nhập |
| `GET` | `http://localhost:8081/api/auth/me` | Lấy thông tin người dùng hiện tại (Bearer access token) |
| `POST` | `http://localhost:8081/api/auth/refresh` | Làm mới token |
| `GET` | `http://localhost:8080/api/youtube/search?q=...` | Tìm kiếm nội dung YouTube |
| `GET` | `http://localhost:8080/api/youtube/trending?regionCodes=US` | Lấy danh sách thịnh hành |

## Cấu trúc repository

```text
.
├── BACK/       # Backend Spring Boot, Docker Compose và cấu hình hạ tầng
├── FRONT/      # Ứng dụng React/Vite
├── package.json
└── README.md
```

Xem [BACK/README.md](BACK/README.md) để biết thêm chi tiết về backend và hạ tầng.
