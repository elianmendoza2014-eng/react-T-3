import { pool } from "../config/db.js";
import { validarCorreo } from "../utils/validaciones.js";

const generarCodigoPedido = () => {
  const ahora = new Date();
  const sello = `${ahora.getFullYear()}${String(ahora.getMonth() + 1).padStart(2, "0")}${String(
    ahora.getDate()
  ).padStart(2, "0")}`;
  const sufijo = Math.floor(1000 + Math.random() * 9000);
  return `ANQ-${sello}-${sufijo}`;
};

export const crearPedido = async (req, res) => {
  const {
    nombre_cliente,
    correo_cliente,
    direccion_envio,
    metodo_entrega = "Envío a domicilio",
    items,
  } = req.body ?? {};

  if (!nombre_cliente || typeof nombre_cliente !== "string" || !nombre_cliente.trim()) {
    return res.status(400).json({ mensaje: "El nombre completo es obligatorio para confirmar la reserva" });
  }
  const errorCorreo = validarCorreo(correo_cliente);
  if (errorCorreo) {
    return res.status(400).json({ mensaje: errorCorreo });
  }
  if (!direccion_envio || typeof direccion_envio !== "string" || !direccion_envio.trim()) {
    return res.status(400).json({ mensaje: "Indica una dirección de envío o sede de recogida" });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ mensaje: "Tu carrito está vacío" });
  }

  const cliente = await pool.connect();

  try {
    await cliente.query("BEGIN");

    let total = 0;
    let ahorroTotal = 0;
    const detallesVerificados = [];

    for (const item of items) {
      const idLibro = Number(item.id_libro);
      const cantidad = Number(item.cantidad);

      if (!Number.isInteger(idLibro) || !Number.isInteger(cantidad) || cantidad <= 0) {
        await cliente.query("ROLLBACK");
        return res.status(400).json({ mensaje: "Cantidad o ejemplar inválido en el carrito" });
      }

      const { rows } = await cliente.query(
        `SELECT id_libro, titulo, estado_conservacion, precio_original, precio_usado, stock
         FROM libros
         WHERE id_libro = $1`,
        [idLibro]
      );

      if (rows.length === 0) {
        await cliente.query("ROLLBACK");
        return res.status(404).json({ mensaje: `El ejemplar #${idLibro} ya no está disponible` });
      }

      const libro = rows[0];
      if (libro.stock < cantidad) {
        await cliente.query("ROLLBACK");
        return res.status(409).json({
          mensaje:
            libro.stock === 0
              ? `"${libro.titulo}" ya fue reservado o vendido.`
              : `Solo queda(n) ${libro.stock} ejemplar(es) disponible(s) de "${libro.titulo}".`,
        });
      }

      await cliente.query("UPDATE libros SET stock = stock - $1 WHERE id_libro = $2", [
        cantidad,
        idLibro,
      ]);

      total += libro.precio_usado * cantidad;
      ahorroTotal += Math.max(0, libro.precio_original - libro.precio_usado) * cantidad;
      detallesVerificados.push({
        id_libro: libro.id_libro,
        titulo_libro: libro.titulo,
        estado_conservacion: libro.estado_conservacion,
        cantidad,
        precio_unitario: libro.precio_usado,
      });
    }

    const codigoPedido = generarCodigoPedido();
    const { rows: pedidoRows } = await cliente.query(
      `INSERT INTO pedidos (
        codigo_pedido, id_usuario, nombre_cliente, correo_cliente,
        direccion_envio, metodo_entrega, total, ahorro_total, estado
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Confirmado')
      RETURNING *`,
      [
        codigoPedido,
        req.usuario?.id ?? null,
        nombre_cliente.trim(),
        correo_cliente.trim().toLowerCase(),
        direccion_envio.trim(),
        metodo_entrega,
        total,
        ahorroTotal,
      ]
    );

    const pedido = pedidoRows[0];

    for (const det of detallesVerificados) {
      await cliente.query(
        `INSERT INTO pedido_detalles (
          id_pedido, id_libro, titulo_libro, estado_conservacion, cantidad, precio_unitario
        ) VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          pedido.id_pedido,
          det.id_libro,
          det.titulo_libro,
          det.estado_conservacion,
          det.cantidad,
          det.precio_unitario,
        ]
      );
    }

    await cliente.query("COMMIT");

    res.status(201).json({
      mensaje: "Pedido confirmado y ejemplares reservados con éxito",
      pedido: {
        ...pedido,
        items: detallesVerificados,
      },
    });
  } catch (error) {
    await cliente.query("ROLLBACK").catch(() => {});
    console.error(error);
    res.status(500).json({ mensaje: "No se pudo procesar el pedido" });
  } finally {
    cliente.release();
  }
};

export const listarPedidos = async (req, res) => {
  try {
    const esAdmin = req.usuario?.rol === "admin";

    const { rows: pedidos } = esAdmin
      ? await pool.query("SELECT * FROM pedidos ORDER BY id_pedido DESC")
      : await pool.query(
          "SELECT * FROM pedidos WHERE id_usuario = $1 OR LOWER(correo_cliente) = LOWER($2) ORDER BY id_pedido DESC",
          [req.usuario.id, req.usuario.correo ?? ""]
        );

    const pedidosConItems = [];
    for (const pedido of pedidos) {
      const { rows: items } = await pool.query(
        `SELECT id_detalle, id_libro, titulo_libro, estado_conservacion, cantidad, precio_unitario
         FROM pedido_detalles
         WHERE id_pedido = $1
         ORDER BY id_detalle`,
        [pedido.id_pedido]
      );
      pedidosConItems.push({ ...pedido, items });
    }

    res.json({ pedidos: pedidosConItems });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "No se pudieron cargar los pedidos" });
  }
};
