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

La web corre en Vercel (raíz `apps/frontend`) con Postgres en Neon. `migrar` y `semilla` usan `DATABASE_URL_UNPOOLED` si existe y la app usa `DATABASE_URL` con el pooler. Para correrlas contra Neon, con la CLI de Vercel enlazada al proyecto:

```bash
vercel env pull ~/.cowvision-produccion.env --environment=production --cwd apps/frontend
node --env-file=$HOME/.cowvision-produccion.env apps/frontend/scripts/migrar.mts
read -rs SEMILLA_CONTRASENA && export SEMILLA_CONTRASENA
node --env-file=$HOME/.cowvision-produccion.env apps/frontend/scripts/semilla.mts
rm ~/.cowvision-produccion.env
```

La Lambda se despliega en la cuenta 814777258996, región mx-central-1, junto al demo pero con nombres propios: pila `cowvision-prod`, función y grupo de logs `cowvision-modelo`, repositorio ECR `cowvision-modelo` y usuario IAM `cowvision-vercel`. Es una imagen arm64 con los pesos dentro. mx-central-1 no tiene URLs de función, así que Vercel llama a la API Invoke de Lambda firmada con SigV4 usando una llave de `cowvision-vercel`, que solo puede invocar esa función; la Lambda además exige `MODELO_TOKEN`. Se despliega con `AWS_PROFILE=... MODELO_TOKEN=... infra/desplegar.sh`, y la URL que imprime va a `MODELO_URL` en Vercel.

