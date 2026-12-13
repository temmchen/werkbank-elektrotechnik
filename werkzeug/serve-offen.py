# Vorschau für die Entwicklung: liefert die Werkbank ohne Anmeldung (shared/zugang.json wird als „aus“ ausgegeben).
# Aufruf: python3 werkzeug/serve-offen.py   → http://127.0.0.1:8744/
import http.server, os, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
class H(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.split('?')[0] == '/shared/zugang.json':
            b = b'{ "server": "", "aktiv": false }'
            self.send_response(200); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b); return
        super().do_GET()
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
http.server.ThreadingHTTPServer(('127.0.0.1', 8744), H).serve_forever()
