#!/usr/bin/env bash
set -euo pipefail

RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
PILA=cowvision-prod
REPOSITORIO=cowvision-modelo
REGION=mx-central-1
CUENTA=814777258996

: "${AWS_PROFILE:?Define AWS_PROFILE con el perfil de la cuenta $CUENTA}"
: "${MODELO_TOKEN:?Define MODELO_TOKEN con el mismo valor que tendrá Vercel}"
export AWS_REGION="$REGION"

for archivo in modelo5_bcs.keras mask_rcnn_inception_resnet_v2_1024x1024_coco17_gpu-8/saved_model/saved_model.pb; do
  [ -f "$RAIZ/apps/lambda/modelo/$archivo" ] || { echo "Falta apps/lambda/modelo/$archivo; corre apps/lambda/scripts/pesos.sh"; exit 1; }
done

cuenta="$(aws sts get-caller-identity --query Account --output text)"
if [ "$cuenta" != "$CUENTA" ]; then
  echo "El perfil apunta a la cuenta $cuenta, no a $CUENTA."
  exit 1
fi
read -r -p "Desplegar la pila $PILA y el repositorio $REPOSITORIO en $CUENTA ($REGION), sin tocar aitutsipink? [s/N] " respuesta
[ "$respuesta" = "s" ] || exit 1

if ! aws ecr describe-repositories --repository-names "$REPOSITORIO" >/dev/null 2>&1; then
  aws ecr create-repository --repository-name "$REPOSITORIO" --image-scanning-configuration scanOnPush=true >/dev/null
fi
aws ecr put-lifecycle-policy --repository-name "$REPOSITORIO" --lifecycle-policy-text \
  '{"rules":[{"rulePriority":1,"selection":{"tagStatus":"any","countType":"imageCountMoreThan","countNumber":3},"action":{"type":"expire"}}]}' >/dev/null

cd "$RAIZ/infra"
sam build --template-file template.yaml
sam deploy \
  --stack-name "$PILA" \
  --region "$REGION" \
  --image-repository "$CUENTA.dkr.ecr.$REGION.amazonaws.com/$REPOSITORIO" \
  --capabilities CAPABILITY_NAMED_IAM \
  --no-fail-on-empty-changeset \
  --parameter-overrides "ModeloToken=$MODELO_TOKEN"

aws cloudformation describe-stacks --stack-name "$PILA" \
  --query "Stacks[0].Outputs[?OutputKey=='ModeloUrl'].OutputValue" --output text
