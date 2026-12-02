import { createHash, createHmac } from "node:crypto";

export interface CredencialesAws {
  llave: string;
  secreto: string;
  token?: string;
  expira?: number;
}

const sha256 = (texto: string) => createHash("sha256").update(texto).digest("hex");
const hmac = (clave: string | Buffer, texto: string) => createHmac("sha256", clave).update(texto).digest();

export function firmarAws(
  url: URL,
  cuerpo: string,
  credenciales: CredencialesAws,
  region: string,
  servicio: string,
  extra: Record<string, string> = {},
  ahora = new Date(),
): Record<string, string> {
  const fecha = ahora.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dia = fecha.slice(0, 8);
  const cabeceras: Record<string, string> = { ...extra, host: url.host, "x-amz-date": fecha };
  if (credenciales.token) cabeceras["x-amz-security-token"] = credenciales.token;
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

export function tokenOidcVercel(): string | undefined {
  const contexto = (globalThis as { [k: symbol]: { get?: () => { headers?: Record<string, string> } } | undefined })[
    Symbol.for("@vercel/request-context")
  ];
  return contexto?.get?.()?.headers?.["x-vercel-oidc-token"] ?? process.env.VERCEL_OIDC_TOKEN;
}

const cache = globalThis as typeof globalThis & { __credencialesAws?: Map<string, CredencialesAws> };

const campo = (xml: string, nombre: string) => xml.match(new RegExp(`<${nombre}>([^<]+)</${nombre}>`))?.[1];

export async function asumirRol(region: string, rolArn: string, tokenWeb: string | undefined): Promise<CredencialesAws> {
  cache.__credencialesAws ??= new Map();
  const guardadas = cache.__credencialesAws.get(rolArn);
  if (guardadas?.expira && guardadas.expira - Date.now() > 5 * 60_000) return guardadas;
  if (!tokenWeb) throw new Error("Falta el token OIDC de Vercel.");
  const respuesta = await fetch(`https://sts.${region}.amazonaws.com/`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      Action: "AssumeRoleWithWebIdentity",
      Version: "2011-06-15",
      RoleArn: rolArn,
      RoleSessionName: "cowvision-vercel",
      DurationSeconds: "3600",
      WebIdentityToken: tokenWeb,
    }),
  });
  const xml = await respuesta.text();
  const llave = campo(xml, "AccessKeyId");
  const secreto = campo(xml, "SecretAccessKey");
  const token = campo(xml, "SessionToken");
  const expira = Date.parse(campo(xml, "Expiration") ?? "");
  if (!respuesta.ok || !llave || !secreto || !token) throw new Error(`STS respondió ${respuesta.status}.`);
  const credenciales = { llave, secreto, token, expira };
  cache.__credencialesAws.set(rolArn, credenciales);
  return credenciales;
}
