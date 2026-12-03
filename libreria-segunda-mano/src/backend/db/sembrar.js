import bcrypt from "bcryptjs";
import { pool, motorBaseDeDatos } from "../src/config/db.js";

const usuariosIniciales = [
  {
    nombre: "librero",
    correo: "librero@elanaquel.co",
    contrasena: "librero123",
    rol: "admin",
  },
  {
    nombre: "lector",
    correo: "lector@elanaquel.co",
    contrasena: "lector123",
    rol: "usuario",
  },
];

const librosIniciales = [
  {
    titulo: "Cien años de soledad",
    autor: "Gabriel García Márquez",
    genero: "Realismo mágico",
    editorial: "Editorial Sudamericana",
    anio_edicion: 1984,
    isbn: "978-950-07-0029-0",
    paginas: 471,
    idioma: "Español",
    estado_conservacion: "Buen estado",
    detalle_fisico:
      "Páginas ligeramente amarillentas por el paso del tiempo, sin subrayados ni anotaciones. Lomo firme con suave pliegue de lectura y cubierta original íntegra.",
    sinopsis:
      "La saga mítica de siete generaciones de la familia Buendía en el pueblo de Macondo, obra cumbre de la literatura latinoamericana del siglo XX.",
    precio_original: 72000,
    precio_usado: 36000,
    stock: 1,
    es_ejemplar_unico: true,
    color_portada: "#2D4A3E",
  },
  {
    titulo: "El nombre de la rosa",
    autor: "Umberto Eco",
    genero: "Novela histórica",
    editorial: "Editorial Lumen",
    anio_edicion: 1991,
    isbn: "978-84-264-1135-8",
    paginas: 616,
    idioma: "Español",
    estado_conservacion: "Muy buen estado",
    detalle_fisico:
      "Tapa dura en tela editorial con sobrecubierta original casi intacta. Papel ahuesado limpio, exlibris discreto en guarda delantera, sin marcas de lápiz.",
    sinopsis:
      "En el invierno de 1327, el fraile franciscano Guillermo de Baskerville investiga una cadena de misteriosas muertes en una abadía benedictina célebre por su biblioteca laberíntica.",
    precio_original: 89000,
    precio_usado: 48000,
    stock: 1,
    es_ejemplar_unico: true,
    color_portada: "#6E3B2B",
  },
  {
    titulo: "Ficciones",
    autor: "Jorge Luis Borges",
    genero: "Cuento",
    editorial: "Alianza Editorial",
    anio_edicion: 1998,
    isbn: "978-84-206-3312-1",
    paginas: 218,
    idioma: "Español",
    estado_conservacion: "Como nuevo",
    detalle_fisico:
      "Ejemplar prácticamente sin señales de uso. Esquinas afiladas, lomo sin quebrar y páginas limpias de tono crema natural.",
    sinopsis:
      "Diecisiete relatos breves que exploran bibliotecas infinitas, laberintos temporales, espejos y paradojas filosóficas con precisión magistral.",
    precio_original: 54000,
    precio_usado: 35000,
    stock: 2,
    es_ejemplar_unico: false,
    color_portada: "#3B4A59",
  },
  {
    titulo: "Pedro Páramo",
    autor: "Juan Rulfo",
    genero: "Clásicos",
    editorial: "Editorial RM / Cátedra",
    anio_edicion: 1995,
    isbn: "978-84-376-0418-3",
    paginas: 176,
    idioma: "Español",
    estado_conservacion: "Leído / Con marcas de uso",
    detalle_fisico:
      "Cubierta con leve roce en bordes y firma antigua a tinta azul en la portadilla. Algunos pasajes clave subrayados suavemente a lápiz grafito.",
    sinopsis:
      "Juan Preciado viaja al pueblo fantasma de Comala para reclamar lo suyo a un padre que nunca conoció, descubriendo un coro de murmullos y espectros.",
    precio_original: 48000,
    precio_usado: 19000,
    stock: 1,
    es_ejemplar_unico: true,
    color_portada: "#7A5C43",
  },
  {
    titulo: "Rayuela",
    autor: "Julio Cortázar",
    genero: "Ficción literaria",
    editorial: "Alfaguara",
    anio_edicion: 2004,
    isbn: "978-84-204-6620-0",
    paginas: 632,
    idioma: "Español",
    estado_conservacion: "Muy buen estado",
    detalle_fisico:
      "Encuadernación rústica con solapas bien conservadas. Sin subrayados; leve pátina natural en el canto superior.",
    sinopsis:
      "Una contranovela inolvidable que sigue la búsqueda existencial de Horacio Oliveira entre el París bohemio y Buenos Aires, proponiendo múltiples caminos de lectura.",
    precio_original: 84000,
    precio_usado: 45000,
    stock: 2,
    es_ejemplar_unico: false,
    color_portada: "#354F52",
  },
  {
    titulo: "La sombra del viento",
    autor: "Carlos Ruiz Zafón",
    genero: "Misterio",
    editorial: "Editorial Planeta",
    anio_edicion: 2006,
    isbn: "978-84-08-04364-5",
    paginas: 575,
    idioma: "Español",
    estado_conservacion: "Buen estado",
    detalle_fisico:
      "Páginas limpias sin dobleces; ligera marca de lectura en el lomo y pequeña dedicatoria fechada en 2007 en la primera hoja de cortesía.",
    sinopsis:
      "En la Barcelona de posguerra, el joven Daniel Sempere rescata un libro maldito del Cementerio de los Libros Olvidados y desata una intriga que recorre décadas.",
    precio_original: 78000,
    precio_usado: 37000,
    stock: 3,
    es_ejemplar_unico: false,
    color_portada: "#4A3B32",
  },
  {
    titulo: "Ensayo sobre la ceguera",
    autor: "José Saramago",
    genero: "Ficción literaria",
    editorial: "Punto de Lectura",
    anio_edicion: 2001,
    isbn: "978-84-663-0295-1",
    paginas: 439,
    idioma: "Español",
    estado_conservacion: "Buen estado",
    detalle_fisico:
      "Edición de bolsillo muy manejable. Papel ligeramente tostado en los márgenes, encuadernación sólida sin hojas sueltas.",
    sinopsis:
      "Una epidemia de ceguera blanca paraliza súbitamente a una ciudad entera, exponiendo la fragilidad de la civilización y la resistencia de la solidaridad humana.",
    precio_original: 59000,
    precio_usado: 28000,
    stock: 1,
    es_ejemplar_unico: true,
    color_portada: "#5C5855",
  },
  {
    titulo: "1984",
    autor: "George Orwell",
    genero: "Ciencia ficción",
    editorial: "Ediciones Destino",
    anio_edicion: 1989,
    isbn: "978-84-233-1484-3",
    paginas: 326,
    idioma: "Español",
    estado_conservacion: "Leído / Con marcas de uso",
    detalle_fisico:
      "Edición clásica con pátina vintage muy marcada en el papel y pequeño desgaste en la esquina inferior de la portada. Texto completo y perfectamente legible.",
    sinopsis:
      "Winston Smith sobrevive bajo la vigilancia total del Gran Hermano en Oceanía mientras intenta preservar la memoria, el lenguaje y el pensamiento libre.",
    precio_original: 52000,
    precio_usado: 21000,
    stock: 1,
    es_ejemplar_unico: true,
    color_portada: "#8C4A32",
  },
  {
    titulo: "El amor en los tiempos del cólera",
    autor: "Gabriel García Márquez",
    genero: "Realismo mágico",
    editorial: "Editorial Oveja Negra",
    anio_edicion: 1985,
    isbn: "978-958-06-0001-5",
    paginas: 473,
    idioma: "Español",
    estado_conservacion: "Muy buen estado",
    detalle_fisico:
      "Primera edición colombiana en excelente estado de conservación. Sobrecubierta original protegida con forro transparente removible, páginas sin manchas.",
    sinopsis:
      "Florentino Ariza espera más de cincuenta años para reiterar su juramento de amor eterno a Fermina Daza en una ciudad caribeña llena de memoria y música.",
    precio_original: 110000,
    precio_usado: 64000,
    stock: 1,
    es_ejemplar_unico: true,
    color_portada: "#2B4141",
  },
  {
    titulo: "Sapiens: De animales a dioses",
    autor: "Yuval Noah Harari",
    genero: "Ensayo e Historia",
    editorial: "Debate",
    anio_edicion: 2016,
    isbn: "978-958-8806-91-4",
    paginas: 496,
    idioma: "Español",
    estado_conservacion: "Como nuevo",
    detalle_fisico:
      "Ejemplar leído una sola vez con sumo cuidado. Cubierta mate sin rayones, lomo impecable y páginas completamente limpias.",
    sinopsis:
      "Un recorrido lúcido y provocador por la historia de la humanidad, desde la revolución cognitiva hasta los dilemas científicos del siglo XXI.",
    precio_original: 85000,
    precio_usado: 54000,
    stock: 2,
    es_ejemplar_unico: false,
    color_portada: "#3D5245",
  },
  {
    titulo: "Crimen y castigo",
    autor: "Fiódor Dostoyevski",
    genero: "Clásicos",
    editorial: "Editorial Alba",
    anio_edicion: 2012,
    isbn: "978-84-8428-690-5",
    paginas: 720,
    idioma: "Español",
    estado_conservacion: "Como nuevo",
    detalle_fisico:
      "Traducción directa del ruso en edición cuidada con cinta separadora. Hojas limpias, sin notas ni marcas de doblez.",
    sinopsis:
      "En las calles sombrías de San Petersburgo, el joven estudiante Rodión Raskólnikov comete un crimen ideológico que desencadena un profundo tormento moral.",
    precio_original: 118000,
    precio_usado: 72000,
    stock: 1,
    es_ejemplar_unico: true,
    color_portada: "#4E342E",
  },
  {
    titulo: "La casa de los espíritus",
    autor: "Isabel Allende",
    genero: "Realismo mágico",
    editorial: "Plaza & Janés",
    anio_edicion: 1993,
    isbn: "978-84-01-32098-9",
    paginas: 454,
    idioma: "Español",
    estado_conservacion: "Buen estado",
    detalle_fisico:
      "Tapa blanda con solapas y ligeras arrugas en el lomo. Papel amarillento uniforme y limpio; sin anotaciones ni humedad.",
    sinopsis:
      "Cuatro generaciones de la familia Trueba atraviesan pasiones, clarividencias y convulsiones políticas en un retrato entrañable de la memoria familiar.",
    precio_original: 65000,
    precio_usado: 31000,
    stock: 2,
    es_ejemplar_unico: false,
    color_portada: "#784421",
  },
  {
    titulo: "Los detectives salvajes",
    autor: "Roberto Bolaño",
    genero: "Ficción literaria",
    editorial: "Editorial Anagrama",
    anio_edicion: 2002,
    isbn: "978-84-339-1086-8",
    paginas: 609,
    idioma: "Español",
    estado_conservacion: "Muy buen estado",
    detalle_fisico:
      "Clásica colección Narrativas Hispánicas de Anagrama. Cubierta muy bien preservada, pequeño sello seco de librería anterior en la primera guarda.",
    sinopsis:
      "Arturo Belano y Ulises Lima recorren el desierto de Sonora y medio mundo tras la pista de la misteriosa poeta Cesárea Tinajero, relatado a través de decenas de voces.",
    precio_original: 92000,
    precio_usado: 56000,
    stock: 1,
    es_ejemplar_unico: true,
    color_portada: "#5B4B3A",
  },
  {
    titulo: "El infinito en un junco",
    autor: "Irene Vallejo",
    genero: "Ensayo e Historia",
    editorial: "Ediciones Siruela",
    anio_edicion: 2020,
    isbn: "978-84-17860-79-0",
    paginas: 452,
    idioma: "Español",
    estado_conservacion: "Como nuevo",
    detalle_fisico:
      "Prácticamente nuevo, sin señales de apertura completa. Sobrecubierta editorial impecable y páginas en papel marfil intacto.",
    sinopsis:
      "Un viaje apasionante por la invención de los libros en el mundo antiguo, desde los papiros de Alejandría hasta los libreros y lectores que salvaron la palabra escrita.",
    precio_original: 94000,
    precio_usado: 62000,
    stock: 2,
    es_ejemplar_unico: false,
    color_portada: "#2D4A3E",
  },
];

