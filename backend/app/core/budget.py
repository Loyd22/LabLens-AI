from collections import deque
from contextlib import contextmanager
from threading import BoundedSemaphore, Lock
from time import monotonic

from app.core.errors import AppError


class AiBudget:
    def __init__(self, per_minute: int):
        self.per_minute = per_minute
        self.recent: deque[float] = deque()
        self.lock = Lock()
        self.running = BoundedSemaphore(2)

    @contextmanager
    def slot(self):
        if not self.running.acquire(blocking=False):
            raise AppError(429, "ai_busy", "AI analysis is busy. Try again shortly.")
        try:
            with self.lock:
                now = monotonic()
                while self.recent and now - self.recent[0] >= 60:
                    self.recent.popleft()
                if len(self.recent) >= self.per_minute:
                    raise AppError(429, "ai_limit", "AI analysis limit reached. Try again in a minute.")
                self.recent.append(now)
            yield
        finally:
            self.running.release()
