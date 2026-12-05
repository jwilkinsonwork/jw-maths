# stands in for GitHub Pages: serves /tmp/bu/dist with the same open CORS header GitHub sends
import http.server, functools, sys
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self): self.send_header("Access-Control-Allow-Origin", "*"); self.send_header("Cache-Control", "max-age=600"); super().end_headers()
    def log_message(self, *a): open("/tmp/bu/gh.log", "a").write(self.path + "\n")
http.server.ThreadingHTTPServer(("127.0.0.1", 8790), functools.partial(H, directory="/tmp/bu/dist")).serve_forever()
