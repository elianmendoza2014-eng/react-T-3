export const ESTADOS_CONSERVACION = [
  "Como nuevo",
  "Muy buen estado",
  "Buen estado",
  "Leído / Con marcas de uso",
];

export const validarContrasena = (contrasena) => {
  if (typeof contrasena !== "string" || contrasena.length === 0) return "La contraseña es obligatoria";
  if (contrasena.length < 8) return "La contraseña debe tener mínimo 8 caracteres";
  if (contrasena.length > 72) return "La contraseña no puede superar los 72 caracteres";
  if (/\s/.test(contrasena)) return "La contraseña no puede tener espacios";
  if (!/[A-Za-z]/.test(contrasena)) return "La contraseña debe incluir al menos una letra";
  if (!/\d/.test(contrasena)) return "La contraseña debe incluir al menos un número";
  return null;
};

export const validarCorreo = (correo) => {
  if (typeof correo !== "string" || !correo.trim()) return "El correo electrónico es obligatorio";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) return "Ingresa un correo electrónico válido";
  return null;
};

export const validarLibro = (datos = {}) => {
  if (!datos.titulo || typeof datos.titulo !== "string" || !datos.titulo.trim()) {
    return "El título del libro es obligatorio";
  }
  if (!datos.autor || typeof datos.autor !== "string" || !datos.autor.trim()) {
    return "El autor es obligatorio";
  }
  if (!datos.genero || typeof datos.genero !== "string" || !datos.genero.trim()) {
    return "El género literario es obligatorio";
  }
  if (!datos.editorial || typeof datos.editorial !== "string" || !datos.editorial.trim()) {
    return "La editorial es obligatoria";
  }
  if (!datos.isbn || typeof datos.isbn !== "string" || !datos.isbn.trim()) {
    return "El ISBN es obligatorio";
  }
  const anio = Number(datos.anio_edicion);
  if (!Number.isInteger(anio) || anio < 1500 || anio > 2100) {
    return "El año de edición debe ser un número válido";
  }
  if (!ESTADOS_CONSERVACION.includes(datos.estado_conservacion)) {
    return "El estado de conservación seleccionado no es válido";
  }
  if (!datos.detalle_fisico || typeof datos.detalle_fisico !== "string" || !datos.detalle_fisico.trim()) {
    return "La descripción detallada del estado físico es obligatoria";
  }
  const precioOriginal = Number(datos.precio_original);
  const precioUsado = Number(datos.precio_usado);
  if (!Number.isFinite(precioOriginal) || precioOriginal <= 0) {
    return "El precio original debe ser mayor a cero";
  }
  if (!Number.isFinite(precioUsado) || precioUsado <= 0) {
    return "El precio de segunda mano debe ser mayor a cero";
  }
  if (precioUsado > precioOriginal) {
    return "El precio de segunda mano no debería superar el precio original";
  }
  const stock = Number(datos.stock);
  if (!Number.isInteger(stock) || stock < 0) {
    return "El stock debe ser un número entero mayor o igual a cero";
  }
  return null;
};
