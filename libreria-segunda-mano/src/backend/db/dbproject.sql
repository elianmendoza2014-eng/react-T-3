-- Esquema relacional PostgreSQL para "El Anaquel - Librería de Segunda Mano"
-- Compatible con PostgreSQL (Neon, Render, local)

DROP TABLE IF EXISTS login_log, pedido_detalles, pedidos, libros, usuarios, rol CASCADE;

CREATE TABLE rol (
  id_rol SERIAL PRIMARY KEY,
  name_rol VARCHAR(50) NOT NULL UNIQUE,
  description_rol VARCHAR(200) NOT NULL
);

CREATE TABLE usuarios (
  id_usuario SERIAL PRIMARY KEY,
  nombre_usuario VARCHAR(100) NOT NULL UNIQUE,
  correo VARCHAR(120) NOT NULL UNIQUE,
  contrasena VARCHAR(255) NOT NULL,
  id_rol INT NOT NULL REFERENCES rol (id_rol),
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE libros (
  id_libro SERIAL PRIMARY KEY,
  titulo VARCHAR(180) NOT NULL,
  autor VARCHAR(140) NOT NULL,
  genero VARCHAR(80) NOT NULL,
  editorial VARCHAR(120) NOT NULL,
  anio_edicion INT NOT NULL CHECK (anio_edicion >= 1500 AND anio_edicion <= 2100),
  isbn VARCHAR(30) NOT NULL UNIQUE,
  paginas INT NOT NULL DEFAULT 200 CHECK (paginas > 0),
  idioma VARCHAR(40) NOT NULL DEFAULT 'Español',
  estado_conservacion VARCHAR(40) NOT NULL
    CHECK (estado_conservacion IN (
      'Como nuevo',
      'Muy buen estado',
      'Buen estado',
      'Leído / Con marcas de uso'
    )),
  detalle_fisico TEXT NOT NULL,
  sinopsis TEXT NOT NULL,
  precio_original INT NOT NULL CHECK (precio_original > 0),
  precio_usado INT NOT NULL CHECK (precio_usado > 0),
  stock INT NOT NULL DEFAULT 1 CHECK (stock >= 0),
  es_ejemplar_unico BOOLEAN NOT NULL DEFAULT TRUE,
  color_portada VARCHAR(20) NOT NULL DEFAULT '#2D4A3E',
  imagen_url VARCHAR(500),
  creado_por INT REFERENCES usuarios (id_usuario) ON DELETE SET NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE pedidos (
  id_pedido SERIAL PRIMARY KEY,
  codigo_pedido VARCHAR(30) NOT NULL UNIQUE,
  id_usuario INT REFERENCES usuarios (id_usuario) ON DELETE SET NULL,
  nombre_cliente VARCHAR(120) NOT NULL,
  correo_cliente VARCHAR(120) NOT NULL,
  direccion_envio VARCHAR(255) NOT NULL,
  metodo_entrega VARCHAR(40) NOT NULL DEFAULT 'Envío a domicilio',
  total INT NOT NULL CHECK (total >= 0),
  ahorro_total INT NOT NULL DEFAULT 0,
  estado VARCHAR(30) NOT NULL DEFAULT 'Confirmado'
    CHECK (estado IN ('Confirmado', 'Reservado', 'Entregado', 'Cancelado')),
  creado_en TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE pedido_detalles (
  id_detalle SERIAL PRIMARY KEY,
  id_pedido INT NOT NULL REFERENCES pedidos (id_pedido) ON DELETE CASCADE,
  id_libro INT REFERENCES libros (id_libro) ON DELETE SET NULL,
  titulo_libro VARCHAR(180) NOT NULL,
  estado_conservacion VARCHAR(40) NOT NULL,
  cantidad INT NOT NULL CHECK (cantidad > 0),
  precio_unitario INT NOT NULL CHECK (precio_unitario >= 0)
);

CREATE TABLE login_log (
  id_log SERIAL PRIMARY KEY,
  id_usuario INT REFERENCES usuarios (id_usuario) ON DELETE SET NULL,
  intento_nombre VARCHAR(100) NOT NULL,
  exito BOOLEAN NOT NULL,
  intentado_en TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_usuarios_rol ON usuarios (id_rol);
CREATE INDEX idx_libros_genero ON libros (genero);
CREATE INDEX idx_libros_estado ON libros (estado_conservacion);
CREATE INDEX idx_libros_precio ON libros (precio_usado);
CREATE INDEX idx_pedidos_usuario ON pedidos (id_usuario);
CREATE INDEX idx_pedido_detalles_pedido ON pedido_detalles (id_pedido);
CREATE INDEX idx_login_log_usuario ON login_log (id_usuario);

INSERT INTO rol (name_rol, description_rol) VALUES
  ('admin', 'Librero administrador: publica, edita y retira ejemplares usados y gestiona pedidos'),
  ('usuario', 'Lector registrado: explora el catálogo, reserva ejemplares y consulta sus pedidos');
