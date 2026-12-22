FROM maven:3.9.16-eclipse-temurin-21 AS build
WORKDIR /workspace
COPY . .
RUN chmod +x mvnw && ./mvnw clean package -DskipTests

FROM eclipse-temurin:21-jre
WORKDIR /app
RUN useradd --system --uid 10001 aurora
COPY --from=build /workspace/target/aurora-server.jar /app/aurora-server.jar
USER aurora
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/aurora-server.jar"]
