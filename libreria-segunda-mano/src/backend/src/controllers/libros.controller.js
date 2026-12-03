import { pool } from "../config/db.js";
import { validarLibro } from "../utils/validaciones.js";

export const listarLibros = async (req, res) => {
  const {
    busqueda = "",
    genero = "",
    estado = "",
    precioMin = "",
    precioMax = "",
    soloDisponibles = "",
    orden = "recientes",
  } = req.query;

  const condiciones = [];
  const parametros = [];

  if (busqueda.trim()) {
    parametros.push(`%${busqueda.trim()}%`);
    const p = `$${parametros.length}`;
    condiciones.push(
      `(LOWER(titulo) LIKE LOWER(${p}) OR LOWER(autor) LIKE LOWER(${p}) OR LOWER(editorial) LIKE LOWER(${p}) OR LOWER(isbn) LIKE LOWER(${p}))`
    );
  }

  if (genero.trim() && genero !== "Todos") {
    parametros.push(genero.trim());
    condiciones.push(`genero = $${parametros.length}`);
  }

  if (estado.trim() && estado !== "Todos") {
    const estadosLista = estado
      .split(",")
      .map((e) => e.trim())
      .filter(Boolean);
    if (estadosLista.length === 1) {
      parametros.push(estadosLista[0]);
      condiciones.push(`estado_conservacion = $${parametros.length}`);
    } else if (estadosLista.length > 1) {
      const marcadores = estadosLista.map((est) => {
        parametros.push(est);
        return `$${parametros.length}`;
      });
      condiciones.push(`estado_conservacion IN (${marcadores.join(", ")})`);
    }
  }

  if (precioMin !== "" && Number.isFinite(Number(precioMin))) {
    parametros.push(Number(precioMin));
    condiciones.push(`precio_usado >= $${parametros.length}`);
  }

  if (precioMax !== "" && Number.isFinite(Number(precioMax))) {
    parametros.push(Number(precioMax));
    condiciones.push(`precio_usado <= $${parametros.length}`);
  }

  if (soloDisponibles === "true") {
    condiciones.push("stock > 0");
  }

  const clausulaWhere = condiciones.length > 0 ? `WHERE ${condiciones.join(" AND ")}` : "";

  const mapaOrden = {
    recientes: "id_libro DESC",
    precio_asc: "precio_usado ASC",
    precio_desc: "precio_usado DESC",
    titulo_asc: "titulo ASC",
    descuento: "(precio_original - precio_usado) DESC",
  };
  const clausulaOrder = mapaOrden[orden] ?? mapaOrden.recientes;

  try {
    const { rows } = await pool.query(
      `SELECT id_libro, titulo, autor, genero, editorial, anio_edicion, isbn, paginas, idioma,
              estado_conservacion, detalle_fisico, sinopsis, precio_original, precio_usado,
              stock, es_ejemplar_unico, color_portada, imagen_url, creado_en
       FROM libros
       ${clausulaWhere}
       ORDER BY ${clausulaOrder}`,
      parametros
    );

    const { rows: generosRows } = await pool.query(
      "SELECT DISTINCT genero FROM libros ORDER BY genero ASC"
    );

    res.json({
      libros: rows,
      generos: generosRows.map((g) => g.genero),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "No se pudo consultar el catálogo de libros" });
  }
};

export const obtenerLibro = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ mensaje: "Identificador de libro inválido" });
  }

  try {
    const { rows } = await pool.query(
      `SELECT id_libro, titulo, autor, genero, editorial, anio_edicion, isbn, paginas, idioma,
              estado_conservacion, detalle_fisico, sinopsis, precio_original, precio_usado,
              stock, es_ejemplar_unico, color_portada, imagen_url, creado_en
       FROM libros
       WHERE id_libro = $1`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ mensaje: "Ejemplar no encontrado en el catálogo" });
    }

    const libro = rows[0];
    const { rows: relacionados } = await pool.query(
      `SELECT id_libro, titulo, autor, genero, editorial, anio_edicion, estado_conservacion,
              precio_original, precio_usado, stock, es_ejemplar_unico, color_portada, imagen_url
       FROM libros
       WHERE genero = $1 AND id_libro <> $2 AND stock > 0
       ORDER BY id_libro DESC
       LIMIT 3`,
      [libro.genero, id]
    );

    res.json({ libro, relacionados });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al consultar el detalle del ejemplar" });
  }
};

