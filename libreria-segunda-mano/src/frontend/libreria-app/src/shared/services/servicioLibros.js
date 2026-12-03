import { encabezadosAuth, llamarApi } from "./servicioApi";

export const obtenerLibros = async (filtros = {}) => {
  const params = new URLSearchParams();
  if (filtros.busqueda) params.set("busqueda", filtros.busqueda);
  if (filtros.genero && filtros.genero !== "Todos") params.set("genero", filtros.genero);
  if (filtros.estado && filtros.estado !== "Todos") {
    const valor = Array.isArray(filtros.estado) ? filtros.estado.join(",") : filtros.estado;
    if (valor) params.set("estado", valor);
  }
  if (filtros.precioMin !== "" && filtros.precioMin !== undefined) {
    params.set("precioMin", String(filtros.precioMin));
  }
  if (filtros.precioMax !== "" && filtros.precioMax !== undefined) {
    params.set("precioMax", String(filtros.precioMax));
  }
  if (filtros.soloDisponibles) params.set("soloDisponibles", "true");
  if (filtros.orden) params.set("orden", filtros.orden);

  const query = params.toString();
  return llamarApi(`/libros${query ? `?${query}` : ""}`);
};

export const obtenerLibroPorId = async (id) => {
  return llamarApi(`/libros/${id}`);
};

export const crearLibro = async (datosLibro) => {
  return llamarApi("/libros", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...encabezadosAuth(),
    },
    body: JSON.stringify(datosLibro),
  });
};

export const actualizarLibro = async (id, datosLibro) => {
  return llamarApi(`/libros/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...encabezadosAuth(),
    },
    body: JSON.stringify(datosLibro),
  });
};

export const eliminarLibro = async (id) => {
  return llamarApi(`/libros/${id}`, {
    method: "DELETE",
    headers: { ...encabezadosAuth() },
  });
};
