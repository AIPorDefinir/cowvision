import json
import os
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import handler

CANDADO = threading.Lock()


class Servidor(BaseHTTPRequestHandler):
    def _responder(self, codigo, cuerpo):
        datos = json.dumps(cuerpo, ensure_ascii=False).encode()
        self.send_response(codigo)
        self.send_header("content-type", "application/json")
        self.send_header("content-length", str(len(datos)))
        self.end_headers()
        self.wfile.write(datos)

    def do_GET(self):
        self._responder(200, {"ok": True})

    def do_POST(self):
        try:
            evento = json.loads(self.rfile.read(int(self.headers.get("content-length", 0))))
        except ValueError:
            return self._responder(400, {"error": "solicitud"})
        with CANDADO:
            resultado = handler.manejador(evento, None)
        self._responder(200, resultado)

    def log_message(self, *args):
        pass


def calentar():
    predictor = handler._predictor()
    cargar = getattr(predictor, "_cargar", None)
    if cargar:
        cargar()
    segmentador = getattr(predictor, "_segmentador", None)
    if segmentador:
        segmentador._cargar()


if __name__ == "__main__":
    calentar()
    ThreadingHTTPServer(("0.0.0.0", int(os.environ.get("PUERTO", "8080"))), Servidor).serve_forever()
