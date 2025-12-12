import pytest
from starlette.testclient import TestClient
from starlette.middleware.sessions import SessionMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse

# Ideally, import your actual SECRET_KEY from your config settings
SECRET_KEY = "super-secret-key"


@pytest.fixture
def set_session(client: TestClient):
    """
    Fixture that returns a function to update the TestClient's session.
    It spins up a temporary mini-app to sign the cookie correctly.
    """

    def _update_session(session_data: dict):
        # 1. Define a minimal ASGI app that just sets the session
        async def mock_endpoint(scope, receive, send):
            request = Request(scope, receive)
            request.session.update(session_data)
            response = JSONResponse({"message": "session_set"})
            await response(scope, receive, send)

        # 2. Wrap it with the exact same middleware your app uses
        # Ensure 'secret_key' matches your main app config
        wrapped_app = SessionMiddleware(mock_endpoint, secret_key=SECRET_KEY)

        # 3. Use a throwaway client to generate the signed cookie
        with TestClient(wrapped_app) as temp_client:
            temp_client.get("/")
            # 4. Transfer the specific 'session' cookie to your main client
            if "session" in temp_client.cookies:
                client.cookies.set("session", temp_client.cookies["session"])

    return _update_session
