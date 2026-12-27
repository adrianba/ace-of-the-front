"""Ace of the Front's dependency-free local web server."""

import argparse
import socket
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import ClassVar

STATIC_DIR = Path(__file__).with_name("static")


class GameHandler(SimpleHTTPRequestHandler):
    extensions_map: ClassVar[dict[str, str]] = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".mjs": "text/javascript",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(STATIC_DIR), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()


def create_server(host: str = "127.0.0.1", port: int = 8000) -> ThreadingHTTPServer:
    family = socket.getaddrinfo(
        host or None, port, type=socket.SOCK_STREAM, flags=socket.AI_PASSIVE
    )[0][0]

    class AddressFamilyServer(ThreadingHTTPServer):
        address_family = family

    return AddressFamilyServer((host, port), GameHandler)


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Fly Ace of the Front in your browser."
    )
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    with create_server(args.host, args.port) as server:
        host = f"[{args.host}]" if ":" in args.host else args.host
        print(f"Ace of the Front: http://{host}:{server.server_port}", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\nFlight ended.")
