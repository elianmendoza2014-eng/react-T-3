import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  Container,
  Divider,
  FormControl,
  FormControlLabel,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Slider,
  Snackbar,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import { useSearchParams } from "react-router-dom";
import SearchIcon from "@mui/icons-material/Search";
import FilterAltOffOutlinedIcon from "@mui/icons-material/FilterAltOffOutlined";
import BarraNavegacion from "../../shared/components/BarraNavegacion";
import PieDePagina from "../../shared/components/PieDePagina";
import TarjetaLibro from "../../shared/components/TarjetaLibro";
import ButtonUsage from "../../shared/components/ButtonUsage";
import { obtenerLibros } from "../../shared/services/servicioLibros";
import {
  ESTADOS_CONSERVACION,
  formatearPrecio,
} from "../../shared/services/validaciones";
import { useCarrito } from "../../shared/hooks/useCarrito";

const PRECIO_MAXIMO_SLIDER = 120000;

export default function Catalogo() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { agregarAlCarrito } = useCarrito();

  const [busqueda, setBusqueda] = useState(() => searchParams.get("busqueda") ?? "");
  const [genero, setGenero] = useState(() => searchParams.get("genero") ?? "Todos");
  const [estadosSeleccionados, setEstadosSeleccionados] = useState(() => {
    const inicial = searchParams.get("estado");
    return inicial ? inicial.split(",").filter(Boolean) : [];
  });
  const [rangoPrecio, setRangoPrecio] = useState([0, PRECIO_MAXIMO_SLIDER]);
  const [soloDisponibles, setSoloDisponibles] = useState(false);
  const [orden, setOrden] = useState("recientes");

  const [libros, setLibros] = useState([]);
  const [generosDisponibles, setGenerosDisponibles] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState({ abierto: false, mensaje: "", tipo: "success" });

  useEffect(() => {
    let cancelado = false;
    setCargando(true);
    setError("");

    const temporizador = setTimeout(() => {
      obtenerLibros({
        busqueda,
        genero,
        estado: estadosSeleccionados,
        precioMin: rangoPrecio[0] > 0 ? rangoPrecio[0] : "",
        precioMax: rangoPrecio[1] < PRECIO_MAXIMO_SLIDER ? rangoPrecio[1] : "",
        soloDisponibles,
        orden,
      })
        .then((datos) => {
          if (cancelado) return;
          setLibros(datos.libros);
          setGenerosDisponibles(datos.generos);
        })
        .catch((err) => {
          if (!cancelado) setError(err.message);
        })
        .finally(() => {
          if (!cancelado) setCargando(false);
        });
    }, 150);

    return () => {
      cancelado = true;
      clearTimeout(temporizador);
    };
  }, [busqueda, genero, estadosSeleccionados, rangoPrecio, soloDisponibles, orden]);

  const alternarEstado = (estado) => {
    setEstadosSeleccionados((prev) =>
      prev.includes(estado) ? prev.filter((e) => e !== estado) : [...prev, estado]
    );
  };

  const limpiarFiltros = () => {
    setBusqueda("");
    setGenero("Todos");
    setEstadosSeleccionados([]);
    setRangoPrecio([0, PRECIO_MAXIMO_SLIDER]);
    setSoloDisponibles(false);
    setOrden("recientes");
    setSearchParams({});
  };

  const hayFiltrosActivos =
    busqueda.trim() !== "" ||
    genero !== "Todos" ||
    estadosSeleccionados.length > 0 ||
    rangoPrecio[0] > 0 ||
    rangoPrecio[1] < PRECIO_MAXIMO_SLIDER ||
    soloDisponibles;

  const manejarAgregar = (libro) => {
    const res = agregarAlCarrito(libro);
    setAviso({ abierto: true, mensaje: res.mensaje, tipo: res.ok ? "success" : "warning" });
  };

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <BarraNavegacion />

      <Box sx={{ py: 4.5, bgcolor: "#EFECE4", borderBottom: "1px solid #E4DDD1" }}>
        <Container maxWidth="lg">
          <Typography
            variant="overline"
            sx={{ color: "secondary.main", letterSpacing: "0.12em", fontWeight: 700 }}
          >
            Fondo Bibliográfico
          </Typography>
          <Typography variant="h3" gutterBottom>
            Catálogo de Libros de Segunda Mano
          </Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 680 }}>
            Filtra por género, rango de precio o estado físico de conservación. Cada ficha corresponde
            a ejemplares reales en nuestro anaquel.
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 5, flexGrow: 1 }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "285px 1fr" },
            gap: 4,
            alignItems: "start",
          }}
        >
          {/* Barra lateral de filtros */}
          <Paper sx={{ p: 3, position: { md: "sticky" }, top: { md: 92 } }}>
            <Stack
              direction="row"
              sx={{ justifyContent: "space-between", alignItems: "center", mb: 2 }}
            >
              <Typography variant="h6">Filtros</Typography>
              {hayFiltrosActivos && (
                <ButtonUsage
                  texto="Limpiar"
                  variante="text"
                  tamano="small"
                  color="secondary"
                  icono={<FilterAltOffOutlinedIcon fontSize="small" />}
                  onClick={limpiarFiltros}
                />
              )}
            </Stack>

            <Stack spacing={2.75}>
              <TextField
                label="Buscar título o autor"
                placeholder="Ej. Borges, Rayuela..."
                size="small"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                fullWidth
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" sx={{ color: "text.secondary" }} />
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <FormControl fullWidth size="small">
                <InputLabel id="filtro-genero-label">Género literario</InputLabel>
                <Select
                  labelId="filtro-genero-label"
                  label="Género literario"
                  value={genero}
                  onChange={(e) => setGenero(e.target.value)}
                >
                  <MenuItem value="Todos">Todos los géneros</MenuItem>
                  {generosDisponibles.map((g) => (
                    <MenuItem key={g} value={g}>
                      {g}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Divider />

              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.25 }}>
                  Estado de conservación
                </Typography>
                <Stack spacing={1}>
                  {ESTADOS_CONSERVACION.map((estado) => {
                    const seleccionado = estadosSeleccionados.includes(estado);
                    return (
                      <Chip
                        key={estado}
                        label={estado}
                        onClick={() => alternarEstado(estado)}
                        variant={seleccionado ? "filled" : "outlined"}
                        color={seleccionado ? "primary" : "default"}
                        sx={{
                          justifyContent: "flex-start",
                          px: 0.75,
                          borderColor: seleccionado ? "primary.main" : "#D6CEC0",
                        }}
                      />
                    );
                  })}
                </Stack>
              </Box>

              <Divider />

              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                  Rango de precio usado
                </Typography>
                <Typography variant="caption" color="text.secondary" className="precio-tabular">
                  {formatearPrecio(rangoPrecio[0])} — {formatearPrecio(rangoPrecio[1])}
                  {rangoPrecio[1] >= PRECIO_MAXIMO_SLIDER ? "+" : ""}
                </Typography>
                <Slider
                  value={rangoPrecio}
                  onChange={(_, nuevo) => setRangoPrecio(nuevo)}
                  min={0}
                  max={PRECIO_MAXIMO_SLIDER}
                  step={5000}
                  valueLabelDisplay="auto"
                  valueLabelFormat={(v) => formatearPrecio(v)}
                  sx={{ mt: 1, color: "primary.main" }}
                />
              </Box>

              <Divider />

              <FormControlLabel
                control={
                  <Switch
                    checked={soloDisponibles}
                    onChange={(e) => setSoloDisponibles(e.target.checked)}
                    color="primary"
                  />
                }
                label={
                  <Typography variant="body2">Mostrar solo ejemplares disponibles</Typography>
                }
              />
            </Stack>
          </Paper>

          {/* Listado de resultados */}
          <Box>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
              sx={{ justifyContent: "space-between", alignItems: { xs: "stretch", sm: "center" }, mb: 3 }}
            >
              <Typography variant="body2" color="text.secondary">
                {cargando
                  ? "Consultando anaqueles..."
                  : `${libros.length} ${libros.length === 1 ? "ejemplar encontrado" : "ejemplares encontrados"}`}
              </Typography>

              <FormControl size="small" sx={{ minWidth: 210 }}>
                <InputLabel id="orden-catalogo-label">Ordenar por</InputLabel>
                <Select
                  labelId="orden-catalogo-label"
                  label="Ordenar por"
                  value={orden}
                  onChange={(e) => setOrden(e.target.value)}
                >
                  <MenuItem value="recientes">Recién publicados</MenuItem>
                  <MenuItem value="precio_asc">Precio: menor a mayor</MenuItem>
                  <MenuItem value="precio_desc">Precio: mayor a menor</MenuItem>
                  <MenuItem value="descuento">Mayor ahorro</MenuItem>
                  <MenuItem value="titulo_asc">Título (A - Z)</MenuItem>
                </Select>
              </FormControl>
            </Stack>

            {error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}

            {cargando ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
                <CircularProgress color="primary" />
              </Box>
            ) : libros.length === 0 ? (
              <Paper sx={{ p: 5, textAlign: "center" }}>
                <Typography variant="h5" gutterBottom>
                  No hallamos ejemplares con esos criterios
                </Typography>
                <Typography color="text.secondary" sx={{ mb: 3 }}>
                  Prueba ampliando el rango de precio o quitando alguno de los estados de conservación.
                </Typography>
                <ButtonUsage texto="Ver todo el catálogo" onClick={limpiarFiltros} />
              </Paper>
            ) : (
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, 1fr)",
                    lg: "repeat(3, 1fr)",
                  },
                  gap: 3,
                }}
              >
                {libros.map((libro) => (
                  <TarjetaLibro key={libro.id_libro} libro={libro} alAgregar={manejarAgregar} />
                ))}
              </Box>
            )}
          </Box>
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