export const crearLibro = async (req, res) => {
  const datos = req.body ?? {};
  const errorValidacion = validarLibro(datos);
  if (errorValidacion) {
    return res.status(400).json({ mensaje: errorValidacion });
  }

  try {
    const duplicado = await pool.query("SELECT id_libro FROM libros WHERE LOWER(isbn) = LOWER($1)", [
      datos.isbn.trim(),
    ]);
    if (duplicado.rows.length > 0) {
      return res.status(409).json({ mensaje: "Ya existe un ejemplar registrado con ese ISBN" });
    }

    const stock = Number(datos.stock);
    const esUnico =
      typeof datos.es_ejemplar_unico === "boolean" ? datos.es_ejemplar_unico : stock <= 1;

    const { rows } = await pool.query(
      `INSERT INTO libros (
        titulo, autor, genero, editorial, anio_edicion, isbn, paginas, idioma,
        estado_conservacion, detalle_fisico, sinopsis, precio_original, precio_usado,
        stock, es_ejemplar_unico, color_portada, imagen_url, creado_por
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8,
        $9, $10, $11, $12, $13,
        $14, $15, $16, $17, $18
      )
      RETURNING *`,
      [
        datos.titulo.trim(),
        datos.autor.trim(),
        datos.genero.trim(),
        datos.editorial.trim(),
        Number(datos.anio_edicion),
        datos.isbn.trim(),
        Number(datos.paginas) > 0 ? Number(datos.paginas) : 220,
        (datos.idioma || "Español").trim(),
        datos.estado_conservacion,
        datos.detalle_fisico.trim(),
        (datos.sinopsis || "Ejemplar seleccionado y verificado por nuestro equipo de libreros.").trim(),
        Math.round(Number(datos.precio_original)),
        Math.round(Number(datos.precio_usado)),
        stock,
        esUnico,
        (datos.color_portada || "#2D4A3E").trim(),
        datos.imagen_url ? datos.imagen_url.trim() : null,
        req.usuario?.id ?? null,
      ]
    );

    res.status(201).json({ libro: rows[0], mensaje: "Ejemplar publicado correctamente" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "No se pudo publicar el ejemplar" });
  }
};

export const actualizarLibro = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ mensaje: "Identificador de libro inválido" });
  }

  const datos = req.body ?? {};
  const errorValidacion = validarLibro(datos);
  if (errorValidacion) {
    return res.status(400).json({ mensaje: errorValidacion });
  }

  try {
    const existe = await pool.query("SELECT id_libro FROM libros WHERE id_libro = $1", [id]);
    if (existe.rows.length === 0) {
      return res.status(404).json({ mensaje: "El ejemplar no existe" });
    }

    const isbnChoque = await pool.query(
      "SELECT id_libro FROM libros WHERE LOWER(isbn) = LOWER($1) AND id_libro <> $2",
      [datos.isbn.trim(), id]
    );
    if (isbnChoque.rows.length > 0) {
      return res.status(409).json({ mensaje: "Otro ejemplar ya utiliza ese ISBN" });
    }

    const stock = Number(datos.stock);
    const esUnico =
      typeof datos.es_ejemplar_unico === "boolean" ? datos.es_ejemplar_unico : stock <= 1;

    const { rows } = await pool.query(
      `UPDATE libros
       SET titulo = $1,
           autor = $2,
           genero = $3,
           editorial = $4,
           anio_edicion = $5,
           isbn = $6,
           paginas = $7,
           idioma = $8,
           estado_conservacion = $9,
           detalle_fisico = $10,
           sinopsis = $11,
           precio_original = $12,
           precio_usado = $13,
           stock = $14,
           es_ejemplar_unico = $15,
           color_portada = $16,
           imagen_url = $17
       WHERE id_libro = $18
       RETURNING *`,
      [
        datos.titulo.trim(),
        datos.autor.trim(),
        datos.genero.trim(),
        datos.editorial.trim(),
        Number(datos.anio_edicion),
        datos.isbn.trim(),
        Number(datos.paginas) > 0 ? Number(datos.paginas) : 220,
        (datos.idioma || "Español").trim(),
        datos.estado_conservacion,
        datos.detalle_fisico.trim(),
        (datos.sinopsis || "").trim(),
        Math.round(Number(datos.precio_original)),
        Math.round(Number(datos.precio_usado)),
        stock,
        esUnico,
        (datos.color_portada || "#2D4A3E").trim(),
        datos.imagen_url ? datos.imagen_url.trim() : null,
        id,
      ]
    );

    res.json({ libro: rows[0], mensaje: "Ejemplar actualizado correctamente" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "No se pudo actualizar el ejemplar" });
  }
};

export const eliminarLibro = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ mensaje: "Identificador de libro inválido" });
  }

  try {
    const { rowCount } = await pool.query("DELETE FROM libros WHERE id_libro = $1", [id]);
    if (rowCount === 0) {
      return res.status(404).json({ mensaje: "Ejemplar no encontrado" });
    }
    res.json({ mensaje: "Ejemplar retirado del inventario correctamente" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "No se pudo eliminar el ejemplar" });
  }
};
