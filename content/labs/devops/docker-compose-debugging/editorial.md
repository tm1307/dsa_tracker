# Docker & Compose: Caching, Commands & Audits

- **Debug fast**: `docker exec -it <id> sh`, `docker logs -f <id>`, `docker compose up -d --build`.
- **Cache smart**: Copy lockfiles and install dependencies before `COPY . .`.
- **Run safely**: Always specify a non-root `USER` and avoid colliding host ports in Compose.
