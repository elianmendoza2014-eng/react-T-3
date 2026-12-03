import { encabezadosAuth, llamarApi } from "./servicioApi";

export const crearPedido = async (datosPedido) => {
  return llamarApi("/pedidos", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...encabezadosAuth(),
    },
    body: JSON.stringify(datosPedido),
  });
};

export const obtenerPedidos = async () => {
  const datos = await llamarApi("/pedidos", {
    headers: { ...encabezadosAuth() },
  });
  return datos.pedidos;
};
