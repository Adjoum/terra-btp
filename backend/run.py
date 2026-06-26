"""Lanceur de l'API compatible Windows.

Sous Windows, psycopg async ne fonctionne pas avec le ProactorEventLoop par
défaut. On installe le SelectorEventLoop AVANT de démarrer uvicorn.

Usage :  python run.py
"""

import asyncio
import sys

if sys.platform == "win32":
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())

import uvicorn  # noqa: E402  (import après le réglage du loop, volontaire)

if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host="127.0.0.1",
        port=8000,
        reload=True,
    )
