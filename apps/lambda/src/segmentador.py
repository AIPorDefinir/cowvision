import math
import threading
from pathlib import Path

import numpy as np

CLASE_VACA = 21
UMBRAL = 0.5
UMBRAL_BAJO = 0.3
UMBRAL_MASCARA = 0.5
FRACCION_MIN_CAJA = 0.05
FRACCION_MIN_MASCARA = 0.02
DILATACION = 11
GRIS = (124, 116, 104)


class Segmentador:
    EXITO = ("detectada", "detectada_baja")

    def __init__(self, ruta):
        from predictor import ErrorModelo

        if not ruta or not (Path(ruta) / "saved_model.pb").is_file():
            raise ErrorModelo(f"No se encontró el SavedModel del segmentador en {ruta} (SEGMENTADOR_RUTA).")
        self.ruta = Path(ruta)
        self._modelo = None
        self._candado = threading.Lock()

    def _cargar(self):
        with self._candado:
            if self._modelo is None:
                import tensorflow as tf

                self._modelo = tf.saved_model.load(str(self.ruta))
            return self._modelo

    def _detectar(self, imagen):
        import tensorflow as tf

        out = self._cargar()(tf.constant(imagen[None]))
        n = int(out["num_detections"][0])
        clases = out["detection_classes"][0][:n].numpy().astype(int)
        puntajes = out["detection_scores"][0][:n].numpy()
        cajas = out["detection_boxes"][0][:n].numpy()
        mascaras = out["detection_masks"][0][:n].numpy() if "detection_masks" in out else None
        alto, ancho = imagen.shape[:2]
        halladas = []
        for i in range(n):
            if clases[i] != CLASE_VACA or puntajes[i] < UMBRAL_BAJO:
                continue
            caja = tuple(float(v) for v in cajas[i] * [alto, ancho, alto, ancho])
            m = None if mascaras is None else _mascara_completa(mascaras[i], caja, alto, ancho)
            halladas.append({"puntaje": float(puntajes[i]), "caja": caja, "mascara": m})
        return halladas

    def procesar(self, imagen):
        alto, ancho = imagen.shape[:2]
        try:
            estado, elegida = _elegir(self._detectar(imagen), alto, ancho)
        except Exception:
            return "error_modelo", imagen
        if estado not in self.EXITO:
            return estado, imagen
        if elegida["mascara"] is None or float(elegida["mascara"].mean()) < FRACCION_MIN_MASCARA:
            return "mascara_vacia", imagen
        return estado, _fondo_neutro(imagen, elegida["mascara"])


def _mascara_completa(mascara, caja, alto, ancho):
    if mascara.shape == (alto, ancho):
        return mascara >= UMBRAL_MASCARA
    from PIL import Image

    y0, x0, y1, x1 = caja
    arriba, izq = max(0, math.floor(y0)), max(0, math.floor(x0))
    abajo, der = min(alto, math.ceil(y1)), min(ancho, math.ceil(x1))
    llena = np.zeros((alto, ancho), dtype=bool)
    if abajo - arriba < 1 or der - izq < 1:
        return llena
    r = Image.fromarray(mascara.astype(np.float32), mode="F").resize((der - izq, abajo - arriba), Image.Resampling.BILINEAR)
    llena[arriba:abajo, izq:der] = np.asarray(r) >= UMBRAL_MASCARA
    return llena


def _area(caja):
    y0, x0, y1, x1 = caja
    return max(0.0, y1 - y0) * max(0.0, x1 - x0)


def _elegir(halladas, alto, ancho):
    fuertes = [d for d in halladas if d["puntaje"] >= UMBRAL]
    grupo, estado = (fuertes, "detectada") if fuertes else (halladas, "detectada_baja")
    if not grupo:
        return "sin_deteccion", None
    elegida = max(grupo, key=lambda d: (_area(d["caja"]), d["puntaje"]))
    if _area(elegida["caja"]) < FRACCION_MIN_CAJA * alto * ancho:
        return "deteccion_pequena", elegida
    return estado, elegida


def _fondo_neutro(imagen, mascara):
    from PIL import Image, ImageFilter

    crecida = Image.fromarray(mascara.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(DILATACION))
    salida = imagen.copy()
    salida[~(np.asarray(crecida) > 0)] = GRIS
    return salida
