import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import pg from "pg";
import { librosIniciales, usuariosIniciales } from "../../db/datosIniciales.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const RAIZ_BACKEND = path.resolve(__dirname, "../..");

const urlConexion = (process.env.DATABASE_URL ?? "sqlite:./db/libreria.sqlite").trim();
const usarPostgres = urlConexion.startsWith("postgres://") || urlConexion.startsWith("postgresql://");

const CAMPOS_BOOLEANOS = new Set(["activo", "es_ejemplar_unico", "exito"]);

const normalizarParametroSqlite = (valor) => {
  if (valor === undefined) return null;
  if (typeof valor === "boolean") return valor ? 1 : 0;
  return valor;
};

const normalizarFilaSqlite = (fila) => {
  const resultado = { ...fila };
  for (const clave of Object.keys(resultado)) {
    if (CAMPOS_BOOLEANOS.has(clave) && (resultado[clave] === 0 || resultado[clave] === 1)) {
      resultado[clave] = Boolean(resultado[clave]);
    }
  }
  return resultado;
};

const adaptarSqlParaSqlite = (sql, params = []) => {
  const expandidos = [];
  let convertido = sql
    .replace(/\bNOW\(\)/gi, "CURRENT_TIMESTAMP")
    .replace(/\bILIKE\b/gi, "LIKE");

  convertido = convertido.replace(/\$(\d+)/g, (_, indiceTexto) => {
    const indice = Number(indiceTexto) - 1;
    expandidos.push(normalizarParametroSqlite(params[indice]));
    return "?";
  });

  return { sql: convertido, params: expandidos };
};

