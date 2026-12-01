CREATE TABLE IF NOT EXISTS esquema (
    version integer PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS usuarios (
    id                bigserial   PRIMARY KEY,
    usuario           text        NOT NULL,
    nombre            text        NOT NULL,
    hash_contrasena   text        NOT NULL,
    activo            boolean     NOT NULL DEFAULT true,
    intentos_fallidos integer     NOT NULL DEFAULT 0,
    bloqueado_hasta   timestamptz,
    tutorial_visto    boolean     NOT NULL DEFAULT false,
    creado_en         timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_usuarios_usuario ON usuarios (lower(usuario));

CREATE TABLE IF NOT EXISTS evaluaciones (
    id              bigserial        PRIMARY KEY,
    uuid            uuid             NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    usuario_id      bigint           NOT NULL REFERENCES usuarios (id) ON DELETE CASCADE,
    id_vaca         text             NOT NULL,
    bcs_esperado    real             NOT NULL,
    bcs_modelo      real,
    diferencia      real,
    etiqueta        text CHECK (etiqueta IN ('coincide', 'cercano', 'diferente')),
    probabilidades  jsonb,
    lectura         text,
    version_modelo  text,
    avisos          jsonb,
    estado          text             NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'listo', 'error')),
    mensaje_error   text,
    codigo_error    text CHECK (codigo_error IN ('sin_vaca', 'modelo', 'tiempo', 'inesperado')),
    creado_en       timestamptz      NOT NULL DEFAULT now(),
    iniciado_en     timestamptz
);

CREATE INDEX IF NOT EXISTS idx_evaluaciones_usuario ON evaluaciones (usuario_id, creado_en DESC);

CREATE TABLE IF NOT EXISTS fotos (
    id               bigserial   PRIMARY KEY,
    uuid             uuid        NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    usuario_id       bigint      NOT NULL REFERENCES usuarios (id) ON DELETE CASCADE,
    evaluacion_id    bigint      REFERENCES evaluaciones (id) ON DELETE CASCADE,
    nombre_original  text        NOT NULL,
    archivo          text,
    bytes            integer,
    ancho            integer,
    alto             integer,
    subida_en        timestamptz NOT NULL DEFAULT now(),
    expira_en        timestamptz NOT NULL,
    borrada_en       timestamptz
);

CREATE INDEX IF NOT EXISTS idx_fotos_evaluacion ON fotos (evaluacion_id);
CREATE INDEX IF NOT EXISTS idx_fotos_usuario ON fotos (usuario_id, evaluacion_id);
CREATE INDEX IF NOT EXISTS idx_fotos_expira ON fotos (expira_en) WHERE archivo IS NOT NULL;

CREATE TABLE IF NOT EXISTS registro_evaluaciones (
    id          bigserial   PRIMARY KEY,
    usuario_id  bigint      NOT NULL REFERENCES usuarios (id) ON DELETE CASCADE,
    creado_en   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_registro_usuario ON registro_evaluaciones (usuario_id, creado_en);

CREATE TABLE IF NOT EXISTS mantenimiento (
    clave text PRIMARY KEY,
    valor text
);

INSERT INTO esquema (version) VALUES (2) ON CONFLICT DO NOTHING;
