declare module "heic-convert" {
  export default function convertir(opciones: { buffer: Buffer | ArrayBuffer; format: "JPEG" | "PNG"; quality?: number }): Promise<ArrayBuffer>;
}
