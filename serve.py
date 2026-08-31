#!/usr/bin/env python3
"""Simple CORS static file server for the OpenList Live2D widget."""
import http.server
import os
import sys

PORT = int(os.environ.get("PORT", "8080"))
if len(sys.argv) > 1:
    PORT = int(sys.argv[1])
DIRECTORY = os.path.join(os.path.dirname(os.path.abspath(__file__)), "public")

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Cache-Control", "public, max-age=86400")
        super().end_headers()

    def log_message(self, format, *args):
        print("[%s] %s" % (self.log_date_time_string(), format % args))

with http.server.ThreadingHTTPServer(("", PORT), Handler) as httpd:
    print("Serving Live2D widget at http://0.0.0.0:%d/" % PORT)
    httpd.serve_forever()
