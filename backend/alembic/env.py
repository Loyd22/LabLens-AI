from alembic import context
from app.core.config import Settings
from app.db.models import Base
from app.db.session import database_engine


def migrate(connection):
    context.configure(connection=connection, target_metadata=Base.metadata, transaction_per_migration=True)
    with context.begin_transaction():
        context.run_migrations()


connection = context.config.attributes.get("connection")
if connection is not None:
    migrate(connection)
else:
    secret = Settings().database_url
    if secret is None:
        raise RuntimeError("Set DATABASE_URL before running Alembic.")
    url = secret.get_secret_value()
    if context.is_offline_mode():
        context.configure(
            url=url, target_metadata=Base.metadata, literal_binds=True, transaction_per_migration=True
        )
        with context.begin_transaction():
            context.run_migrations()
    else:
        engine = database_engine(url)
        try:
            with engine.connect() as connection:
                migrate(connection)
        finally:
            engine.dispose()
