from contextlib import asynccontextmanager
from pathlib import Path
from tempfile import TemporaryDirectory

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException
from starlette.middleware.cors import CORSMiddleware

from app.ai.client import OpenAIProvider, Provider
from app.api import documents, reports
from app.core.budget import AiBudget
from app.core.config import Settings
from app.core.errors import AppError
from app.core.http import HttpBoundary, error_response
from app.db.session import database_engine
from app.documents.storage import UploadStorage
from app.services.documents import DocumentService


def create_app(settings: Settings | None = None, provider: Provider | None = None) -> FastAPI:
    settings = settings or Settings()

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        ai = provider or OpenAIProvider(settings)
        secret = settings.database_url
        engine = database_engine(secret.get_secret_value()) if secret is not None else None
        try:
            with TemporaryDirectory(prefix="lablens-uploads-") as temp:
                app.state.provider = ai
                app.state.engine = engine
                app.state.budget = AiBudget(settings.ai_requests_per_minute)
                storage = UploadStorage(Path(temp), settings.upload_bytes)
                app.state.documents = DocumentService(storage, ai, app.state.budget)
                yield
        finally:
            if engine is not None:
                engine.dispose()
            if isinstance(ai, OpenAIProvider):
                ai.close()

    app = FastAPI(title="LabLens AI API", version="1.0.0", lifespan=lifespan)
    app.add_middleware(HttpBoundary, settings=settings)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_methods=["GET", "POST", "DELETE"],
        allow_headers=["Content-Type"],
        expose_headers=["X-Request-ID"],
    )

    @app.exception_handler(RequestValidationError)
    async def validation_error(request: Request, exc: RequestValidationError):
        request.state.error_code = "invalid_request"
        return error_response(AppError(422, "invalid_request", "Check the submitted fields and try again."))

    @app.exception_handler(HTTPException)
    async def http_error(request: Request, exc: HTTPException):
        request.state.error_code = "http_error"
        message = "Resource not found." if exc.status_code == 404 else "The request could not be completed."
        return error_response(AppError(exc.status_code, "http_error", message))

    @app.get("/health", tags=["health"])
    def health() -> dict[str, str]:
        return {"status": "ok"}

    app.include_router(documents.router, prefix="/api/v1")
    app.include_router(reports.router, prefix="/api/v1")
    return app


app = create_app()
