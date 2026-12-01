import hashlib
import io
import json
import math
import threading
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np
from PIL import Image

BCS_MIN, BCS_MAX, PASO = 1.0, 5.0, 0.25
CLASES_BCS = [BCS_MIN + PASO * i for i in range(int((BCS_MAX - BCS_MIN) / PASO) + 1)]
LECTURAS = {"valor_esperado", "clase_mas_probable"}
ESCALAS = {"0_255", "0_1", "-1_1"}


def redondear_025(valor, minimo=BCS_MIN, maximo=BCS_MAX):
    return min(maximo, max(minimo, math.floor(valor / PASO + 0.5) * PASO))


class ErrorModelo(RuntimeError):
    pass


class FotoSinVaca(ErrorModelo):
    MENSAJES = {
        "sin_deteccion": "No se detectó una vaca en la foto {n}.",
        "deteccion_pequena": "La vaca se ve demasiado pequeña en la foto {n}.",
    }

    def __init__(self, estado, numero=None):
        self.estado, self.numero = estado, numero
        inicio = self.MENSAJES[estado].format(n=numero or "").replace(" .", ".")
        super().__init__(inicio + " Sube una foto de la vaca desde atrás o de lado, con el animal completo.")


@dataclass
class Prediccion:
    bcs: float
    lectura: str
    version: str
    clases: list = None
    probabilidades: list = None
    avisos: list = field(default_factory=list)

    def como_dict(self):
        por_clase = None
        if self.clases and self.probabilidades:
            por_clase = [{"bcs": c, "p": round(float(p), 4)} for c, p in zip(self.clases, self.probabilidades)]
        return {"bcs": self.bcs, "lectura": self.lectura, "version": self.version,
                "probabilidades": por_clase, "avisos": self.avisos}


class PredictorSimulado:
    version = "simulado"

    def predecir(self, fotos):
        if not fotos:
            raise ErrorModelo("No hay fotos para analizar.")
        semilla = int.from_bytes(hashlib.sha256(b"".join(fotos)).digest()[:4], "big")
        centro = 2.5 + (semilla % 1000) / 1000
        clases = np.array(CLASES_BCS)
        p = np.exp(-0.5 * ((clases - centro) / 0.3) ** 2)
        p /= p.sum()
        return Prediccion(bcs=redondear_025(float(p @ clases)), lectura="valor_esperado", version=self.version,
                          clases=clases.tolist(), probabilidades=p.tolist())


@dataclass
class ConfigModelo:
    version: str
    alto: int
    ancho: int
    orden_canales: str = "RGB"
    escala: str = "0_255"
    media: list = None
    desviacion: list = None
    requiere_fondo_removido: bool = False
    tipo_salida: str = "clases"
    clases: list = None
    aplicar_softmax: bool = False
    lectura: str = "valor_esperado"
    redondear_025: bool = True
    rango_bcs: tuple = (1.0, 5.0)
    volteo_horizontal: bool = False

    @classmethod
    def desde_archivo(cls, ruta):
        ruta = Path(ruta)
        if not ruta.is_file():
            raise ErrorModelo(f"No se encontró la configuración del modelo en {ruta}.")
        try:
            d = json.loads(ruta.read_text(encoding="utf-8"))
            entrada, salida = d["entrada"], d["salida"]
            cfg = cls(
                version=str(d["version"]),
                alto=int(entrada["alto"]), ancho=int(entrada["ancho"]),
                orden_canales=entrada.get("orden_canales", "RGB").upper(),
                escala=entrada.get("escala", "0_255"),
                media=entrada.get("media"), desviacion=entrada.get("desviacion"),
                requiere_fondo_removido=bool(entrada.get("requiere_fondo_removido", False)),
                tipo_salida=salida.get("tipo", "clases"),
                clases=[float(c) for c in salida.get("clases", CLASES_BCS)],
                aplicar_softmax=bool(salida.get("aplicar_softmax", False)),
                lectura=d.get("lectura", "valor_esperado"),
                redondear_025=bool(d.get("redondear_025", True)),
                rango_bcs=tuple(float(v) for v in d.get("rango_bcs", (1.0, 5.0))),
                volteo_horizontal=bool(d.get("volteo_horizontal", False)),
            )
        except (KeyError, TypeError, ValueError) as error:
            raise ErrorModelo(f"modelo.json no es válido: {error}") from error
        if cfg.escala not in ESCALAS or cfg.lectura not in LECTURAS or cfg.orden_canales not in {"RGB", "BGR"}:
            raise ErrorModelo("modelo.json tiene una escala, lectura u orden de canales desconocido.")
        return cfg


