from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import os


ROOT = Path(__file__).resolve().parents[1]
PORT = 5501


class UTF8Handler(SimpleHTTPRequestHandler):
    def guess_type(self, path):
        guessed = super().guess_type(path)
        content_type = guessed or "application/octet-stream"
        if "charset=" in content_type:
            return content_type
        if content_type.startswith("text/"):
            return f"{content_type}; charset=utf-8"
        if content_type in {"application/javascript", "application/json"}:
            return f"{content_type}; charset=utf-8"
        return content_type


def main():
    os.chdir(ROOT)
    server = ThreadingHTTPServer(("127.0.0.1", PORT), UTF8Handler)
    print(f"Servidor UTF-8 em http://127.0.0.1:{PORT}")
    print(f"Diretório: {ROOT}")
    server.serve_forever()


if __name__ == "__main__":
    main()
