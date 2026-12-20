"""Local static server for the Elderwood game and Captain's Chart."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser


class GameAssets(SimpleHTTPRequestHandler):
    def end_headers(self):
        # Always revalidate module imports after a local edit.
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()


class GameServer(ThreadingHTTPServer):
    # A cold load requests the entire Three.js module graph in parallel.
    request_queue_size = 128


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('port', type=int, nargs='?', default=4173)
    parser.add_argument('--open', action='store_true', help='Open the game in your browser')
    args = parser.parse_args()
    handler = partial(GameAssets, directory=Path(__file__).resolve().parents[1] / 'web')
    with GameServer(('127.0.0.1', args.port), handler) as server:
        url = f'http://127.0.0.1:{server.server_port}/'
        print(f'Play Mercantile at {url}   Press Ctrl+C to stop.', flush=True)
        if args.open:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
