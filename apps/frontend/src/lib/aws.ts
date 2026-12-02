import { createHash, createHmac } from "node:crypto";

export interface CredencialesAws {
  llave: string;
  secreto: string;
}

const sha256 = (texto: string) => createHash("sha256").update(texto).digest("hex");
const hmac = (clave: string | Buffer, texto: string) => createHmac("sha256", clave).update(texto).digest();

export function firmarAws(
  url: URL,
  cuerpo: string,
  credenciales: CredencialesAws,
  region: string,
  servicio: string,
  ahora = new Date(),
): Record<string, string> {
  const fecha = ahora.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dia = fecha.slice(0, 8);
  const cabeceras: Record<string, string> = { host: url.host, "x-amz-date": fecha };
  const nombres = Object.keys(cabeceras).sort();
  const firmadas = nombres.join(";");
  const ruta = url.pathname.split("/").map((parte) => encodeURIComponent(encodeURIComponent(decodeURIComponent(parte)))).join("/");
  const canonica = ["POST", ruta, "", ...nombres.map((n) => `${n}:${cabeceras[n]}`), "", firmadas, sha256(cuerpo)].join("\n");
  const alcance = `${dia}/${region}/${servicio}/aws4_request`;
  const clave = hmac(hmac(hmac(hmac(`AWS4${credenciales.secreto}`, dia), region), servicio), "aws4_request");
  const firma = createHmac("sha256", clave).update(["AWS4-HMAC-SHA256", fecha, alcance, sha256(canonica)].join("\n")).digest("hex");
  return {
    ...cabeceras,
    authorization: `AWS4-HMAC-SHA256 Credential=${credenciales.llave}/${alcance}, SignedHeaders=${firmadas}, Signature=${firma}`,
  };
}
