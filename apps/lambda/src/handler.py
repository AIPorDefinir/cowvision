import base64
import binascii
import hmac
import json
import logging
import os
import re

from almacen import FotoNoDisponible, crear_almacen
from predictor import ErrorModelo, FotoSinVaca, crear_predictor

logging.getLogger().setLevel(logging.WARNING)
log = logging.getLogger("modelo")

FOTOS_MAX = 3
PATRON_LLAVE = re.compile(r"^[A-Za-z0-9/_.-]{1,200}$")
_estado = {}


def _respuesta(codigo, cuerpo):
    return {"statusCode": codigo, "headers": {"content-type": "application/json"},
            "body": json.dumps(cuerpo, ensure_ascii=False)}


def _autorizado(evento):
    token = os.environ.get("MODELO_TOKEN", "")
    cabeceras = {k.lower(): v for k, v in (evento.get("headers") or {}).items()}
    recibido = cabeceras.get("authorization", "")
    return bool(token) and hmac.compare_digest(recibido.encode(), f"Bearer {token}".encode())


def _predictor():
    if "predictor" not in _estado:
        _estado["predictor"] = crear_predictor(os.environ)
    return _estado["predictor"]


def _almacen():
    if "almacen" not in _estado:
        _estado["almacen"] = crear_almacen(os.environ)
    return _estado["almacen"]


def _cuerpo(evento):
    crudo = evento.get("body") or "{}"
    if evento.get("isBase64Encoded"):
        crudo = base64.b64decode(crudo)
    return json.loads(crudo)


def _fotos(cuerpo):
    llaves = cuerpo.get("fotos") or []
    imagenes = cuerpo.get("imagenes") or []
    if not isinstance(llaves, list) or not isinstance(imagenes, list):
        raise ValueError
    if bool(llaves) == bool(imagenes) or len(llaves) + len(imagenes) > FOTOS_MAX:
        raise ValueError
    if llaves:
        if not all(isinstance(l, str) and PATRON_LLAVE.match(l) for l in llaves):
            raise ValueError
        return [_almacen().leer(l) for l in llaves]
    return [base64.b64decode(i, validate=True) for i in imagenes]


def predecir(evento):
    try:
        fotos = _fotos(_cuerpo(evento))
    except (ValueError, TypeError, binascii.Error, json.JSONDecodeError):
        return _respuesta(400, {"error": "solicitud", "mensaje": "Envía de 1 a 3 fotos en fotos o imagenes."})
    except FotoNoDisponible:
        return _respuesta(404, {"error": "foto_no_disponible", "mensaje": "Una de las fotos ya no está disponible."})
    try:
        prediccion = _predictor().predecir(fotos)
    except FotoSinVaca as error:
        return _respuesta(422, {"error": "sin_vaca", "mensaje": str(error)})
    except ErrorModelo as error:
        log.warning("Error del modelo: %s", type(error).__name__)
        return _respuesta(500, {"error": "modelo", "mensaje": str(error)})
    return _respuesta(200, prediccion.como_dict())


def manejador(evento, contexto):
    http = (evento.get("requestContext") or {}).get("http") or {}
    metodo, ruta = http.get("method", "GET"), evento.get("rawPath", "/")
    if ruta == "/salud" and metodo == "GET":
        return _respuesta(200, {"ok": True})
    if not _autorizado(evento):
        return _respuesta(401, {"error": "no_autorizado"})
    if ruta == "/predecir" and metodo == "POST":
        return predecir(evento)
    return _respuesta(404, {"error": "no_encontrado"})
