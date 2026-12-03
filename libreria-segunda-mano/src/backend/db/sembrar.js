import bcrypt from "bcryptjs";
import { pool, motorBaseDeDatos, inicializarBaseDeDatos } from "../src/config/db.js";
import { librosIniciales, usuariosIniciales } from "./datosIniciales.js";

try {
  console.log(`Sembrando base de datos (${motorBaseDeDatos})...`);
  await inicializarBaseDeDatos();

  for (const u of usuariosIniciales) {
    const hash = await bcrypt.hash(u.contrasena, 10);
    await pool.query(
      `INSERT INTO usuarios (nombre_usuario, correo, contrasena, id_rol)
       VALUES ($1, $2, $3, (SELECT id_rol FROM rol WHERE name_rol = $4))
       ON CONFLICT (nombre_usuario) DO UPDATE
       SET correo = EXCLUDED.correo, contrasena = EXCLUDED.contrasena, id_rol = EXCLUDED.id_rol`,
      [u.nombre, u.correo, hash, u.rol]
    );
    console.log(`Usuario listo: ${u.nombre} (${u.rol}) - ${u.correo}`);
  }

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
      ON CONFLICT (isbn) DO UPDATE SET
        titulo = EXCLUDED.titulo,
        autor = EXCLUDED.autor,
        genero = EXCLUDED.genero,
        editorial = EXCLUDED.editorial,
        anio_edicion = EXCLUDED.anio_edicion,
        paginas = EXCLUDED.paginas,
        idioma = EXCLUDED.idioma,
        estado_conservacion = EXCLUDED.estado_conservacion,
        detalle_fisico = EXCLUDED.detalle_fisico,
        sinopsis = EXCLUDED.sinopsis,
        precio_original = EXCLUDED.precio_original,
        precio_usado = EXCLUDED.precio_usado,
        stock = EXCLUDED.stock,
        es_ejemplar_unico = EXCLUDED.es_ejemplar_unico,
        color_portada = EXCLUDED.color_portada`,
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
    console.log(`Ejemplar listo: "${libro.titulo}" (${libro.estado_conservacion})`);
  }

  console.log(
    `\nSiembra finalizada: ${usuariosIniciales.length} usuarios y ${librosIniciales.length} libros cargados.`
  );
} catch (error) {
  console.error("No se pudo sembrar la base de datos:", error.message || error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
