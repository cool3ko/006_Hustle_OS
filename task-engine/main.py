"""
Entrypoint: runs the gRPC server on a background thread and the REST
(FastAPI) server on the main thread, so one container/process serves both
protocols, as advertised on the HustleOS CV line for this migration.
"""
import logging
import os
import threading

import uvicorn

from app.grpc_server import serve as serve_grpc
from app.rest_api import app

logging.basicConfig(level=logging.INFO)


def main():
    grpc_port = int(os.getenv("GRPC_PORT", "50051"))
    rest_port = int(os.getenv("REST_PORT", "8001"))

    grpc_server = serve_grpc(grpc_port)
    threading.Thread(target=grpc_server.wait_for_termination, daemon=True).start()

    uvicorn.run(app, host="0.0.0.0", port=rest_port)


if __name__ == "__main__":
    main()
