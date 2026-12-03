import {
  CLAVE_SESION,
  CLAVE_TOKEN,
  encabezadosAuth,
  llamarApi,
  obtenerToken,
} from "./servicioApi";

export { obtenerToken };

export const obtenerSesion = () => {
  const sesion = localStorage.getItem(CLAVE_SESION);
  try {
    return sesion ? JSON.parse(sesion) : null;
  } catch {
    return null;
  }
};

const guardarSesion = (datos) => {
  localStorage.setItem(CLAVE_TOKEN, datos.token);
  localStorage.setItem(CLAVE_SESION, JSON.stringify(datos.usuario));
  return datos.usuario;
};

export const iniciarSesion = async ({ usuario, contrasena }) => {
  const datos = await llamarApi("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ usuario, contrasena }),
  });
  return guardarSesion(datos);
};

export const registrarUsuario = async ({ usuario, correo, contrasena }) => {
  const datos = await llamarApi("/auth/registro", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ usuario, correo, contrasena }),
  });
  return guardarSesion(datos);
};

export const recuperarContrasena = async ({ usuario, correo, nuevaContrasena }) => {
  return llamarApi("/auth/recuperar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ usuario, correo, nuevaContrasena }),
  });
};

export const cerrarSesion = () => {
  localStorage.removeItem(CLAVE_TOKEN);
  localStorage.removeItem(CLAVE_SESION);
};

export const obtenerUsuarios = async () => {
  const datos = await llamarApi("/usuarios", {
    headers: { ...encabezadosAuth() },
  });
  return datos.usuarios;
};
