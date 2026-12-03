import { pool } from "../config/db.js";

export const listarUsuarios = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT u.id_usuario AS id,
              u.nombre_usuario AS usuario,
              u.correo AS correo,
              r.name_rol AS rol,
              u.activo AS activo,
              u.creado_en AS creado_en
       FROM usuarios u
       JOIN rol r ON r.id_rol = u.id_rol
       ORDER BY u.id_usuario`
    );
    res.json({ usuarios: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error interno del servidor" });
  }
};
