import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../config/db.js";
import { validarContrasena, validarCorreo } from "../utils/validaciones.js";

const registrarIntento = async (idUsuario, nombre, exito) => {
  try {
    await pool.query(
      "INSERT INTO login_log (id_usuario, intento_nombre, exito) VALUES ($1, $2, $3)",
      [idUsuario, nombre.slice(0, 100), exito]
    );
  } catch (error) {
    console.error("No se pudo guardar el registro de acceso:", error.message);
  }
};

const emitirSesion = (usuarioDb) => {
  const payload = {
    id: usuarioDb.id_usuario,
    usuario: usuarioDb.nombre_usuario,
    correo: usuarioDb.correo,
    rol: usuarioDb.name_rol,
  };
  const token = jwt.sign(payload, process.env.JWT_SECRETO, { expiresIn: "4h" });
  return { token, usuario: payload };
};

export const iniciarSesion = async (req, res) => {
  const { usuario, contrasena } = req.body ?? {};

  if (typeof usuario !== "string" || !usuario.trim()) {
    return res.status(400).json({ mensaje: "El usuario o correo es obligatorio" });
  }

  const errorContrasena = validarContrasena(contrasena);
  if (errorContrasena) {
    return res.status(400).json({ mensaje: errorContrasena });
  }

  const identificador = usuario.trim();

  try {
    const { rows } = await pool.query(
      `SELECT u.id_usuario, u.nombre_usuario, u.correo, u.contrasena, u.activo, r.name_rol
       FROM usuarios u
       JOIN rol r ON r.id_rol = u.id_rol
       WHERE LOWER(u.nombre_usuario) = LOWER($1) OR LOWER(u.correo) = LOWER($1)`,
      [identificador]
    );
    const encontrado = rows[0];
    const valido = encontrado && (await bcrypt.compare(contrasena, encontrado.contrasena));

    if (!valido) {
      await registrarIntento(encontrado?.id_usuario ?? null, identificador, false);
      return res.status(401).json({ mensaje: "Usuario o contraseña incorrectos" });
    }

    if (!encontrado.activo) {
      await registrarIntento(encontrado.id_usuario, identificador, false);
      return res.status(403).json({ mensaje: "Tu cuenta se encuentra desactivada" });
    }

    await registrarIntento(encontrado.id_usuario, identificador, true);
    res.json(emitirSesion(encontrado));
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error interno del servidor" });
  }
};

export const registrarUsuario = async (req, res) => {
  const { usuario, correo, contrasena } = req.body ?? {};

  if (typeof usuario !== "string" || usuario.trim().length < 3) {
    return res.status(400).json({ mensaje: "El nombre de usuario debe tener al menos 3 caracteres" });
  }

  const errorCorreo = validarCorreo(correo);
  if (errorCorreo) {
    return res.status(400).json({ mensaje: errorCorreo });
  }

  const errorContrasena = validarContrasena(contrasena);
  if (errorContrasena) {
    return res.status(400).json({ mensaje: errorContrasena });
  }

  const nombreLimpio = usuario.trim();
  const correoLimpio = correo.trim().toLowerCase();

  try {
    const existente = await pool.query(
      "SELECT id_usuario FROM usuarios WHERE LOWER(nombre_usuario) = LOWER($1) OR LOWER(correo) = LOWER($2)",
      [nombreLimpio, correoLimpio]
    );
    if (existente.rows.length > 0) {
      return res.status(409).json({ mensaje: "Ese usuario o correo ya está registrado" });
    }

    const hash = await bcrypt.hash(contrasena, 10);
    const { rows } = await pool.query(
      `INSERT INTO usuarios (nombre_usuario, correo, contrasena, id_rol)
       VALUES ($1, $2, $3, (SELECT id_rol FROM rol WHERE name_rol = 'usuario'))
       RETURNING id_usuario, nombre_usuario, correo`,
      [nombreLimpio, correoLimpio, hash]
    );

    const nuevo = { ...rows[0], name_rol: "usuario" };
    res.status(201).json(emitirSesion(nuevo));
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "No se pudo completar el registro" });
  }
};

export const recuperarContrasena = async (req, res) => {
  const { usuario, correo, nuevaContrasena } = req.body ?? {};

  if (typeof usuario !== "string" || !usuario.trim()) {
    return res.status(400).json({ mensaje: "El usuario es obligatorio" });
  }

  const errorCorreo = validarCorreo(correo);
  if (errorCorreo) {
    return res.status(400).json({ mensaje: errorCorreo });
  }

  const errorContrasena = validarContrasena(nuevaContrasena);
  if (errorContrasena) {
    return res.status(400).json({ mensaje: errorContrasena });
  }

  try {
    const { rows } = await pool.query(
      `SELECT id_usuario FROM usuarios
       WHERE LOWER(nombre_usuario) = LOWER($1) AND LOWER(correo) = LOWER($2)`,
      [usuario.trim(), correo.trim().toLowerCase()]
    );

    if (rows.length === 0) {
      return res.status(404).json({ mensaje: "No encontramos una cuenta que coincida con ese usuario y correo" });
    }

    const hash = await bcrypt.hash(nuevaContrasena, 10);
    await pool.query("UPDATE usuarios SET contrasena = $1 WHERE id_usuario = $2", [
      hash,
      rows[0].id_usuario,
    ]);

    res.json({ mensaje: "Contraseña actualizada correctamente. Ya puedes iniciar sesión." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "No se pudo actualizar la contraseña" });
  }
};

export const obtenerPerfil = (req, res) => {
  res.json({ usuario: req.usuario });
};
