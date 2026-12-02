# CowVision

Estima la condición corporal (BCS) de vacas a partir de fotos. La web corre en Vercel y el modelo en AWS.

| Carpeta | Qué es |
| --- | --- |
| `apps/frontend` | Web en Next.js, desplegada en Vercel |
| `apps/lambda` | Imagen de contenedor del modelo (Lambda o Fargate) |
| `packages/contrato` | Tipos y esquema OpenAPI compartidos |
| `infra` | Plantillas de CloudFormation y script de despliegue |

## Producción

### 1. Base de datos

Postgres en Neon. El build de Vercel corre `scripts/preparar.mts`, que aplica `apps/frontend/db/esquema.sql` con `DATABASE_URL_UNPOOLED` y crea la cuenta semilla si `SEMILLA_CONTRASENA` está definida. La app usa `DATABASE_URL` (pooler).

### 2. AWS (mx-central-1)

1. Aplicar una sola vez la pila `cowvision-arranque` con `infra/arranque.yaml`. Crea el repositorio ECR `cowvision-modelo`, el rol `cowvision-cloudformation` y el rol `cowvision-vercel`, que Vercel asume por OIDC (equipo `novarix`, proyecto `cowvision`). Con `CrearProveedorVercel=true` crea también el proveedor OIDC.
2. Bajar los pesos del modelo a `apps/lambda/modelo/`:
   ```bash
   apps/lambda/scripts/pesos.sh
   ```
3. Construir la imagen, subirla a ECR y desplegar la Lambda (pila `cowvision-prod`, `infra/template.yaml`):
   ```bash
   AWS_PROFILE=<perfil> MODELO_TOKEN=<token> infra/desplegar.sh
   ```
4. Opcional, modelo en Fargate: aplicar `infra/fargate.yaml` como la pila `cowvision-fargate` con la misma imagen. Sirve el modelo detrás de un ALB con HTTPS.

### 3. Vercel

1. Proyecto `cowvision` en el equipo Novarix, raíz `apps/frontend`, dominio `cowvision.bixku.online`.
2. Conectar Neon y Vercel Blob, y definir las variables de abajo.
3. Cada push a `main` despliega solo. El cron de `vercel.json` llama a `/api/limpieza` a diario.

### Variables de entorno

| Variable | Uso |
| --- | --- |
| `DATABASE_URL`, `DATABASE_URL_UNPOOLED` | Postgres |
| `SESION_SECRETO` | Firma de sesiones, 32 caracteres o más |
| `ALMACEN` | `blob` en producción, `local` en desarrollo |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob, lo pone la integración |
| `MODELO_URL`, `MODELO_TOKEN` | Endpoint del modelo y su token |
| `MODELO_ROLE_ARN` | Rol `cowvision-vercel` |
| `ECS_REGION`, `ECS_CLUSTER`, `ECS_SERVICE` | Encender y apagar Fargate desde el panel |
| `CRON_SECRET` | Protege `/api/limpieza` |
| `SEMILLA_USUARIO`, `SEMILLA_NOMBRE`, `SEMILLA_CONTRASENA` | Cuenta semilla |
| `DIAS_RETENCION_FOTOS`, `EVALUACIONES_POR_HORA`, `MINUTOS_MAX_PROCESO`, `ZONA_HORARIA` | Opcionales, tienen valor por defecto |

## Desarrollo local

Requiere Node 22+ y Docker.

```bash
apps/lambda/scripts/pesos.sh
cp .env.example .env
npx pnpm@12.21.0 install
npx pnpm@12.21.0 levantar
npx pnpm@12.21.0 semilla
```

La web queda en http://127.0.0.1:3000. `npx pnpm@12.21.0 detener` apaga los contenedores.
