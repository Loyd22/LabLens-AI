# LabLens AI architecture

## Before the split

The baseline was a modular Next.js application. Next.js rendered the pages and served six backend routes. Prisma managed PostgreSQL, Sharp processed uploads, and the OpenAI SDK handled extraction and explanation. The browser kept uploaded reports in memory and fetched saved reports separately. The baseline type check, lint, and production build passed.

The migration addresses the remaining cross-patient name matching, fallback report dates, legacy medical thresholds, process-local filesystem storage, global report access, and deployment coupling. No database was configured in the working environment. The migration tests use disposable PostgreSQL databases.

## Repository layout

```text
frontend/
  app/                       Next.js pages and layout
  components/                Shared views and chart indicators
  features/                  Document and report views, hooks, and API calls
  contracts/                 Zod response parsing and file selection validation
  lib/                       REST client and display helpers
  tests/                     Client and contract tests
  .env.example, Dockerfile, package.json, package-lock.json
backend/
  app/
    api/                     Versioned FastAPI routers and dependency composition
    core/                    Settings, local HTTP boundary, AI budget, safe errors and logs
    services/                Document and saved-report orchestration
    documents/               Pillow decoding, output conversion, and upload storage
    domain/                  Pure biomarker rules and normalization
    ai/                      SDK adapter, extraction, interpretation, prompts, schemas, evaluation
    db/                      SQLAlchemy models, engine, and legacy adoption tool
    repositories/            Data access and transactions
    schemas/                 Pydantic request and response models
  alembic/                   Baseline and additive PostgreSQL revisions
  tests/                     Unit and integration tests, synthetic extraction fixtures
  .env.example, Dockerfile, pyproject.toml, uv.lock
docs/                        Architecture, API, migration, and archival Prisma SQL
.github/workflows/           Independent frontend and backend CI jobs
docker-compose.yml           Local loopback-only development configuration
```

Pages, styles, components, and assets moved into `frontend/`. The route handlers, server services, Prisma client and schema, Sharp dependency, and Node OpenAI SDK were replaced by Python equivalents. The original SQL migration is archived for schema comparison and testing. The Next.js build contains pages and static assets. FastAPI owns the HTTP and database workflows.

Node 22 and Python 3.12 use separate dependency locks and environment examples. The frontend lock resolves Next.js 16.4.6. Backend versions are locked in `backend/uv.lock`. The synthetic report request in the API docs and the test fixtures replace the old Prisma seed command.

## Dependencies and data flow

```mermaid
flowchart TD
    UI[Next.js pages and React features] -->|REST and Zod parsing| API[FastAPI routers and Pydantic]
    API --> SERVICES[Application services]
    SERVICES --> DOMAIN[Pure biomarker rules]
    SERVICES --> DOCUMENTS[Pillow and temporary storage]
    SERVICES --> AI[Extraction and interpretation]
    AI --> PROVIDER[OpenAI SDK]
    SERVICES --> REPO[SQLAlchemy repository]
    REPO --> DB[(PostgreSQL)]
    ALEMBIC[Alembic] --> DB
```

```mermaid
sequenceDiagram
    participant Browser
    participant FastAPI
    participant Storage as Temporary storage / Pillow
    participant AI as OpenAI
    Browser->>FastAPI: Upload multipart image
    FastAPI->>Storage: Decode, validate and store
    FastAPI-->>Browser: Single-use document ID
    Browser->>FastAPI: Analyze document ID
    FastAPI->>Storage: Claim and remove upload, prepare PNG
    FastAPI->>AI: Image and extraction instructions
    AI-->>FastAPI: Schema-validated structured results
    FastAPI->>FastAPI: Classify with printed bounds
    FastAPI->>AI: Explain structured results
    FastAPI-->>Browser: Temporary report, transcript, explanation
```

For saved reports, the creation service writes the report and biomarkers in one transaction. The history service matches earlier records by explicit patient UUID, normalized marker name, and exact case-sensitive unit after trimming. Ambiguous duplicate markers are skipped. The report analysis service computes comparisons, releases the database connection before the AI request, and saves the returned explanation. The frontend receives status and historical chart points as API data. It formats them for display.

## Decisions and tradeoffs

- **Clinical semantics.** Classifications describe results relative to the printed bounds. Missing or invalid values or ranges produce `UNKNOWN`. Generic critical multipliers were removed. Date extraction returns null for missing or uncertain dates. Percentage change uses the magnitude of the previous value as the denominator and returns null for zero or non-finite results. Numerical direction carries no clinical benefit verdict.
- **Compatibility.** PostgreSQL keeps legacy IDs, timestamps, metadata, enum entries, and existing rows. FastAPI computes current classifications from stored values and ignores legacy critical and improvement labels in REST responses. Legacy reports have no patient key until a verified assignment is made in a future ownership workflow.
- **AI boundaries.** The extraction call uses the OpenAI SDK's strict structured-output parsing and Pydantic validation. The separate explanation call receives structured measurements and computed comparisons. It omits document text, images, names, and notes. Structured outputs help enforce shape. Extraction and explanations still require evaluation and review. [OpenAI structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs)
- **Temporary storage.** Each process owns a private temporary folder. Upload IDs expire after 30 minutes and are checked for containment and regular-file access. Processing claims an ID once and cleans files after reading. Stale uploads are pruned on subsequent access. Normal shutdown removes the process folder.
- **Local operation.** The services are independently buildable and runnable. The browser connects to FastAPI directly. Local mode checks host, source, and allowed origins. Compose uses loopback port mappings with a container networking override. An in-memory budget limits AI analysis starts and concurrent work for the single local process.
- **Observability.** HTTP logs include request ID, route template, status, duration, and error category. AI stage logs include model, duration, and token usage when supplied. Logs and errors omit request bodies, patient identifiers, credentials, and raw provider messages.

## Remaining work

1. Add authentication and per-report authorization before serving real patient data or exposing the API publicly. The local development process trusts the workstation user. Its patient key supports matching and carries no authorization.
2. Build a verified patient linking and review workflow before backfilling old reports. Add a human-review save flow if extracted reports should be persisted.
3. Establish consent, retention, audit, and storage policies. Abrupt process termination can leave its private temporary folder behind.
4. Evaluate extraction and interpretation against representative synthetic images and obtain clinical review before relying on output. The model can still misread values or be influenced by document content.
5. Add a shared rate limiter, durable storage, upload cleanup monitoring, and readiness probes when a deployment requires multiple workers. The local configuration uses one backend process and does not share pending upload IDs.

See the [API contract](api.md) and [database adoption guide](migration.md) for operational details.

## Verification

| Check | Result |
| --- | --- |
| Frontend | ESLint, TypeScript, two client contract tests, and the Next.js production build passed. The build lists the dashboard and report pages. |
| Backend | Ruff lint and format checks passed. All 23 pytest cases passed with disposable PostgreSQL 16 databases. The suite covers fresh and legacy migrations, patient isolation, persistence, uploads, and the mocked OpenAI SDK path. |
| Browser workflows | Headless Chrome verified direct REST requests, upload and nullable results, report list and detail, history charts, persisted analysis, and missing-report and network failures. The production frontend used FastAPI and a local OpenAI mock. |
| Containers | Both application images built. Docker Compose migrated an empty PostgreSQL volume, started both apps on loopback ports, and served the dashboard, health check, and empty saved report list. |
| Synthetic evaluation | Generated three reproducible PNGs and expected values for names, numbers, units, missing fields, and dates. Live model scoring requires a configured provider key. |
