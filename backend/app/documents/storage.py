import re
import stat
from pathlib import Path
from threading import Lock
from time import time
from uuid import uuid4

from app.core.errors import AppError

ID = re.compile(r"[a-f0-9]{32}")
TTL_SECONDS = 30 * 60
MAX_PENDING = 24


class UploadStorage:
    def __init__(self, root: Path, max_bytes: int):
        self.root = root.resolve(strict=True)
        self.max_bytes = max_bytes
        self.lock = Lock()

    def _path(self, key: str) -> Path:
        if not ID.fullmatch(key):
            raise AppError(400, "invalid_document_id", "Invalid document identifier.")
        return self.root / key

    def _prune(self) -> int:
        count = 0
        cutoff = time() - TTL_SECONDS
        for path in self.root.iterdir():
            if not ID.fullmatch(path.name):
                continue
            info = path.lstat()
            if not stat.S_ISREG(info.st_mode) or info.st_mtime < cutoff:
                if not stat.S_ISDIR(info.st_mode):
                    path.unlink()
            else:
                count += 1
        return count

    def save(self, content: bytes) -> str:
        key = uuid4().hex
        path = self._path(key)
        try:
            with self.lock:
                if self._prune() >= MAX_PENDING:
                    raise AppError(
                        429, "upload_limit", "Too many pending uploads. Analyze an upload or try later."
                    )
                file = path.open("xb")
                try:
                    with file:
                        file.write(content)
                except OSError:
                    path.unlink(missing_ok=True)
                    raise
        except OSError:
            raise AppError(503, "storage", "Temporary document storage is unavailable.") from None
        return key

    def consume(self, key: str) -> bytes:
        source = self._path(key)
        claim = self.root / ("processing-" + uuid4().hex)
        try:
            with self.lock:
                self._prune()
                source.rename(claim)
            try:
                info = claim.lstat()
                if (
                    not stat.S_ISREG(info.st_mode)
                    or info.st_nlink != 1
                    or not 0 < info.st_size <= self.max_bytes
                ):
                    raise AppError(400, "invalid_document", "Invalid uploaded document.")
                return claim.read_bytes()
            finally:
                claim.unlink(missing_ok=True)
        except FileNotFoundError:
            raise AppError(404, "document_not_found", "Upload this document again.") from None
        except OSError:
            raise AppError(503, "storage", "Temporary document storage is unavailable.") from None
