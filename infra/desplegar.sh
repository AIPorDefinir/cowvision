#!/usr/bin/env bash
set -euo pipefail

RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
CUENTA=814777258996
REGION=mx-central-1
PILA=cowvision-prod
REPOSITORIO=cowvision-modelo

: "${AWS_PROFILE:?Define AWS_PROFILE con el perfil de la cuenta $CUENTA}"
: "${MODELO_TOKEN:?Define MODELO_TOKEN con el mismo valor que tiene Vercel}"
export AWS_REGION="$REGION"

for archivo in modelo5_bcs.keras mask_rcnn_inception_resnet_v2_1024x1024_coco17_gpu-8/saved_model/saved_model.pb; do
  [ -f "$RAIZ/apps/lambda/modelo/$archivo" ] || { echo "Falta apps/lambda/modelo/$archivo; corre apps/lambda/scripts/pesos.sh"; exit 1; }
done

cuenta="$(aws sts get-caller-identity --query Account --output text)"
if [ "$cuenta" != "$CUENTA" ]; then
  echo "El perfil apunta a la cuenta $cuenta, no a $CUENTA."
  exit 1
fi
read -r -p "Desplegar la pila $PILA en $CUENTA ($REGION), sin tocar aitutsipink? [s/N] " respuesta
[ "$respuesta" = "s" ] || exit 1

REGISTRO="$CUENTA.dkr.ecr.$REGION.amazonaws.com"
IMAGEN="$REGISTRO/$REPOSITORIO:$(git -C "$RAIZ" rev-parse --short HEAD)-$(date -u +%Y%m%d%H%M%S)"

aws ecr get-login-password | docker login --username AWS --password-stdin "$REGISTRO"
docker buildx build --platform linux/arm64 --provenance=false --push -t "$IMAGEN" "$RAIZ/apps/lambda"

aws cloudformation deploy \
  --stack-name "$PILA" \
  --template-file "$RAIZ/infra/template.yaml" \
  --role-arn "arn:aws:iam::$CUENTA:role/cowvision-cloudformation" \
  --capabilities CAPABILITY_NAMED_IAM \
  --no-fail-on-empty-changeset \
  --parameter-overrides "ImagenUri=$IMAGEN" "ModeloToken=$MODELO_TOKEN"

aws cloudformation describe-stacks --stack-name "$PILA" \
  --query "Stacks[0].Outputs[?OutputKey=='ModeloUrl'].OutputValue" --output text
