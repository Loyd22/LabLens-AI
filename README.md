# LabLens AI

LabLens AI turns laboratory report images into structured measurements and plain-language explanations. Use the Next.js dashboard to review extracted results or browse saved reports and compare measurements over time.

**Local development only.** Use synthetic reports and keep both services on loopback. Image analysis sends the uploaded image to OpenAI. Public deployment requires authentication and per-report authorization.

![LabLens AI dashboard homepage](image/header.png)

## What you can do

- **Analyze an image.** Upload a JPEG, PNG, GIF, or TIFF up to 10 MB. Review extracted test names, values, units, and printed reference ranges alongside the AI explanation. Results stay in the current browser page and clear when you reload.
- **Review saved reports.** Create synthetic reports through the FastAPI API and open them under **My Reports**. Historical charts compare measurements with the same patient key, normalized test name, and unit.

## Quick start with Docker

From the repository root, run the following with Docker Compose.

```sh
docker compose up --build
```

Compose starts PostgreSQL 16, applies the Alembic migrations, and starts the frontend and API. The app ports bind to loopback, and PostgreSQL is available within the Compose network.

Set `OPENAI_API_KEY` in your shell or in a `.env` file at the repository root before starting Compose to enable image analysis and saved-report explanations. The dashboard, API documentation, and saved-report storage work without an AI key.

| Service | Local address |
| --- | --- |
| Dashboard | [localhost:3000](http://localhost:3000) |
| Interactive API docs | [localhost:8000/docs](http://localhost:8000/docs) |
| API health check | [localhost:8000/health](http://localhost:8000/health) |

## Run without Docker

Use Node.js 22 or newer, Python 3.12, PostgreSQL, and [uv](https://docs.astral.sh/uv/getting-started/installation/).

### Backend

In `backend/`, copy `.env.example` to `.env` and set `DATABASE_URL` to a dedicated development database using `postgresql+psycopg://`. Set `OPENAI_API_KEY` if you want to run AI analysis. The extraction and interpretation models can also be configured in this file.

If you need a local PostgreSQL role and database, run these commands with an administrative role. Use the new role's password in `DATABASE_URL`.

```sh
createuser -h 127.0.0.1 -U postgres --pwprompt lablens
createdb -h 127.0.0.1 -U postgres --owner=lablens lablens
```

From `backend/`, install the locked dependencies, migrate the database, and start FastAPI. Follow the adoption steps before applying migrations to an existing Prisma database. [Database migration guide](docs/migration.md)

```sh
uv sync --locked --python 3.12
uv run --locked alembic upgrade head
uv run --locked uvicorn app.main:app --reload --host 127.0.0.1 --port 8000 --no-proxy-headers --no-access-log
```

### Frontend

From the repository root in a separate terminal, start the dashboard. The frontend defaults to `http://localhost:8000`. To use a different local API address, copy `frontend/.env.example` to `frontend/.env.local` and set `NEXT_PUBLIC_API_BASE_URL` before starting the frontend.

```sh
cd frontend
npm ci
npm run dev
```

## Try a synthetic report

- **Image analysis.** With an OpenAI key configured, select the bundled image in **Analyze a report** and choose **Analyze document**. [Synthetic report image](backend/tests/fixtures/images/dated-units.png)
- **Saved reports and trends.** In the interactive API docs, submit the synthetic JSON example to `POST /api/v1/reports`. Submit it again with a different report date and value, keeping the patient key, test name, and unit the same. Open or refresh the dashboard and select the newer report under **My Reports** to see the comparison. [Synthetic JSON example](docs/api.md#synthetic-report-example)

## Tech stack

- `frontend/` uses Next.js, React, TypeScript, Zod, and Recharts.
- `backend/` uses FastAPI, Pydantic, Pillow, and the OpenAI SDK for image extraction and explanation.
- PostgreSQL stores saved reports. SQLAlchemy handles database access, and Alembic manages schema migrations.

## Checks

From `frontend/`, run the same checks as CI.

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

From `backend/`, run the following. Automated tests mock OpenAI. Set the disposable database URLs to include the PostgreSQL integration tests. [Test database setup](docs/migration.md#test-databases)

```sh
uv run --locked --extra test ruff check .
uv run --locked --extra test ruff format --check .
uv run --locked --extra test pytest -q
```

From `backend/`, run `uv run --locked python -m app.ai.evaluate` to regenerate the three synthetic evaluation images. Add `--live` with an OpenAI key to score extraction against the known fixture values.

## Documentation

- [Architecture, data flow, and operational limits](docs/architecture.md)
- [REST API and endpoint mapping](docs/api.md)
- [Database adoption, verification, and rollback](docs/migration.md)

## Contributing

1. Fork the repository.
2. Create a feature branch.
3. Make your changes and run the checks for the affected application.
4. Submit a pull request.

## License

This project is licensed under the MIT License.

## Medical disclaimer

LabLens AI is for informational use. Consult a qualified healthcare professional for medical decisions.
