import io

import pytest
from fastapi.testclient import TestClient

from pictalog.config import Settings
from pictalog.db import normalize_database_url
from pictalog.main import create_app
from pictalog.storage import S3Storage


class FakeClientError(Exception):
    def __init__(self, code: str):
        super().__init__(code)
        self.response = {"Error": {"Code": code}}


class FakeS3Client:
    def __init__(self):
        self.objects: dict[tuple[str, str], tuple[bytes, str]] = {}

    def put_object(self, *, Bucket: str, Key: str, Body: bytes, ContentType: str):
        self.objects[(Bucket, Key)] = (Body, ContentType)

    def get_object(self, *, Bucket: str, Key: str):
        if (Bucket, Key) not in self.objects:
            raise FakeClientError("NoSuchKey")
        data, content_type = self.objects[(Bucket, Key)]
        return {"Body": io.BytesIO(data), "ContentType": content_type}

    def head_object(self, *, Bucket: str, Key: str):
        if (Bucket, Key) not in self.objects:
            raise FakeClientError("404")
        return {}

    def delete_object(self, *, Bucket: str, Key: str):
        self.objects.pop((Bucket, Key), None)


def test_health_endpoint(client):
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json() == {"status": "ok"}


def test_normalize_database_url():
    assert normalize_database_url("postgres://u:p@host/db") == "postgresql+psycopg://u:p@host/db"
    assert normalize_database_url("postgresql://u:p@host/db") == "postgresql+psycopg://u:p@host/db"
    assert normalize_database_url("postgresql+psycopg://u:p@host/db") == "postgresql+psycopg://u:p@host/db"
    assert normalize_database_url("sqlite:///data/pictalog.db") == "sqlite:///data/pictalog.db"


def test_s3_storage_roundtrip_and_safety():
    client = FakeS3Client()
    storage = S3Storage("pictalog-files", client, prefix="prod")

    assert not storage.exists("img/a.webp")
    with pytest.raises(KeyError):
        storage.read("img/a.webp")

    storage.save("img/a.webp", b"webp-bytes", "image/webp")
    assert storage.exists("img/a.webp")
    assert storage.read("img/a.webp") == b"webp-bytes"
    assert ("pictalog-files", "prod/img/a.webp") in client.objects

    storage.delete("img/a.webp")
    assert not storage.exists("img/a.webp")

    with pytest.raises(KeyError):
        storage.read("../secret.txt")


def test_optional_web_dist_spa_fallback(tmp_path):
    dist = tmp_path / "dist"
    dist.mkdir()
    (dist / "index.html").write_text("<html>pictalog-spa</html>")
    (dist / "favicon.svg").write_text("<svg/>")

    settings = Settings(
        database_url=f"sqlite:///{tmp_path}/spa.db",
        storage_dir=tmp_path / "files",
        web_dist_dir=dist,
    )
    with TestClient(create_app(settings)) as c:
        assert c.get("/").text == "<html>pictalog-spa</html>"
        assert c.get("/c/some-token").text == "<html>pictalog-spa</html>"
        assert c.get("/favicon.svg").text == "<svg/>"
        assert c.get("/api/health").json() == {"status": "ok"}
        assert c.get("/api/does-not-exist").status_code == 404