const ESQUEMA_SQLITE = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS rol (
  id_rol INTEGER PRIMARY KEY AUTOINCREMENT,
  name_rol TEXT NOT NULL UNIQUE,
  description_rol TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS usuarios (
  id_usuario INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre_usuario TEXT NOT NULL UNIQUE,
  correo TEXT NOT NULL UNIQUE,
  contrasena TEXT NOT NULL,
  id_rol INTEGER NOT NULL REFERENCES rol (id_rol),
  activo INTEGER NOT NULL DEFAULT 1,
  creado_en TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS libros (
  id_libro INTEGER PRIMARY KEY AUTOINCREMENT,
  titulo TEXT NOT NULL,
  autor TEXT NOT NULL,
  genero TEXT NOT NULL,
  editorial TEXT NOT NULL,
  anio_edicion INTEGER NOT NULL CHECK (anio_edicion >= 1500 AND anio_edicion <= 2100),
  isbn TEXT NOT NULL UNIQUE,
  paginas INTEGER NOT NULL DEFAULT 200 CHECK (paginas > 0),
  idioma TEXT NOT NULL DEFAULT 'Español',
  estado_conservacion TEXT NOT NULL
    CHECK (estado_conservacion IN (
      'Como nuevo',
      'Muy buen estado',
      'Buen estado',
      'Leído / Con marcas de uso'
    )),
  detalle_fisico TEXT NOT NULL,
  sinopsis TEXT NOT NULL,
  precio_original INTEGER NOT NULL CHECK (precio_original > 0),
  precio_usado INTEGER NOT NULL CHECK (precio_usado > 0),
  stock INTEGER NOT NULL DEFAULT 1 CHECK (stock >= 0),
  es_ejemplar_unico INTEGER NOT NULL DEFAULT 1,
  color_portada TEXT NOT NULL DEFAULT '#2D4A3E',
  imagen_url TEXT,
  creado_por INTEGER REFERENCES usuarios (id_usuario) ON DELETE SET NULL,
  creado_en TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pedidos (
  id_pedido INTEGER PRIMARY KEY AUTOINCREMENT,
  codigo_pedido TEXT NOT NULL UNIQUE,
  id_usuario INTEGER REFERENCES usuarios (id_usuario) ON DELETE SET NULL,
  nombre_cliente TEXT NOT NULL,
  correo_cliente TEXT NOT NULL,
  direccion_envio TEXT NOT NULL,
  metodo_entrega TEXT NOT NULL DEFAULT 'Envío a domicilio',
  total INTEGER NOT NULL CHECK (total >= 0),
  ahorro_total INTEGER NOT NULL DEFAULT 0,
  estado TEXT NOT NULL DEFAULT 'Confirmado'
    CHECK (estado IN ('Confirmado', 'Reservado', 'Entregado', 'Cancelado')),
  creado_en TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pedido_detalles (
  id_detalle INTEGER PRIMARY KEY AUTOINCREMENT,
  id_pedido INTEGER NOT NULL REFERENCES pedidos (id_pedido) ON DELETE CASCADE,
  id_libro INTEGER REFERENCES libros (id_libro) ON DELETE SET NULL,
  titulo_libro TEXT NOT NULL,
  estado_conservacion TEXT NOT NULL,
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  precio_unitario INTEGER NOT NULL CHECK (precio_unitario >= 0)
);

CREATE TABLE IF NOT EXISTS login_log (
  id_log INTEGER PRIMARY KEY AUTOINCREMENT,
  id_usuario INTEGER REFERENCES usuarios (id_usuario) ON DELETE SET NULL,
  intento_nombre TEXT NOT NULL,
  exito INTEGER NOT NULL,
  intentado_en TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_usuarios_rol ON usuarios (id_rol);
CREATE INDEX IF NOT EXISTS idx_libros_genero ON libros (genero);
CREATE INDEX IF NOT EXISTS idx_libros_estado ON libros (estado_conservacion);
CREATE INDEX IF NOT EXISTS idx_libros_precio ON libros (precio_usado);
CREATE INDEX IF NOT EXISTS idx_pedidos_usuario ON pedidos (id_usuario);
CREATE INDEX IF NOT EXISTS idx_pedido_detalles_pedido ON pedido_detalles (id_pedido);
CREATE INDEX IF NOT EXISTS idx_login_log_usuario ON login_log (id_usuario);

INSERT OR IGNORE INTO rol (name_rol, description_rol) VALUES
  ('admin', 'Librero administrador: publica, edita y retira ejemplares usados y gestiona pedidos'),
  ('usuario', 'Lector registrado: explora el catálogo, reserva ejemplares y consulta sus pedidos');
`;

const ESQUEMA_POSTGRES = `
CREATE TABLE IF NOT EXISTS rol (
  id_rol SERIAL PRIMARY KEY,
  name_rol VARCHAR(50) NOT NULL UNIQUE,
  description_rol VARCHAR(200) NOT NULL
);

CREATE TABLE IF NOT EXISTS usuarios (
  id_usuario SERIAL PRIMARY KEY,
  nombre_usuario VARCHAR(100) NOT NULL UNIQUE,
  correo VARCHAR(120) NOT NULL UNIQUE,
  contrasena VARCHAR(255) NOT NULL,
  id_rol INT NOT NULL REFERENCES rol (id_rol),
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS libros (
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

CREATE TABLE IF NOT EXISTS pedidos (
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

CREATE TABLE IF NOT EXISTS pedido_detalles (
  id_detalle SERIAL PRIMARY KEY,
  id_pedido INT NOT NULL REFERENCES pedidos (id_pedido) ON DELETE CASCADE,
  id_libro INT REFERENCES libros (id_libro) ON DELETE SET NULL,
  titulo_libro VARCHAR(180) NOT NULL,
  estado_conservacion VARCHAR(40) NOT NULL,
  cantidad INT NOT NULL CHECK (cantidad > 0),
  precio_unitario INT NOT NULL CHECK (precio_unitario >= 0)
);

CREATE TABLE IF NOT EXISTS login_log (
  id_log SERIAL PRIMARY KEY,
  id_usuario INT REFERENCES usuarios (id_usuario) ON DELETE SET NULL,
  intento_nombre VARCHAR(100) NOT NULL,
  exito BOOLEAN NOT NULL,
  intentado_en TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_usuarios_rol ON usuarios (id_rol);
CREATE INDEX IF NOT EXISTS idx_libros_genero ON libros (genero);
CREATE INDEX IF NOT EXISTS idx_libros_estado ON libros (estado_conservacion);
CREATE INDEX IF NOT EXISTS idx_libros_precio ON libros (precio_usado);
CREATE INDEX IF NOT EXISTS idx_pedidos_usuario ON pedidos (id_usuario);
CREATE INDEX IF NOT EXISTS idx_pedido_detalles_pedido ON pedido_detalles (id_pedido);
CREATE INDEX IF NOT EXISTS idx_login_log_usuario ON login_log (id_usuario);

INSERT INTO rol (name_rol, description_rol) VALUES
  ('admin', 'Librero administrador: publica, edita y retira ejemplares usados y gestiona pedidos'),
  ('usuario', 'Lector registrado: explora el catálogo, reserva ejemplares y consulta sus pedidos')
ON CONFLICT (name_rol) DO NOTHING;
`;

let poolImplementacion;

if (usarPostgres) {
  const requiereSsl =
    process.env.DB_SSL === "true" ||
    /sslmode=require|\.render\.com|\.neon\.tech|\.supabase\.co/i.test(urlConexion);

  poolImplementacion = new pg.Pool({
    connectionString: urlConexion,
    ...(requiereSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  });
} else {
  const { DatabaseSync } = await import("node:sqlite");
  const rutaRelativa = urlConexion.replace(/^sqlite:/i, "") || "./db/libreria.sqlite";
  const rutaAbsoluta = path.isAbsolute(rutaRelativa)
    ? rutaRelativa
    : path.resolve(RAIZ_BACKEND, rutaRelativa);

  fs.mkdirSync(path.dirname(rutaAbsoluta), { recursive: true });
  const db = new DatabaseSync(rutaAbsoluta);
  db.exec(ESQUEMA_SQLITE);

  const ejecutarQuery = async (sql, params = []) => {
    const limpio = sql.trim();
    if (/^(BEGIN|COMMIT|ROLLBACK)\b/i.test(limpio)) {
      db.exec(limpio);
      return { rows: [], rowCount: 0 };
    }

    const { sql: sqlSqlite, params: parametrosSqlite } = adaptarSqlParaSqlite(limpio, params);
    const retornaFilas =
      /^(SELECT|WITH|PRAGMA)\b/i.test(sqlSqlite) || /\bRETURNING\b/i.test(sqlSqlite);
    const sentencia = db.prepare(sqlSqlite);

    if (retornaFilas) {
      const filas = sentencia.all(...parametrosSqlite).map(normalizarFilaSqlite);
      return { rows: filas, rowCount: filas.length };
    }

    const info = sentencia.run(...parametrosSqlite);
    return { rows: [], rowCount: Number(info.changes ?? 0) };
  };

  poolImplementacion = {
    query: ejecutarQuery,
    connect: async () => ({
      query: ejecutarQuery,
      release: () => {},
    }),
    end: async () => {
      db.close();
    },
  };
}

export const motorBaseDeDatos = usarPostgres ? "postgresql" : "sqlite";
export const pool = poolImplementacion;

export const inicializarBaseDeDatos = async () => {
  if (usarPostgres) {
    await pool.query(ESQUEMA_POSTGRES);
  }

  const { rows: conteoUsuarios } = await pool.query("SELECT COUNT(*) AS total FROM usuarios");
  if (Number(conteoUsuarios[0]?.total ?? 0) === 0) {
    for (const u of usuariosIniciales) {
      const hash = await bcrypt.hash(u.contrasena, 10);
      await pool.query(
        `INSERT INTO usuarios (nombre_usuario, correo, contrasena, id_rol)
         VALUES ($1, $2, $3, (SELECT id_rol FROM rol WHERE name_rol = $4))
         ON CONFLICT (nombre_usuario) DO NOTHING`,
        [u.nombre, u.correo, hash, u.rol]
      );
    }
    console.log("Usuarios iniciales sembrados automáticamente.");
  }

  const { rows: conteoLibros } = await pool.query("SELECT COUNT(*) AS total FROM libros");
  if (Number(conteoLibros[0]?.total ?? 0) === 0) {
    const { rows: adminRows } = await pool.query(
      "SELECT id_usuario FROM usuarios WHERE nombre_usuario = 'librero'"
    );
    const idLibrero = adminRows[0]?.id_usuario ?? null;

    for (const libro of librosIniciales) {
      await pool.query(
        `INSERT INTO libros (
          titulo, autor, genero, editorial, anio_edicion, isbn, paginas, idioma,
          estado_conservacion, detalle_fisico, sinopsis, precio_original, precio_usado,
          stock, es_ejemplar_unico, color_portada, creado_por
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8,
          $9, $10, $11, $12, $13,
          $14, $15, $16, $17
        )
        ON CONFLICT (isbn) DO NOTHING`,
        [
          libro.titulo,
          libro.autor,
          libro.genero,
          libro.editorial,
          libro.anio_edicion,
          libro.isbn,
          libro.paginas,
          libro.idioma,
          libro.estado_conservacion,
          libro.detalle_fisico,
          libro.sinopsis,
          libro.precio_original,
          libro.precio_usado,
          libro.stock,
          libro.es_ejemplar_unico,
          libro.color_portada,
          idLibrero,
        ]
      );
    }
    console.log(`Catálogo inicial sembrado automáticamente (${librosIniciales.length} libros).`);
  }
};
