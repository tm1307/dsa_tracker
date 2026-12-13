# Project: Authenticated Full-Stack Notes API

Your capstone backend ties together sessions, cookies, CRUD, search, and authorization:
- `POST /signup`: issues an `HttpOnly; SameSite=Lax; Path=/` cookie session.
- `POST /notes`: requires auth and validates non-empty titles.
- `GET /notes?q=`: isolates notes per user and filters case-insensitively.
- `DELETE /notes/:id`: enforces ownership (`403 Forbidden`) and handles missing IDs (`404`).
