from inspect import signature
from typing import TYPE_CHECKING
from typing import Union

from httpx import AsyncClient
from httpx import Client
from httpx import Limits

from src.custom import MAX_WORKERS
from src.custom import TIMEOUT
from src.custom import USERAGENT
from src.tools import TikTokDownloaderError
from .capture import capture_error_params
from .retry import PrivateRetry

if TYPE_CHECKING:
    from src.record import BaseLogger
    from src.record import LoggerManager
    from src.testers import Logger

__all__ = [
    "request_params",
    "create_client",
    "prepare_proxy_kwargs",
]


def _detect_proxy_param(factory) -> str | None:
    params = signature(factory).parameters
    if "proxy" in params:
        return "proxy"
    if "proxies" in params:
        return "proxies"
    return None


_ASYNC_PROXY_PARAM = _detect_proxy_param(AsyncClient.__init__)
_CLIENT_PROXY_PARAM = _detect_proxy_param(Client.__init__)


def prepare_proxy_kwargs(value, *, for_async=True) -> dict:
    if value is None:
        return {}
    param = _ASYNC_PROXY_PARAM if for_async else _CLIENT_PROXY_PARAM
    if param is None:
        return {}
    if param == "proxy" and isinstance(value, dict):
        value = value.get("https://") or value.get("http://")
    return {param: value}


def create_client(
        user_agent=USERAGENT,
        timeout=TIMEOUT,
        headers: dict = None,
        max_connections=MAX_WORKERS,
        *args,
        **kwargs,
) -> AsyncClient:
    proxy_value = kwargs.pop("proxy", None)
    if proxy_value is None:
        proxy_value = kwargs.pop("proxies", None)
    proxy_kwargs = prepare_proxy_kwargs(proxy_value, for_async=True)
    return AsyncClient(
        headers=headers or {"User-Agent": user_agent, },
        timeout=timeout,
        follow_redirects=True,
        verify=False,
        limits=Limits(max_connections=max_connections),
        *args,
        **proxy_kwargs,
        **kwargs,
    )


async def request_params(
        logger: Union["BaseLogger", "LoggerManager", "Logger",],
        url: str,
        method: str = "POST",
        params: dict | str = None,
        data: dict | str = None,
        useragent=USERAGENT,
        timeout=TIMEOUT,
        headers: dict = None,
        resp="headers",
        proxy: str = None,
        proxies: dict = None,
        **kwargs,
):
    proxy_value = proxy if proxy is not None else proxies
    proxy_kwargs = prepare_proxy_kwargs(proxy_value, for_async=False)
    with Client(
            headers=headers or {
                "User-Agent": useragent,
                "Content-Type": "application/json; charset=utf-8",
                # "Referer": "https://www.douyin.com/"
            },
            follow_redirects=True,
            timeout=timeout,
            verify=False,
            **proxy_kwargs,
    ) as client:
        return await request(
            logger,
            client,
            method,
            url,
            resp,
            params=params,
            data=data,
            **kwargs,
        )


@PrivateRetry.retry_lite
@capture_error_params
async def request(logger: Union["BaseLogger", "LoggerManager", "Logger",],
                  client: Client,
                  method: str,
                  url: str,
                  resp="json",
                  **kwargs,
                  ):
    response = client.request(method, url, **kwargs)
    response.raise_for_status()
    match resp:
        case "headers":
            return response.headers
        case "text":
            return response.text
        case "content":
            return response.content
        case "json":
            return response.json()
        case "url":
            return str(response.url)
        case "response":
            return response
        case _:
            raise TikTokDownloaderError
