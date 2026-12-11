# RouteWise backend

FastAPI gateway, ML ETA engine and OR-Tools route optimizer, packaged as one Python
project (`src/routewise`) managed with [uv](https://docs.astral.sh/uv/).

```bash
uv sync                                   # create .venv with runtime + dev deps
uv run uvicorn routewise.main:app --reload
uv run pytest -m "not integration"        # unit tests, no services needed
uv run pytest                             # all tests (start db + redis first)
uv run ruff check . && uv run ruff format --check .
```

Interactive API docs: http://localhost:8000/docs
