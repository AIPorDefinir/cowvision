FROM public.ecr.aws/lambda/python:3.12

ARG RUTA_SEGMENTADOR=mask_rcnn_inception_resnet_v2_1024x1024_coco17_gpu-8/saved_model

ENV PYTHONDONTWRITEBYTECODE=1 \
    CARPETA_MODELO=/opt/modelo \
    SEGMENTADOR_RUTA=/opt/modelo/${RUTA_SEGMENTADOR} \
    PREDICTOR=keras \
    KERAS_HOME=/tmp/.keras \
    TF_CPP_MIN_LOG_LEVEL=2

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY modelo/ /opt/modelo/
COPY modelo.json /opt/modelo/modelo.json
COPY src/ ${LAMBDA_TASK_ROOT}/
RUN chmod -R a+rX /opt/modelo ${LAMBDA_TASK_ROOT}

CMD ["handler.manejador"]
