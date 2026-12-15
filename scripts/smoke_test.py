import json
import os
import sys
import urllib.request

BACKEND_URL = os.getenv("BACKEND_URL", "https://nadiar-96-llm-evaluation-platform.hf.space").rstrip("/")
FRONTEND_URL = os.getenv("FRONTEND_URL", "https://llm-evaluation-platform-kappa.vercel.app/").rstrip("/")


def check_endpoint(url: str, expected_substring: str | None = None) -> None:
    req = urllib.request.Request(url, headers={"User-Agent": "llm-eval-smoke-test/1.0"})
    with urllib.request.urlopen(req, timeout=45) as resp:
        if resp.status != 200:
            raise RuntimeError(f"Expected 200 from {url}, got {resp.status}")
        body = resp.read().decode("utf-8", errors="replace")
        if expected_substring and expected_substring not in body:
            raise RuntimeError(f"Missing '{expected_substring}' in response from {url}")
    print(f"[PASS] {url} -> 200 OK")


def main() -> None:
    check_endpoint(f"{BACKEND_URL}/", "LLM Evaluation Platform API")
    check_endpoint(f"{BACKEND_URL}/docs", "Swagger UI")

    req = urllib.request.Request(f"{BACKEND_URL}/models")
    with urllib.request.urlopen(req, timeout=30) as resp:
        models = json.loads(resp.read().decode("utf-8"))
        if not models:
            raise RuntimeError("GET /models returned empty registry")
    print(f"[PASS] {BACKEND_URL}/models -> {len(models)} models active")

    check_endpoint(FRONTEND_URL, "Control Room")
    print("\nAll production smoke tests passed!")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"[FAIL] Smoke test failed: {exc}", file=sys.stderr)
        sys.exit(1)
