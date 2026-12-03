const URL_BASE = (import.meta.env.VITE_API_URL ?? "http://localhost:3001")
  .trim()
  .replace(/\/+$/, "");

export const URL_API = URL_BASE.endsWith("/api") ? URL_BASE : `${URL_BASE}/api`;

export const CLAVE_SESION = "elanaquel_sesion";
export const CLAVE_TOKEN = "elanaquel_token";

export const obtenerToken = () => localStorage.getItem(CLAVE_TOKEN);

export const llamarApi = async (ruta, opciones = {}) => {
  let respuesta;
  try {
    respuesta = await fetch(`${URL_API}${ruta}`, opciones);
  } catch {
    throw new Error("No se pudo conectar con el servidor de la librería");
  }
  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) {
    throw new Error(datos.mensaje ?? "Ocurrió un error al procesar la solicitud");
  }
  return datos;
};

export const encabezadosAuth = () => {
  const token = obtenerToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};
