# syntax=docker/dockerfile:1
FROM maven:3.9-eclipse-temurin-25 AS build
WORKDIR /workspace
# Build context is the whole backend/ folder so Maven can see the full reactor
# (needed for -pl / -am to resolve the parent + sibling modules).
COPY . .
RUN mvn -q -pl analytics-service -am -DskipTests package

FROM eclipse-temurin:25-jre-alpine
WORKDIR /app
COPY --from=build /workspace/analytics-service/target/analytics-service.jar /app/app.jar
EXPOSE 8087
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
