export const ESTADOS_CONSERVACION = [
  "Como nuevo",
  "Muy buen estado",
  "Buen estado",
  "Leído / Con marcas de uso",
];

export const DESCRIPCIONES_ESTADO = {
  "Como nuevo": "Sin señales visibles de lectura, lomo firme y cubiertas impecables.",
  "Muy buen estado": "Leído con cuidado; puede tener leve pátina natural sin subrayados.",
  "Buen estado": "Hojas completas y firmes con ligero desgaste propio de ediciones anteriores.",
  "Leído / Con marcas de uso": "Con historia visible: marcas suaves de lectura, firma antigua o leve roce.",
};

export const GENEROS_SUGERIDOS = [
  "Clásicos",
  "Ficción literaria",
  "Realismo mágico",
  "Novela histórica",
  "Cuento",
  "Misterio",
  "Ciencia ficción",
  "Ensayo e Historia",
  "Poesía",
  "Biografía",
];

export const COLORES_PORTADA = [
  { nombre: "Verde bosque", hex: "#2D4A3E" },
  { nombre: "Terracota cuero", hex: "#8C4A32" },
  { nombre: "Burdeos antiguo", hex: "#6E3B2B" },
  { nombre: "Pizarra nocturna", hex: "#3B4A59" },
  { nombre: "Cacao clásico", hex: "#4E342E" },
  { nombre: "Oliva editorial", hex: "#3D5245" },
  { nombre: "Sepia tostado", hex: "#7A5C43" },
  { nombre: "Grafito sobrio", hex: "#4A4845" },
];

export const reglasContrasena = [
  { id: "longitud", texto: "Mínimo 8 caracteres", cumple: (c) => c.length >= 8 },
  { id: "letra", texto: "Al menos una letra", cumple: (c) => /[A-Za-z]/.test(c) },
  { id: "numero", texto: "Al menos un número", cumple: (c) => /\d/.test(c) },
  { id: "espacios", texto: "Sin espacios", cumple: (c) => !/\s/.test(c) },
];

export const contrasenaValida = (contrasena) =>
  reglasContrasena.every((regla) => regla.cumple(contrasena));

export const formatearPrecio = (valor) => {
  const numero = Number(valor) || 0;
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(numero);
};

export const calcularPorcentajeAhorro = (precioOriginal, precioUsado) => {
  const orig = Number(precioOriginal) || 0;
  const usado = Number(precioUsado) || 0;
  if (orig <= 0 || usado >= orig) return 0;
  return Math.round(((orig - usado) / orig) * 100);
};
