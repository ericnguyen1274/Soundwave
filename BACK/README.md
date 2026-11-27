# Melodicity Backend — Sprint 0 (Infra Skeleton)

Hạ tầng nền + khung 10 service Spring Boot rỗng, mỗi service chỉ có
`/actuator/health`. Chưa có business logic — logic thật sẽ được thêm dần
theo từng sprint trong backlog.

## Thành phần

| Thành phần | Image | Port (host) |
|---|---|---|
| Postgres 16 (`wal_level=logical`) | `postgres:16-alpine` | 5432 |
| Kafka (KRaft, không cần Zookeeper) | `apache/kafka:3.7.0` | 9092 |
| Kafka Connect + Debezium | `debezium/connect:2.7` | 18083 (REST API) |
| Kafka UI (xem topic/message) | `provectuslabs/kafka-ui` | 8090 |
| Redis | `redis:7-alpine` | 6379 |
| MinIO (S3-compatible) | `minio/minio` | 9000 (API), 9001 (console) |
| api-gateway | Spring Boot | 8080 |
| user-service | Spring Boot | 8081 |
| song-service | Spring Boot | 8082 |
| audio-processing-service | Spring Boot | 8083 |
| social-service | Spring Boot | 8084 |
| notification-service | Spring Boot | 8085 |
| recommendation-service | Spring Boot | 8086 |
| analytics-service | Spring Boot | 8087 |
| search-service | Spring Boot | 8088 |
| live-service | Spring Boot | 8089 |

## Chạy thử

```bash
cp .env.example .env
docker compose up -d --build
```

Lần build đầu sẽ chậm (Maven tải dependency cho từng module). Các lần sau
Docker cache layer nên nhanh hơn nhiều.

## Definition of Done — kiểm tra

**1. Toàn bộ hạ tầng lên healthy:**

```bash
docker compose ps
```

Tất cả service phải ở trạng thái `running`/`healthy`.

**2. Mỗi Spring Boot service trả 200 OK ở /actuator/health:**

```bash
for port in 8080 8081 8082 8083 8084 8085 8086 8087 8088 8089; do
  echo "port $port:"; curl -s http://localhost:$port/actuator/health; echo
done
```

Kết quả mong đợi mỗi dòng: `{"status":"UP"}`.

**3. Debezium kết nối được tới Postgres (chưa cần outbox event thật):**

```bash
# Đăng ký connector
curl -X POST -H "Content-Type: application/json" \
  --data @infra/debezium-connector.json \
  http://localhost:18083/connectors

# Kiểm tra trạng thái
curl http://localhost:18083/connectors/melodicity-postgres-connector/status
```

`connector.state` và `tasks[0].state` phải là `RUNNING`. Bảng
`outbox_events` được tạo sẵn qua `infra/postgres-init.sql` — hiện đang
rỗng, chỉ để chứng minh pipeline CDC chạy được. Event thật
(`SongUploaded`, `SongLiked`...) sẽ được service ghi vào từ **Sprint 2**.

**4. MinIO console:** mở `http://localhost:9001`, đăng nhập bằng
`MINIO_ROOT_USER` / `MINIO_ROOT_PASSWORD` trong `.env`.

**5. Kafka UI:** mở `http://localhost:8090` để xem cluster/topic.

## Cấu trúc thư mục

```
BACK/
├── docker-compose.yml
├── .env.example
├── pom.xml                    # parent POM, multi-module (nam ngay o root)
├── infra/
│   ├── postgres-init.sql      # tao bang outbox_events toi thieu
│   └── debezium-connector.json
├── .github/workflows/ci.yml   # build + test Maven tren GitHub Actions
├── api-gateway/
├── user-service/
├── song-service/
├── audio-processing-service/
├── social-service/
├── notification-service/
├── recommendation-service/
├── analytics-service/
├── search-service/
└── live-service/
```

Mỗi module con có cấu trúc giống nhau:

```
<service>/
├── pom.xml
├── Dockerfile
├── src/<Xxx>ServiceApplication.java
└── resources/application.yml
```

(`pom.xml` khai báo `sourceDirectory: src` và `resources: resources` để Maven
build đúng theo layout phẳng này, thay vì mặc định `src/main/java`.)

## Build/test không cần Docker

```bash
mvn -q -DskipTests package     # build tất cả module (chạy ngay ở root BACK/)
mvn test                       # chạy test
mvn -pl user-service spring-boot:run   # chạy riêng 1 service
```

## Điểm cần lưu ý (đúng như note trong roadmap)

- Kafka Connect / Debezium là phần **dễ tốn thời gian debug nhất** ở
  Sprint 0–2 (thường do quyền replication trên Postgres, hoặc
  `plugin.name` không khớp). Nếu connector không lên `RUNNING`, xem log:
  `docker compose logs kafka-connect`.
- Toàn bộ service hiện tại **không có business logic**, chỉ nhằm chứng
  minh: hạ tầng chạy được, mỗi service build/deploy độc lập, healthcheck
  hoạt động, CI build được toàn bộ reactor.
- Schema Registry (Confluent/Apicurio) **chưa** đưa vào Sprint 0 — sẽ
  thêm khi bắt đầu định nghĩa schema Avro/Protobuf thật cho event
  (khoảng Sprint 2–3).

## Sprint tiếp theo

→ **Sprint 1 — User Service**: đăng ký/đăng nhập email+password, OAuth
Google, JWT (access + refresh token), CRUD profile. Xem backlog để biết
chi tiết US-1.1 → US-1.4.
