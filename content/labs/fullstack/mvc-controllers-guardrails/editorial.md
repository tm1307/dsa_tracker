# MVC Controllers, Schema Validation & Role Guards

- **Schema Guardrail**: Validate required fields, types, and lengths before running domain logic.
- **Thin Controller**: Map transport inputs/outputs to status codes (`400`, `404`, `200`) while delegating work to a service.
- **Role Guard (RBAC)**: Fail closed with `401` (unauthenticated) and `403` (forbidden) before entering protected handlers.
