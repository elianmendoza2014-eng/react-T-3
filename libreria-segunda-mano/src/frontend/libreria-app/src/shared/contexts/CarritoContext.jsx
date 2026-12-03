import { createContext, useEffect, useState } from "react";

const CLAVE_CARRITO = "elanaquel_carrito";

export const CarritoContext = createContext(null);

const leerCarritoInicial = () => {
  try {
    const guardado = localStorage.getItem(CLAVE_CARRITO);
    return guardado ? JSON.parse(guardado) : [];
  } catch {
    return [];
  }
};

export function CarritoProvider({ children }) {
  const [items, setItems] = useState(leerCarritoInicial);

  useEffect(() => {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(items));
  }, [items]);

  const agregarAlCarrito = (libro) => {
    if (!libro || libro.stock <= 0) return { ok: false, mensaje: "Este ejemplar está agotado" };

    let resultado = { ok: true, mensaje: `"${libro.titulo}" añadido a tu cesta` };

    setItems((prev) => {
      const existente = prev.find((i) => i.id_libro === libro.id_libro);
      if (existente) {
        if (existente.cantidad >= libro.stock) {
          resultado = {
            ok: false,
            mensaje: `Ya tienes el máximo disponible (${libro.stock}) de "${libro.titulo}" en tu cesta`,
          };
          return prev;
        }
        return prev.map((i) =>
          i.id_libro === libro.id_libro
            ? { ...i, cantidad: i.cantidad + 1, stock: libro.stock }
            : i
        );
      }
      return [
        ...prev,
        {
          id_libro: libro.id_libro,
          titulo: libro.titulo,
          autor: libro.autor,
          editorial: libro.editorial,
          anio_edicion: libro.anio_edicion,
          estado_conservacion: libro.estado_conservacion,
          precio_original: libro.precio_original,
          precio_usado: libro.precio_usado,
          stock: libro.stock,
          es_ejemplar_unico: libro.es_ejemplar_unico,
          color_portada: libro.color_portada,
          imagen_url: libro.imagen_url,
          cantidad: 1,
        },
      ];
    });

    return resultado;
  };

  const cambiarCantidad = (idLibro, nuevaCantidad) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.id_libro !== idLibro) return item;
          const acotada = Math.min(item.stock, Math.max(0, nuevaCantidad));
          return { ...item, cantidad: acotada };
        })
        .filter((item) => item.cantidad > 0)
    );
  };

  const quitarDelCarrito = (idLibro) => {
    setItems((prev) => prev.filter((item) => item.id_libro !== idLibro));
  };

  const vaciarCarrito = () => {
    setItems([]);
  };

  const totalArticulos = items.reduce((acc, item) => acc + item.cantidad, 0);
  const totalPagar = items.reduce((acc, item) => acc + item.precio_usado * item.cantidad, 0);
  const totalOriginal = items.reduce((acc, item) => acc + item.precio_original * item.cantidad, 0);
  const ahorroTotal = Math.max(0, totalOriginal - totalPagar);

  return (
    <CarritoContext.Provider
      value={{
        items,
        totalArticulos,
        totalPagar,
        totalOriginal,
        ahorroTotal,
        agregarAlCarrito,
        cambiarCantidad,
        quitarDelCarrito,
        vaciarCarrito,
      }}
    >
      {children}
    </CarritoContext.Provider>
  );
}
