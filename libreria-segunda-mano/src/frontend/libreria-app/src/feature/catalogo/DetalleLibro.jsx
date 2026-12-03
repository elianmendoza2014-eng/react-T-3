import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Breadcrumbs,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Link as EnlaceMui,
  Paper,
  Snackbar,
  Stack,
  Typography,
} from "@mui/material";
import { Link, useNavigate, useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import BarraNavegacion from "../../shared/components/BarraNavegacion";
import PieDePagina from "../../shared/components/PieDePagina";
import PortadaLibro from "../../shared/components/PortadaLibro";
import InsigniaEstado from "../../shared/components/InsigniaEstado";
import TarjetaLibro from "../../shared/components/TarjetaLibro";
import ButtonUsage from "../../shared/components/ButtonUsage";
import { obtenerLibroPorId } from "../../shared/services/servicioLibros";
import {
  calcularPorcentajeAhorro,
  formatearPrecio,
} from "../../shared/services/validaciones";
import { useCarrito } from "../../shared/hooks/useCarrito";

export default function DetalleLibro() {
  const { id } = useParams();
  const navegar = useNavigate();
  const { agregarAlCarrito, items } = useCarrito();

  const [libro, setLibro] = useState(null);
  const [relacionados, setRelacionados] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState({ abierto: false, mensaje: "", tipo: "success" });

  useEffect(() => {
    setCargando(true);
    setError("");
    obtenerLibroPorId(id)
      .then((datos) => {
        setLibro(datos.libro);
        setRelacionados(datos.relacionados ?? []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, [id]);

  const manejarAgregar = (ejemplar) => {
    const res = agregarAlCarrito(ejemplar);
    setAviso({ abierto: true, mensaje: res.mensaje, tipo: res.ok ? "success" : "warning" });
  };

  const enCarrito = libro ? items.find((i) => i.id_libro === libro.id_libro) : null;

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <BarraNavegacion />

      <Container maxWidth="lg" sx={{ py: 4.5, flexGrow: 1 }}>
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 3, flexWrap: "wrap", gap: 1 }}>
          <Breadcrumbs aria-label="ruta de navegación">
            <EnlaceMui component={Link} to="/" underline="hover" color="text.secondary">
              Inicio
            </EnlaceMui>
            <EnlaceMui component={Link} to="/catalogo" underline="hover" color="text.secondary">
              Catálogo
            </EnlaceMui>
            <Typography color="text.primary" variant="body2">
              {libro ? libro.titulo : "Ficha del ejemplar"}
            </Typography>
          </Breadcrumbs>

          <ButtonUsage
            texto="Volver al catálogo"
            variante="text"
            tamano="small"
            icono={<ArrowBackIcon fontSize="small" />}
            onClick={() => navegar("/catalogo")}
          />
        </Stack>

        {cargando ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 12 }}>
            <CircularProgress color="primary" />
          </Box>
        ) : error ? (
          <Alert severity="error">{error}</Alert>
        ) : libro ? (
          <>
            <Paper sx={{ p: { xs: 3, md: 5 }, mb: 6 }}>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "320px 1fr" },
                  gap: { xs: 4, md: 6 },
                  alignItems: "start",
                }}
              >
                {/* Portada */}
                <Box sx={{ maxWidth: 320, mx: { xs: "auto", md: 0 }, width: "100%" }}>
                  <PortadaLibro
                    titulo={libro.titulo}
                    autor={libro.autor}
                    editorial={libro.editorial}
                    anioEdicion={libro.anio_edicion}
                    colorPortada={libro.color_portada}
                    imagenUrl={libro.imagen_url}
                    tamano="grande"
                  />
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block", textAlign: "center", mt: 1.5 }}
                  >
                    ISBN: {libro.isbn} · Edición {libro.anio_edicion}
                  </Typography>
                </Box>

                {/* Ficha editorial detallada */}
                <Box>
                  <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", flexWrap: "wrap", gap: 1, mb: 1.5 }}>
                    <Chip
                      label={libro.genero}
                      size="small"
                      sx={{ bgcolor: "#EFECE4", color: "text.primary" }}
                    />
                    <InsigniaEstado estado={libro.estado_conservacion} size="medium" />
                    {libro.es_ejemplar_unico && libro.stock > 0 && (
                      <Chip
                        label="Ejemplar único"
                        size="small"
                        sx={{ bgcolor: "secondary.main", color: "#FFFFFF" }}
                      />
                    )}
                  </Stack>

                  <Typography variant="h3" sx={{ mb: 0.75, lineHeight: 1.15 }}>
                    {libro.titulo}
                  </Typography>
                  <Typography variant="h6" sx={{ color: "text.secondary", fontWeight: 400, fontStyle: "italic", mb: 3 }}>
                    por {libro.autor}
                  </Typography>

                  {/* Bloque de precios y ahorro */}
                  <Paper
                    sx={{
                      p: 2.5,
                      mb: 3,
                      bgcolor: "#F7F5F0",
                      display: "flex",
                      flexDirection: { xs: "column", sm: "row" },
                      alignItems: { xs: "flex-start", sm: "center" },
                      justifyContent: "space-between",
                      gap: 2,
                    }}
                  >
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ textTransform: "uppercase", letterSpacing: "0.08em" }}>
                        Precio de segunda mano
                      </Typography>
                      <Stack direction="row" spacing={1.5} sx={{ alignItems: "baseline" }}>
                        <Typography
                          variant="h4"
                          className="precio-tabular"
                          sx={{
                            color: "primary.main",
                            fontFamily: '"Source Sans 3", sans-serif',
                            fontWeight: 700,
                          }}
                        >
                          {formatearPrecio(libro.precio_usado)}
                        </Typography>
                        <Typography
                          variant="h6"
                          className="precio-tabular"
                          sx={{
                            color: "text.secondary",
                            textDecoration: "line-through",
                            fontFamily: '"Source Sans 3", sans-serif',
                            fontWeight: 400,
                          }}
                        >
                          {formatearPrecio(libro.precio_original)}
                        </Typography>
                      </Stack>
                      {calcularPorcentajeAhorro(libro.precio_original, libro.precio_usado) > 0 && (
                        <Typography variant="caption" sx={{ color: "secondary.main", fontWeight: 700 }}>
                          Ahorras {formatearPrecio(libro.precio_original - libro.precio_usado)} (
                          {calcularPorcentajeAhorro(libro.precio_original, libro.precio_usado)}% menos que nuevo)
                        </Typography>
                      )}
                    </Box>

                    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                      <Inventory2OutlinedIcon
                        fontSize="small"
                        sx={{ color: libro.stock > 0 ? "primary.main" : "error.main" }}
                      />
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 700, color: libro.stock > 0 ? "primary.main" : "error.main" }}
                      >
                        {libro.stock <= 0
                          ? "Ejemplar agotado / reservado"
                          : libro.stock === 1
                          ? "Ejemplar único (1 unidad disponible)"
                          : `Stock limitado (${libro.stock} unidades)`}
                      </Typography>
                    </Stack>
                  </Paper>

                  {/* Inspección física del ejemplar */}
                  <Paper
                    sx={{
                      p: 2.5,
                      mb: 3,
                      bgcolor: "#FBF9F5",
                      borderLeft: "4px solid",
                      borderLeftColor: "secondary.main",
                    }}
                  >
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 1 }}>
                      <FactCheckOutlinedIcon fontSize="small" color="secondary" />
                      <Typography variant="subtitle1" sx={{ color: "secondary.main" }}>
                        Estado físico detallado del ejemplar
                      </Typography>
                    </Stack>
                    <Typography variant="body1" sx={{ lineHeight: 1.65 }}>
                      {libro.detalle_fisico}
                    </Typography>
                  </Paper>

                  {/* Acciones de compra */}
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mb: 4 }}>
                    <ButtonUsage
                      texto={
                        libro.stock <= 0
                          ? "Ejemplar no disponible"
                          : enCarrito
                          ? `Añadir otra copia (${enCarrito.cantidad} en cesta)`
                          : "Agregar al carrito"
                      }
                      icono={<AddShoppingCartIcon />}
                      disabled={libro.stock <= 0 || (enCarrito && enCarrito.cantidad >= libro.stock)}
                      onClick={() => manejarAgregar(libro)}
                    />
                    <ButtonUsage
                      texto="Ir a la cesta y reservar"
                      variante="outlined"
                      color="secondary"
                      icono={<ShoppingBagOutlinedIcon />}
                      component={Link}
                      to="/carrito"
                    />
                  </Stack>

                  <Divider sx={{ mb: 3 }} />

                  {/* Sinopsis */}
                  <Typography variant="h6" gutterBottom>
                    Reseña editorial
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7, mb: 3.5 }}>
                    {libro.sinopsis}
                  </Typography>

                  {/* Metadatos bibliográficos */}
                  <Typography variant="h6" gutterBottom>
                    Ficha técnica de la edición
                  </Typography>
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(3, 1fr)" },
                      gap: 2,
                      p: 2.25,
                      bgcolor: "#F7F5F0",
                      borderRadius: 1.5,
                      border: "1px solid #E4DDD1",
                    }}
                  >
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Editorial
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {libro.editorial}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Año de edición
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {libro.anio_edicion}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        ISBN
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {libro.isbn}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Extensión
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {libro.paginas} páginas
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Idioma
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {libro.idioma}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Clasificación física
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {libro.estado_conservacion}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Paper>

            {relacionados.length > 0 && (
              <Box>
                <Typography variant="h4" sx={{ mb: 3 }}>
                  Otros ejemplares del mismo género
                </Typography>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)" },
                    gap: 3,
                  }}
                >
                  {relacionados.map((rel) => (
                    <TarjetaLibro key={rel.id_libro} libro={rel} alAgregar={manejarAgregar} />
                  ))}
                </Box>
              </Box>
            )}
          </>
        ) : null}
      </Container>

      <PieDePagina />

      <Snackbar
        open={aviso.abierto}
        autoHideDuration={3000}
        onClose={() => setAviso({ ...aviso, abierto: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={aviso.tipo} variant="filled" onClose={() => setAviso({ ...aviso, abierto: false })}>
          {aviso.mensaje}
        </Alert>
      </Snackbar>
    </Box>
  );
}