class PredictorKeras:
    def __init__(self, config, ruta_modelo, segmentador=None):
        self.config = config
        self.version = config.version
        self.ruta_modelo = Path(ruta_modelo)
        self._modelo = None
        self._segmentador = segmentador
        self._candado = threading.Lock()

    def _cargar(self):
        with self._candado:
            if self._modelo is None:
                if not self.ruta_modelo.is_file():
                    raise ErrorModelo(f"No se encontró el modelo en {self.ruta_modelo}.")
                import keras

                self._modelo = keras.saving.load_model(str(self.ruta_modelo), compile=False)
            return self._modelo

    def _inferir(self, X):
        return np.asarray(self._cargar().predict(X, verbose=0), dtype=np.float64)

    def preparar(self, jpg):
        cfg = self.config
        with Image.open(io.BytesIO(jpg)) as im:
            im = im.convert("RGB")
            lado = max(cfg.alto, cfg.ancho)
            im.thumbnail((lado, lado), Image.Resampling.LANCZOS)
            imagen = np.asarray(im)
        aviso = None
        if cfg.requiere_fondo_removido:
            if self._segmentador is None:
                raise ErrorModelo("El modelo espera fotos sin fondo y no hay segmentador configurado.")
            estado, imagen = self._segmentador.procesar(imagen)
            if estado in FotoSinVaca.MENSAJES:
                raise FotoSinVaca(estado)
            if estado not in self._segmentador.EXITO:
                aviso = "no se encontró la vaca con claridad y se usó la foto completa"
        im = Image.fromarray(imagen)
        if im.size != (cfg.ancho, cfg.alto):
            im = im.resize((cfg.ancho, cfg.alto), Image.Resampling.LANCZOS)
        x = np.asarray(im, dtype=np.float32)
        if cfg.orden_canales == "BGR":
            x = x[..., ::-1]
        if cfg.escala == "0_1":
            x = x / 255.0
        elif cfg.escala == "-1_1":
            x = x / 127.5 - 1.0
        if cfg.media is not None:
            x = x - np.asarray(cfg.media, dtype=np.float32)
        if cfg.desviacion is not None:
            x = x / np.asarray(cfg.desviacion, dtype=np.float32)
        return x, aviso

    def predecir(self, fotos):
        if not fotos:
            raise ErrorModelo("No hay fotos para analizar.")
        cfg = self.config
        preparadas, avisos = [], []
        for i, jpg in enumerate(fotos, start=1):
            try:
                x, aviso = self.preparar(jpg)
            except FotoSinVaca as error:
                raise FotoSinVaca(error.estado, i) from None
            preparadas.append(x)
            if aviso:
                avisos.append(f"Foto {i}: {aviso}.")
        X = np.stack(preparadas)
        try:
            salida = self._inferir(X)
            if cfg.volteo_horizontal:
                salida = (salida + self._inferir(X[:, :, ::-1, :].copy())) / 2
        except ErrorModelo:
            raise
        except Exception as error:
            raise ErrorModelo("El modelo no pudo analizar las fotos.") from error

        if cfg.tipo_salida == "regresion":
            valor = float(salida.reshape(len(fotos), -1)[:, 0].mean())
            bcs = redondear_025(valor, *cfg.rango_bcs) if cfg.redondear_025 else valor
            return Prediccion(bcs=bcs, lectura="regresion", version=cfg.version, avisos=avisos)

        P = salida.reshape(len(fotos), -1)
        if P.shape[1] != len(cfg.clases):
            raise ErrorModelo(f"El modelo devuelve {P.shape[1]} valores por foto y modelo.json declara {len(cfg.clases)}.")
        if cfg.aplicar_softmax:
            P = np.exp(P - P.max(axis=1, keepdims=True))
            P = P / P.sum(axis=1, keepdims=True)
        p = P.mean(axis=0)
        p = p / p.sum()
        clases = np.asarray(cfg.clases)
        if cfg.lectura == "valor_esperado":
            bcs = float(p @ clases)
            bcs = redondear_025(bcs, *cfg.rango_bcs) if cfg.redondear_025 else bcs
        else:
            bcs = float(clases[int(p.argmax())])
        return Prediccion(bcs=bcs, lectura=cfg.lectura, version=cfg.version, clases=clases.tolist(),
                          probabilidades=p.tolist(), avisos=avisos)


def crear_predictor(entorno):
    tipo = entorno.get("PREDICTOR", "keras")
    if tipo == "simulado":
        return PredictorSimulado()
    if tipo != "keras":
        raise ErrorModelo(f"PREDICTOR desconocido: {tipo}.")
    carpeta = Path(entorno.get("CARPETA_MODELO", "/opt/modelo"))
    cfg = ConfigModelo.desde_archivo(carpeta / entorno.get("ARCHIVO_CONFIG_MODELO", "modelo.json"))
    segmentador = None
    if cfg.requiere_fondo_removido:
        from segmentador import Segmentador

        segmentador = Segmentador(entorno.get("SEGMENTADOR_RUTA"))
    return PredictorKeras(cfg, carpeta / entorno.get("ARCHIVO_MODELO", "modelo5_bcs.keras"), segmentador)
