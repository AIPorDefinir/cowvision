from pathlib import Path


class FotoNoDisponible(KeyError):
    pass


class AlmacenLocal:
    def __init__(self, carpeta):
        self.base = Path(carpeta).resolve()

    def leer(self, llave):
        ruta = (self.base / llave).resolve()
        if self.base not in ruta.parents:
            raise FotoNoDisponible(llave)
        try:
            return ruta.read_bytes()
        except (FileNotFoundError, IsADirectoryError) as error:
            raise FotoNoDisponible(llave) from error


class AlmacenS3:
    def __init__(self, bucket, endpoint=None):
        import boto3

        self.bucket = bucket
        self.s3 = boto3.client("s3", endpoint_url=endpoint or None)

    def leer(self, llave):
        try:
            return self.s3.get_object(Bucket=self.bucket, Key=llave)["Body"].read()
        except self.s3.exceptions.NoSuchKey as error:
            raise FotoNoDisponible(llave) from error


def crear_almacen(entorno):
    tipo = entorno.get("ALMACEN", "local")
    if tipo == "s3":
        return AlmacenS3(entorno["ALMACEN_BUCKET"], entorno.get("ALMACEN_ENDPOINT"))
    return AlmacenLocal(entorno.get("ALMACEN_CARPETA", "/datos/fotos"))
