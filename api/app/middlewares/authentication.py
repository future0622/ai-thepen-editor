import logging
import os
from typing import Optional

import httpx
import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import SecurityScopes, HTTPAuthorizationCredentials, HTTPBearer

logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)
handler = logging.StreamHandler()
handler.setFormatter(logging.Formatter("%(asctime)s - %(name)s - %(levelname)s - %(message)s"))
handler.setLevel(logging.INFO)
logger.addHandler(handler)


AUTH0_DOMAIN = os.environ.get("AUTH0_DOMAIN")


class UnauthorizedException(HTTPException):
    def __init__(self, detail: str, **kwargs):
        """Returns HTTP 403"""
        super().__init__(status.HTTP_403_FORBIDDEN, detail=detail)


class UnauthenticatedException(HTTPException):
    def __init__(self):
        super().__init__(status_code=status.HTTP_401_UNAUTHORIZED, detail="Requires authentication")


class VerifyToken:
    """Does all the token verification using PyJWT"""

    def __init__(self):
        # This gets the JWKS from a given URL and does processing so you can
        # use any of the keys available
        jwks_url = f"https://{AUTH0_DOMAIN}/.well-known/jwks.json"
        self.jwks_client = jwt.PyJWKClient(jwks_url)

    async def verify(
        self, security_scopes: SecurityScopes, token: Optional[HTTPAuthorizationCredentials] = Depends(HTTPBearer())
    ):

        if token is None:
            raise UnauthenticatedException("Missing token")

        # This gets the 'kid' from the passed token
        try:
            signing_key = self.jwks_client.get_signing_key_from_jwt(token.credentials).key
        except jwt.exceptions.PyJWKClientError as error:
            raise UnauthorizedException(str(error))
        except jwt.exceptions.DecodeError as error:
            raise UnauthorizedException(str(error))

        try:
            payload = jwt.decode(
                token.credentials,
                signing_key,
                algorithms="RS256",
                audience=f"https://{AUTH0_DOMAIN}/api/v2/",
                issuer=f"https://{AUTH0_DOMAIN}/",
            )
        except Exception as error:
            raise UnauthorizedException(str(error))

        return payload["sub"]

    async def verify_email(
        self, security_scopes: SecurityScopes, token: Optional[HTTPAuthorizationCredentials] = Depends(HTTPBearer())
    ):

        if token is None:
            raise UnauthenticatedException("Missing token")

        # This gets the 'kid' from the passed token
        try:
            signing_key = self.jwks_client.get_signing_key_from_jwt(token.credentials).key
        except jwt.exceptions.PyJWKClientError as error:
            raise UnauthorizedException(str(error))
        except jwt.exceptions.DecodeError as error:
            raise UnauthorizedException(str(error))

        try:
            payload = jwt.decode(
                token.credentials,
                signing_key,
                algorithms="RS256",
                audience=f"https://{AUTH0_DOMAIN}/api/v2/",
                issuer=f"https://{AUTH0_DOMAIN}/",
            )
        except Exception as error:
            raise UnauthorizedException(str(error))

        auth0_user_id = payload["sub"]

        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    f"https://{AUTH0_DOMAIN}/api/v2/users/{auth0_user_id}",
                    headers={"Authorization": f"Bearer {token.credentials}"},
                )
                response.raise_for_status()
                email = response.json().get("email")
                return email
        except Exception as e:
            logger.error(e)

    async def verifyAPI(
        self, security_scopes: SecurityScopes, token: Optional[HTTPAuthorizationCredentials] = Depends(HTTPBearer())
    ):
        if token is None:
            raise UnauthenticatedException("Missing token")
        try:
            if not token.credentials in os.environ["API_KEYS"].split(","):
                raise UnauthorizedException("Invalid API key")
        except Exception as error:
            raise UnauthorizedException(str(error))
