import { pool } from "../config/db.js";

export const listarUsuarios = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT u.id_user AS id,
              u.name_user AS usuario,
              u.email AS correo,
              r.name_rol AS rol,
              u.active AS activo,
              u.created_at AS creado_en
       FROM users u
       JOIN rol r ON r.id_rol = u.id_rol
       ORDER BY u.id_user`
    );
    res.json({ usuarios: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error interno del servidor" });
  }
};