try {
  console.log(`Sembrando base de datos (${motorBaseDeDatos})...`);

  for (const u of usuariosIniciales) {
    const hash = await bcrypt.hash(u.contrasena, 10);
    await pool.query(
      `INSERT INTO usuarios (nombre_usuario, correo, contrasena, id_rol)
       VALUES ($1, $2, $3, (SELECT id_rol FROM rol WHERE name_rol = $4))
       ON CONFLICT (nombre_usuario) DO UPDATE
       SET correo = EXCLUDED.correo, contrasena = EXCLUDED.contrasena, id_rol = EXCLUDED.id_rol`,
      [u.nombre, u.correo, hash, u.rol]
    );
    console.log(`Usuario listo: ${u.nombre} (${u.rol}) - ${u.correo}`);
  }

  const { rows: adminRows } = await pool.query(
    "SELECT id_usuario FROM usuarios WHERE nombre_usuario = 'librero'"
  );
  const idLibrero = adminRows[0]?.id_usuario ?? null;

  for (const libro of librosIniciales) {
    await pool.query(
      `INSERT INTO libros (
        titulo, autor, genero, editorial, anio_edicion, isbn, paginas, idioma,
        estado_conservacion, detalle_fisico, sinopsis, precio_original, precio_usado,
        stock, es_ejemplar_unico, color_portada, creado_por
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8,
        $9, $10, $11, $12, $13,
        $14, $15, $16, $17
      )
      ON CONFLICT (isbn) DO UPDATE SET
        titulo = EXCLUDED.titulo,
        autor = EXCLUDED.autor,
        genero = EXCLUDED.genero,
        editorial = EXCLUDED.editorial,
        anio_edicion = EXCLUDED.anio_edicion,
        paginas = EXCLUDED.paginas,
        idioma = EXCLUDED.idioma,
        estado_conservacion = EXCLUDED.estado_conservacion,
        detalle_fisico = EXCLUDED.detalle_fisico,
        sinopsis = EXCLUDED.sinopsis,
        precio_original = EXCLUDED.precio_original,
        precio_usado = EXCLUDED.precio_usado,
        stock = EXCLUDED.stock,
        es_ejemplar_unico = EXCLUDED.es_ejemplar_unico,
        color_portada = EXCLUDED.color_portada`,
      [
        libro.titulo,
        libro.autor,
        libro.genero,
        libro.editorial,
        libro.anio_edicion,
        libro.isbn,
        libro.paginas,
        libro.idioma,
        libro.estado_conservacion,
        libro.detalle_fisico,
        libro.sinopsis,
        libro.precio_original,
        libro.precio_usado,
        libro.stock,
        libro.es_ejemplar_unico,
        libro.color_portada,
        idLibrero,
      ]
    );
    console.log(`Ejemplar listo: "${libro.titulo}" (${libro.estado_conservacion})`);
  }

  console.log(`\nSiembra finalizada: ${usuariosIniciales.length} usuarios y ${librosIniciales.length} libros cargados.`);
} catch (error) {
  console.error("No se pudo sembrar la base de datos:", error.message || error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
