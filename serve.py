# 本地静态服务：给 dist 目录加 no-store，避免浏览器拿旧的 wenling-2.5.4.js
import functools
import http.server

PORT = 8777
ROOT = 'Majiang/dist'


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, max-age=0')
        self.send_header('Pragma', 'no-cache')
        super().end_headers()

    def log_message(self, *args):
        pass


if __name__ == '__main__':
    handler = functools.partial(Handler, directory=ROOT)
    with http.server.ThreadingHTTPServer(('127.0.0.1', PORT), handler) as httpd:
        print(f'serving {ROOT} at http://127.0.0.1:{PORT}/ (no-store)')
        httpd.serve_forever()
