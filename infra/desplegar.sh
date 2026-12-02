#!/usr/bin/env bash
set -euo pipefail

RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
PILA="${PILA:-cowvision-modelo}"
REGION=us-east-1
PROHIBIDA=814777258996

: "${AWS_PROFILE:?Define AWS_PROFILE con el perfil de la cuenta de destino}"
: "${MODELO_TOKEN:?Define MODELO_TOKEN con el mismo valor que tendrá Vercel}"

for archivo in modelo5_bcs.keras mask_rcnn_inception_resnet_v2_1024x1024_coco17_gpu-8/saved_model/saved_model.pb; do
  [ -f "$RAIZ/apps/lambda/modelo/$archivo" ] || { echo "Falta apps/lambda/modelo/$archivo; corre apps/lambda/scripts/pesos.sh"; exit 1; }
done

cuenta="$(aws sts get-caller-identity --query Account --output text)"
if [ "$cuenta" = "$PROHIBIDA" ]; then
  echo "La cuenta $cuenta es la de CAETEC; este despliegue va a otra cuenta."
  exit 1
fi
read -r -p "Desplegar la pila $PILA en la cuenta $cuenta ($REGION)? [s/N] " respuesta
[ "$respuesta" = "s" ] || exit 1

cd "$RAIZ/infra"
sam build --template-file template.yaml
sam deploy \
  --stack-name "$PILA" \
  --region "$REGION" \
  --resolve-image-repos \
  --capabilities CAPABILITY_IAM \
  --no-fail-on-empty-changeset \
  --parameter-overrides "ModeloToken=$MODELO_TOKEN"

aws cloudformation describe-stacks --stack-name "$PILA" --region "$REGION" \
  --query "Stacks[0].Outputs[?OutputKey=='ModeloUrl'].OutputValue" --output text
