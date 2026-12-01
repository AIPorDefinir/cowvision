import { cookies } from "next/headers";
import { conSesion, json } from "@/lib/http";
import { COOKIE } from "@/lib/sesion";

export async function POST(peticion: Request) {
  return conSesion(peticion, async () => {
    (await cookies()).delete(COOKIE);
    return json({ ok: true });
  });
}
