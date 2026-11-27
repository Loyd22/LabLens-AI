import ipaddress
import json
import logging
from contextvars import ContextVar
from time import perf_counter
from uuid import uuid4

from sqlalchemy.exc import SQLAlchemyError
from starlette.datastructures import Headers, MutableHeaders
from starlette.responses import JSONResponse

from app.core.config import Settings
from app.core.errors import AppError

logger = logging.getLogger("uvicorn.error")
request_id: ContextVar[str | None] = ContextVar("request_id", default=None)


def log_event(log: logging.Logger, **fields) -> None:
    log.info(json.dumps({"request_id": request_id.get(), **fields}))


def error_response(error: AppError) -> JSONResponse:
    return JSONResponse(
        {"error": error.message, "code": error.code, "requestId": request_id.get()}, status_code=error.status
    )


def _loopback(value: str) -> bool:
    try:
        return ipaddress.ip_address(value).is_loopback
    except ValueError:
        return False


class HttpBoundary:
    def __init__(self, app, settings: Settings):
        self.app = app
        self.settings = settings

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return
        token = request_id.set(uuid4().hex)
        start = perf_counter()
        status = 500
        category = None

        async def send_with_headers(message):
            nonlocal status
            if message["type"] == "http.response.start":
                status = message["status"]
                headers = MutableHeaders(scope=message)
                headers["Cache-Control"] = "no-store"
                headers["X-Request-ID"] = request_id.get()
            await send(message)

        try:
            headers = Headers(scope=scope)
            host = headers.get("host", "").split(":", maxsplit=1)[0]
            peer = (scope.get("client") or ("", 0))[0]
            if host not in {"localhost", "127.0.0.1"} or not (
                self.settings.container_local or _loopback(peer)
            ):
                raise AppError(403, "local_only", "This API is restricted to local development.")
            origin = headers.get("origin")
            if origin is not None and origin not in self.settings.cors_origins:
                raise AppError(403, "origin_denied", "This origin is not allowed.")
            if scope["method"] == "POST":
                limit = (
                    self.settings.upload_bytes + 64 * 1024
                    if scope["path"] == "/api/v1/documents/upload"
                    else 1024 * 1024
                )
                declared = headers.get("content-length")
                if declared and (not declared.isdecimal() or len(declared) > 12 or int(declared) > limit):
                    raise AppError(413, "body_size", "The request body is too large.")
                body = bytearray()
                while True:
                    part = await receive()
                    if part["type"] == "http.disconnect":
                        return
                    body.extend(part.get("body", b""))
                    if len(body) > limit:
                        raise AppError(413, "body_size", "The request body is too large.")
                    if not part.get("more_body"):
                        break

                replayed = False

                async def replay():
                    nonlocal replayed
                    if not replayed:
                        replayed = True
                        data = bytes(body)
                        body.clear()
                        return {"type": "http.request", "body": data, "more_body": False}
                    return await receive()

                await self.app(scope, replay, send_with_headers)
            else:
                await self.app(scope, receive, send_with_headers)
        except AppError as exc:
            category = exc.code
            await error_response(exc)(scope, receive, send_with_headers)
        except SQLAlchemyError:
            category = "database"
            await error_response(AppError(503, "database", "Report storage is unavailable."))(
                scope, receive, send_with_headers
            )
        except Exception:
            category = "unexpected"
            await error_response(AppError(500, "unexpected", "The request could not be completed."))(
                scope, receive, send_with_headers
            )
        finally:
            route = getattr(scope.get("route"), "path", "unmatched")
            log_event(
                logger,
                method=scope["method"],
                route=route,
                status=status,
                duration_ms=round((perf_counter() - start) * 1000),
                error=category or scope.get("state", {}).get("error_code"),
            )
            request_id.reset(token)
