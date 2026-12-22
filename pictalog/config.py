from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="PICTALOG_")

    database_url: str = "sqlite:///data/pictalog.db"
    storage_dir: Path = Path("data/files")
    secret_key: str = "dev-secret-change-me-before-going-online"
    worker_token: str = "dev-worker-token"
    max_upload_mb: int = 25
    token_days: int = 30

    # Optional S3-compatible object storage (e.g. Supabase Storage S3, Cloudflare R2, AWS S3).
    # When s3_bucket is set, files are stored in S3 instead of local disk.
    s3_bucket: str | None = None
    s3_endpoint_url: str | None = None
    s3_region: str = "auto"
    s3_access_key_id: str | None = None
    s3_secret_access_key: str | None = None
    s3_prefix: str = ""

    # Comma-separated allowed browser origins (e.g. "https://harigovind777.github.io"), or "*".
    cors_origins: str = "*"

    # Optional built frontend directory to serve directly from FastAPI.
    web_dist_dir: Path | None = None
