from sqlalchemy import create_engine
from sqlalchemy.engine import Engine


def database_engine(url: str) -> Engine:
    return create_engine(
        url, pool_pre_ping=True, connect_args={"options": "-c timezone=UTC", "connect_timeout": 5}
    )
