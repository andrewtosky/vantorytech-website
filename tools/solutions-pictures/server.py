# Local only: shows the picture maker in a browser and saves the pictures it sends back.
# From the repository root: python3 tools/solutions-pictures/server.py
import http.server, os, re
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT, PORT = os.path.join(ROOT, 'pictures-out'), 3018
os.makedirs(OUT, exist_ok=True)


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def do_POST(self):
        name, size = os.path.basename(self.path), int(self.headers.get('Content-Length', '0'))
        if not re.fullmatch(r'[a-z0-9-]+\.(png|json)', name) or size > 60_000_000: return self.send_error(400)
        with open(os.path.join(OUT, name), 'wb') as f: f.write(self.rfile.read(size))
        self.send_response(200); self.send_header('Content-Length', '2'); self.end_headers(); self.wfile.write(b'ok')


print('Open http://localhost:%d/tools/solutions-pictures/index.html' % PORT)
http.server.ThreadingHTTPServer(('127.0.0.1', PORT), Handler).serve_forever()
