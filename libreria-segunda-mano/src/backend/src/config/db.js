import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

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

let poolImplementacion;

if (usarPostgres) {
  poolImplementacion = new pg.Pool({
    connectionString: urlConexion,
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
    const retornaFilas = /^(SELECT|WITH|PRAGMA)\b/i.test(sqlSqlite) || /\bRETURNING\b/i.test(sqlSqlite);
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
