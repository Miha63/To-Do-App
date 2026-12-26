# To-Do App

A TypeScript REST API for managing to-dos with Express, Prisma, and PostgreSQL.

## Architecture

- `src/modules/todos` contains the to-do routes, controller, service, repository, schemas, and types.
- `src/middleware` contains shared request validation and error handling.
- The routes validate `page` and `limit` with Zod. The repository converts them to Prisma's `skip` and `take`, and the service builds the pagination metadata.

## Run locally

1. Install dependencies with `npm ci`.
2. Set `DATABASE_URL` in `.env` to your PostgreSQL connection URL. Name search uses a generated column and requires PostgreSQL 13 or later with UTF-8 encoding.
3. Apply the migrations with `npx prisma migrate deploy` and generate the client with `npx prisma generate`.
4. Run `npm run dev`. The API is at `http://localhost:3000/api/todos` and Swagger UI is at `http://localhost:3000/api-docs`.

Use `npm run build` followed by `npm start` to run the compiled server.
