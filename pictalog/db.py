from collections.abc import Iterator
from pathlib import Path

from fastapi import Request
from sqlalchemy import Engine, create_engine, inspect, text
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker


class Base(DeclarativeBase):
    pass


def normalize_database_url(url: str) -> str:
    """Ensure Postgres connection strings use the installed psycopg v3 driver."""
    if url.startswith("postgres://"):
        return "postgresql+psycopg://" + url.removeprefix("postgres://")
    if url.startswith("postgresql://"):
        return "postgresql+psycopg://" + url.removeprefix("postgresql://")
    return url


def ensure_schema(engine: Engine) -> None:
    """Create missing tables and apply idempotent column migrations for existing databases."""
    Base.metadata.create_all(engine)
    inspector = inspect(engine)
    if "catalogs" in inspector.get_table_names():
        columns = {col["name"] for col in inspector.get_columns("catalogs")}
        if "dye" not in columns:
            with engine.begin() as conn:
                conn.execute(text("ALTER TABLE catalogs ADD COLUMN dye VARCHAR(20)"))


def make_engine(url: str) -> Engine:
    url = normalize_database_url(url)
    if url.startswith("sqlite:///"):
        Path(url.removeprefix("sqlite:///")).parent.mkdir(parents=True, exist_ok=True)
        return create_engine(url, connect_args={"check_same_thread": False})
    return create_engine(url, pool_pre_ping=True)


def make_sessionmaker(engine: Engine) -> sessionmaker[Session]:
    return sessionmaker(engine, expire_on_commit=False)


def get_db(request: Request) -> Iterator[Session]:
    with request.app.state.sessionmaker() as db:
        yield db
