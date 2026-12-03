import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  InputAdornment,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import SearchIcon from "@mui/icons-material/Search";
import AutoStoriesOutlinedIcon from "@mui/icons-material/AutoStoriesOutlined";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import RecyclingOutlinedIcon from "@mui/icons-material/RecyclingOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import BarraNavegacion from "../../shared/components/BarraNavegacion";
import PieDePagina from "../../shared/components/PieDePagina";
import ButtonUsage from "../../shared/components/ButtonUsage";
import TarjetaLibro from "../../shared/components/TarjetaLibro";
import InsigniaEstado from "../../shared/components/InsigniaEstado";
import { obtenerLibros } from "../../shared/services/servicioLibros";
import {
  DESCRIPCIONES_ESTADO,
  ESTADOS_CONSERVACION,
} from "../../shared/services/validaciones";
import { useCarrito } from "../../shared/hooks/useCarrito";

const pilares = [
  {
    icono: <VerifiedOutlinedIcon sx={{ fontSize: 32, color: "primary.main" }} />,
    titulo: "Inspección página a página",
    texto: "Cada ejemplar usado se revisa manualmente y describe su estado físico real antes de publicarse.",
  },
  {
    icono: <AutoStoriesOutlinedIcon sx={{ fontSize: 32, color: "primary.main" }} />,
    titulo: "Ediciones únicas y descatalogadas",
    texto: "Muchas obras son ejemplares únicos con ediciones clásicas difíciles de hallar en librerías comerciales.",
  },
  {
    icono: <RecyclingOutlinedIcon sx={{ fontSize: 32, color: "primary.main" }} />,
    titulo: "Lectura sostenible y justa",
    texto: "Prolongamos la vida útil del papel ofreciendo literatura curada con ahorros de hasta el 60%.",
  },
];

