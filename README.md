# CowVision, experimento en monorepo

Este repositorio es el experimento de llevar CowVision (antes AITutsipink) a tres aplicaciones con un contrato común. Parte del rediseño de Oswa en aitutsipink-app (commit 74fcf2e) y no toca la demo ni su despliegue en AWS. Por ahora todo corre en local.

- `apps/lambda`: solo el Modelo 5 con su segmentador, en una imagen de contenedor de Lambda. Lee las fotos del almacén y responde el BCS o el error `sin_vaca`. No guarda nada.
- `apps/frontend`: la web en Next.js, con una portada pública y la app del rediseño: entrar, nueva evaluación, ficha, historial, tutorial, manual y práctica. Usa Tailwind con shadcn/ui (`src/components/ui`) y UI SDK; los tokens de marca están en `src/app/globals.css` y el logo en `public/cowvision-logo.svg`.
- `apps/app`: la app de teléfono, que llega al final.
- `packages/contrato`: los tipos y el esquema OpenAPI de ambas API.

## Cómo levantarlo

Hace falta Node 22 o más reciente y Docker (u OrbStack). pnpm viene como dependencia del repositorio, así que no se instala nada global; la primera vez se usa con npx.

```bash
apps/lambda/scripts/pesos.sh
cp .env.example .env
npx pnpm@12.21.0 install
npx pnpm@12.21.0 levantar
npx pnpm@12.21.0 semilla
```

`pesos.sh` baja el `.keras` del Modelo 5 desde ai-model-tutsipink (Git LFS, con la sesión de `gh`) y el segmentador Mask R-CNN público de TensorFlow. Los pesos quedan en `apps/lambda/modelo/` y nunca entran a Git. En `.env` hay que llenar las claves vacías con valores aleatorios y elegir la contraseña de la cuenta de prueba; ese archivo tampoco se sube.

`levantar` arranca Postgres y la Lambda del modelo con docker compose, aplica el esquema y abre la web en http://127.0.0.1:3000. Para abrirla desde otra máquina de la tailnet, se publica con `tailscale serve --bg --https=8452 http://127.0.0.1:3000` y se pone el nombre MagicDNS en `ORIGENES_DEV`; Postgres y la Lambda siguen solo en localhost. `semilla` crea o actualiza la cuenta de prueba con los datos de `.env`. `detener` apaga los contenedores.

## Cómo funciona

Cada foto se sube sola en cuanto se elige; el navegador la reduce y el servidor la convierte a JPEG sin metadatos y la guarda como borrador. Al presionar Evaluar, la evaluación se crea en estado pendiente y la respuesta es inmediata. El servidor llama a la Lambda en segundo plano, con un análisis a la vez, y guarda el resultado o el error. La ficha muestra Procesando y consulta el estado cada pocos segundos hasta ver el resultado.

Los datos viven en Postgres con el esquema v2 del rediseño (`apps/frontend/db/esquema.sql`). Las fotos van a un almacén con la interfaz de un almacén de objetos (guardar, leer y borrar por llave), elegido con `ALMACEN`: en local es la carpeta `.datos/fotos` y en producción Vercel Blob privado (`ALMACEN=blob`). El servidor lee las fotos del almacén y se las manda a la Lambda en el cuerpo, así que la Lambda no necesita acceso al almacén. Las fotos se borran a los `DIAS_RETENCION_FOTOS` días; en Vercel lo hace un cron diario que llama a `/api/limpieza` con `CRON_SECRET`.

La Lambda se puede probar sola con el emulador de Lambda:

```bash
curl localhost:9000/2015-03-31/functions/function/invocations \
  -d '{"rawPath":"/salud","requestContext":{"http":{"method":"GET"}}}'
```

`/predecir` pide el encabezado `Authorization: Bearer` con `MODELO_TOKEN` y recibe `{"fotos": [llaves]}` o `{"imagenes": [jpeg en base64]}`.

## Producción

La web corre en Vercel (raíz `apps/frontend`) y se despliega sola con cada push a `main` por la integración de GitHub. Usa Postgres en Neon y fotos en Vercel Blob privado. Antes de `next build`, `scripts/preparar.mts` aplica el esquema con `DATABASE_URL_UNPOOLED` y crea la cuenta semilla solo si `SEMILLA_CONTRASENA` está definida y la cuenta no existe; sin `DATABASE_URL_UNPOOLED` no toca ninguna base. La app usa `DATABASE_URL` con el pooler.

La Lambda vive en la cuenta 814777258996, región mx-central-1, con nombres `cowvision-*` y sin tocar la pila `aitutsipink`. Se despliega a mano desde la Mac mini, que tiene los pesos, con `AWS_PROFILE=... MODELO_TOKEN=... infra/desplegar.sh`: construye la imagen x86_64, la sube al repositorio ECR `cowvision-modelo` y despliega `infra/template.yaml` como la pila `cowvision-prod` con el rol `cowvision-cloudformation`. Se niega a correr con cualquier otra cuenta. Lo que se crea una sola vez (repositorio, roles y, si falta, el proveedor OIDC de Vercel) está en `infra/arranque.yaml`, que se aplica como la pila `cowvision-arranque`.

mx-central-1 no tiene URLs de función, así que Vercel llama a la API Invoke de Lambda: cambia su token OIDC por credenciales temporales del rol `cowvision-vercel` (`MODELO_ROLE_ARN`), firma con SigV4 y además manda `MODELO_TOKEN`. `MODELO_URL` es `https://lambda.mx-central-1.amazonaws.com/2015-03-31/functions/cowvision-modelo/invocations`.

El modelo también corre en ECS Fargate con `infra/fargate.yaml`, que se aplica como la pila `cowvision-fargate`: una tarea que arranca `python servidor.py` detrás de un ALB con HTTPS en `modelo.bixku.online`. En ese caso `MODELO_URL` es `https://modelo.bixku.online/2015-03-31/functions/function/invocations`, no se firma con SigV4 y `MODELO_TOKEN` protege el acceso.
