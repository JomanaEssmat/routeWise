from collections.abc import AsyncIterator

import pytest
from httpx import ASGITransport, AsyncClient

from routewise.cache import close_redis
from routewise.db import dispose_engine
from routewise.main import create_app


@pytest.fixture
async def client() -> AsyncIterator[AsyncClient]:
    app = create_app()
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
        yield c
    # Each test runs in its own event loop; drop pooled connections bound to the old loop.
    await dispose_engine()
    await close_redis()