export default function Landing() {
  const navegar = useNavigate();
  const { agregarAlCarrito } = useCarrito();
  const [busqueda, setBusqueda] = useState("");
  const [destacados, setDestacados] = useState([]);
  const [generos, setGeneros] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [aviso, setAviso] = useState({ abierto: false, mensaje: "", tipo: "success" });

  useEffect(() => {
    obtenerLibros({ soloDisponibles: true, orden: "recientes" })
      .then((datos) => {
        setDestacados(datos.libros.slice(0, 4));
        setGeneros(datos.generos);
      })
      .catch(() => {})
      .finally(() => setCargando(false));
  }, []);

  const manejarBusqueda = (e) => {
    e.preventDefault();
    const q = busqueda.trim();
    navegar(q ? `/catalogo?busqueda=${encodeURIComponent(q)}` : "/catalogo");
  };

  const manejarAgregar = (libro) => {
    const res = agregarAlCarrito(libro);
    setAviso({ abierto: true, mensaje: res.mensaje, tipo: res.ok ? "success" : "warning" });
  };

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <BarraNavegacion />

      {/* Hero Editorial */}
      <Box
        sx={{
          py: { xs: 7, md: 10 },
          bgcolor: "#EFECE4",
          borderBottom: "1px solid #E4DDD1",
          backgroundImage:
            "radial-gradient(circle at 85% 20%, rgba(45, 74, 62, 0.08), transparent 45%), radial-gradient(circle at 12% 85%, rgba(140, 74, 50, 0.08), transparent 40%)",
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1.35fr 0.85fr" },
              gap: { xs: 5, md: 6 },
              alignItems: "center",
            }}
          >
            <Box>
              <Typography
                variant="overline"
                sx={{
                  color: "secondary.main",
                  letterSpacing: "0.14em",
                  fontWeight: 700,
                  display: "block",
                  mb: 1,
                }}
              >
                Librería Virtual de Segunda Mano
              </Typography>
              <Typography
                variant="h2"
                sx={{
                  fontSize: { xs: "2.15rem", sm: "2.85rem", md: "3.25rem" },
                  lineHeight: 1.12,
                  mb: 2.25,
                }}
              >
                Libros con historia, curados para una segunda vida.
              </Typography>
              <Typography
                variant="body1"
                color="text.secondary"
                sx={{ fontSize: "1.1rem", lineHeight: 1.65, maxWidth: 560, mb: 4 }}
              >
                Explora ediciones clásicas y contemporáneas revisadas con rigor. Cada ficha detalla
                el estado real del papel, el lomo y su procedencia editorial.
              </Typography>

              <Box component="form" onSubmit={manejarBusqueda} sx={{ mb: 3, maxWidth: 580 }}>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                  <TextField
                    fullWidth
                    placeholder="Buscar por título, autor, editorial o ISBN..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <SearchIcon sx={{ color: "text.secondary" }} />
                          </InputAdornment>
                        ),
                      },
                    }}
                  />
                  <ButtonUsage texto="Buscar" tipo="submit" sx={{ px: 3.5, whiteSpace: "nowrap" }} />
                </Stack>
              </Box>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                <ButtonUsage
                  texto="Explorar catálogo completo"
                  component={Link}
                  to="/catalogo"
                  icono={<ArrowForwardIcon />}
                />
                <ButtonUsage
                  texto="Acceso librero / lectores"
                  variante="outlined"
                  component={Link}
                  to="/login"
                />
              </Stack>
            </Box>

            <Paper
              sx={{
                p: { xs: 3, sm: 4 },
                bgcolor: "#FFFFFF",
                borderLeft: "4px solid",
                borderLeftColor: "primary.main",
                boxShadow: "0 14px 36px rgba(44, 42, 41, 0.07)",
              }}
            >
              <Typography
                variant="overline"
                sx={{ color: "primary.main", letterSpacing: "0.12em", fontWeight: 700 }}
              >
                Nota del Librero
              </Typography>
              <Typography
                variant="h5"
                sx={{ fontStyle: "italic", fontWeight: 500, mt: 1, mb: 2, lineHeight: 1.45 }}
              >
                “Un libro usado no es un objeto gastado: es una conversación que pasa de mano en
                mano sin perder su vigencia.”
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                En El Anaquel clasificamos cada volumen según cuatro grados honestos de conservación
                para que sepas exactamente qué ejemplar llegará a tu escritorio.
              </Typography>
              <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1 }}>
                {ESTADOS_CONSERVACION.map((estado) => (
                  <Chip
                    key={estado}
                    label={estado}
                    size="small"
                    component={Link}
                    to={`/catalogo?estado=${encodeURIComponent(estado)}`}
                    clickable
                    variant="outlined"
                    sx={{ borderColor: "#D6CEC0", color: "text.primary" }}
                  />
                ))}
              </Stack>
            </Paper>
          </Box>
        </Container>
      </Box>

      {/* Ejemplares Recién Llegados */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{ justifyContent: "space-between", alignItems: { xs: "flex-start", sm: "flex-end" }, mb: 4 }}
        >
          <Box>
            <Typography
              variant="overline"
              sx={{ color: "secondary.main", letterSpacing: "0.12em", fontWeight: 700 }}
            >
              Selección del mes
            </Typography>
            <Typography variant="h3">Ejemplares recién incorporados</Typography>
          </Box>
          <ButtonUsage
            texto="Ver todo el catálogo"
            variante="outlined"
            tamano="medium"
            component={Link}
            to="/catalogo"
          />
        </Stack>

        {cargando ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
            <CircularProgress color="primary" />
          </Box>
        ) : destacados.length === 0 ? (
          <Alert severity="info">
            Aún no hay ejemplares disponibles en el catálogo. Inicia sesión como librero para publicar.
          </Alert>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                md: "repeat(4, 1fr)",
              },
              gap: 3,
            }}
          >
            {destacados.map((libro) => (
              <TarjetaLibro key={libro.id_libro} libro={libro} alAgregar={manejarAgregar} />
            ))}
          </Box>
        )}
      </Container>

      {/* Guía de Estado de Conservación */}
      <Box sx={{ py: 8, bgcolor: "#FFFFFF", borderTop: "1px solid #E4DDD1", borderBottom: "1px solid #E4DDD1" }}>
        <Container maxWidth="lg">
          <Box sx={{ maxWidth: 660, mb: 4 }}>
            <Typography
              variant="overline"
              sx={{ color: "primary.main", letterSpacing: "0.12em", fontWeight: 700 }}
            >
              Transparencia bibliográfica
            </Typography>
            <Typography variant="h3" gutterBottom>
              Nuestra escala de estado de conservación
            </Typography>
            <Typography color="text.secondary">
              Haz clic en cualquiera de las categorías para filtrar el catálogo según el grado de
              uso que prefieras.
            </Typography>
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
              gap: 2.5,
            }}
          >
            {ESTADOS_CONSERVACION.map((estado) => (
              <Card
                key={estado}
                component={Link}
                to={`/catalogo?estado=${encodeURIComponent(estado)}`}
                sx={{
                  textDecoration: "none",
                  bgcolor: "#F7F5F0",
                  "&:hover": { borderColor: "primary.main", transform: "translateY(-2px)" },
                }}
              >
                <CardContent sx={{ p: 2.75 }}>
                  <Box sx={{ mb: 1.5 }}>
                    <InsigniaEstado estado={estado} size="medium" />
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                    {DESCRIPCIONES_ESTADO[estado]}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
        </Container>
      </Box>

      {/* Géneros y Pilares */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        {generos.length > 0 && (
          <Box sx={{ mb: 7, textAlign: "center" }}>
            <Typography variant="h4" gutterBottom>
              Explora por género literario
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Desde clásicos universales y realismo mágico hasta ensayo histórico y novela negra.
            </Typography>
            <Stack
              direction="row"
              spacing={1.25}
              sx={{ justifyContent: "center", flexWrap: "wrap", gap: 1.25 }}
            >
              {generos.map((g) => (
                <Chip
                  key={g}
                  label={g}
                  component={Link}
                  to={`/catalogo?genero=${encodeURIComponent(g)}`}
                  clickable
                  variant="outlined"
                  sx={{
                    bgcolor: "#FFFFFF",
                    borderColor: "#D6CEC0",
                    py: 2.25,
                    px: 1,
                    fontSize: "0.95rem",
                    "&:hover": { bgcolor: "primary.main", color: "#F7F5F0", borderColor: "primary.main" },
                  }}
                />
              ))}
            </Stack>
          </Box>
        )}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
            gap: 3,
          }}
        >
          {pilares.map((item) => (
            <Card key={item.titulo}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ mb: 1.5 }}>{item.icono}</Box>
                <Typography variant="h6" gutterBottom>
                  {item.titulo}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>
                  {item.texto}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Box>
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
