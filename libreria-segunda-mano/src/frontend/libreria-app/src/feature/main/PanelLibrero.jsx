import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import AutoStoriesOutlinedIcon from "@mui/icons-material/AutoStoriesOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutlined";
import AddIcon from "@mui/icons-material/Add";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import SearchIcon from "@mui/icons-material/Search";
import LocalLibraryOutlinedIcon from "@mui/icons-material/LocalLibraryOutlined";
import EncabezadoPanel from "../../shared/components/EncabezadoPanel";
import TarjetaResumen from "../../shared/components/TarjetaResumen";
import InsigniaEstado from "../../shared/components/InsigniaEstado";
import ButtonUsage from "../../shared/components/ButtonUsage";
import { useAuth } from "../../shared/hooks/useAuth";
import { obtenerUsuarios } from "../../shared/services/servicioAuth";
import {
  actualizarLibro,
  crearLibro,
  eliminarLibro,
  obtenerLibros,
} from "../../shared/services/servicioLibros";
import { obtenerPedidos } from "../../shared/services/servicioPedidos";
import {
  COLORES_PORTADA,
  ESTADOS_CONSERVACION,
  GENEROS_SUGERIDOS,
  formatearPrecio,
} from "../../shared/services/validaciones";

const LIBRO_VACIO = {
  titulo: "",
  autor: "",
  genero: "Clásicos",
  editorial: "",
  anio_edicion: new Date().getFullYear() - 10,
  isbn: "",
  paginas: 280,
  idioma: "Español",
  estado_conservacion: "Muy buen estado",
  detalle_fisico: "",
  sinopsis: "",
  precio_original: 65000,
  precio_usado: 35000,
  stock: 1,
  es_ejemplar_unico: true,
  color_portada: "#2D4A3E",
  imagen_url: "",
};

const formatearFecha = (fecha) =>
  fecha ? new Date(fecha).toLocaleDateString("es-CO", { dateStyle: "medium" }) : "—";

export default function PanelLibrero() {
  const { usuarioActual } = useAuth();
  const [pestana, setPestana] = useState(0);

  const [libros, setLibros] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [filtroInventario, setFiltroInventario] = useState("");

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [dialogoAbierto, setDialogoAbierto] = useState(false);
  const [libroEditando, setLibroEditando] = useState(null);
  const [formulario, setFormulario] = useState(LIBRO_VACIO);
  const [errorFormulario, setErrorFormulario] = useState("");
  const [guardando, setGuardando] = useState(false);

  const [confirmarEliminar, setConfirmarEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);
  const [aviso, setAviso] = useState({ abierto: false, mensaje: "", tipo: "success" });

  const cargarTodo = async () => {
    setCargando(true);
    setError("");
    try {
      const [resLibros, resPedidos, resUsuarios] = await Promise.all([
        obtenerLibros({ orden: "recientes" }),
        obtenerPedidos(),
        obtenerUsuarios(),
      ]);
      setLibros(resLibros.libros);
      setPedidos(resPedidos);
      setUsuarios(resUsuarios);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarTodo();
  }, []);

  const abrirNuevo = () => {
    setLibroEditando(null);
    setFormulario(LIBRO_VACIO);
    setErrorFormulario("");
    setDialogoAbierto(true);
  };

  const abrirEditar = (libro) => {
    setLibroEditando(libro);
    setFormulario({
      titulo: libro.titulo,
      autor: libro.autor,
      genero: libro.genero,
      editorial: libro.editorial,
      anio_edicion: libro.anio_edicion,
      isbn: libro.isbn,
      paginas: libro.paginas ?? 240,
      idioma: libro.idioma ?? "Español",
      estado_conservacion: libro.estado_conservacion,
      detalle_fisico: libro.detalle_fisico,
      sinopsis: libro.sinopsis ?? "",
      precio_original: libro.precio_original,
      precio_usado: libro.precio_usado,
      stock: libro.stock,
      es_ejemplar_unico: Boolean(libro.es_ejemplar_unico),
      color_portada: libro.color_portada ?? "#2D4A3E",
      imagen_url: libro.imagen_url ?? "",
    });
    setErrorFormulario("");
    setDialogoAbierto(true);
  };

  const manejarCambioForm = (e) => {
    const { name, value, type, checked } = e.target;
    setFormulario((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const guardarEjemplar = async (e) => {
    e.preventDefault();
    setErrorFormulario("");
    setGuardando(true);

    const carga = {
      ...formulario,
      anio_edicion: Number(formulario.anio_edicion),
      paginas: Number(formulario.paginas),
      precio_original: Number(formulario.precio_original),
      precio_usado: Number(formulario.precio_usado),
      stock: Number(formulario.stock),
    };

    try {
      if (libroEditando) {
        const res = await actualizarLibro(libroEditando.id_libro, carga);
        setLibros((prev) =>
          prev.map((l) => (l.id_libro === libroEditando.id_libro ? res.libro : l))
        );
        setAviso({ abierto: true, mensaje: "Ejemplar actualizado correctamente", tipo: "success" });
      } else {
        const res = await crearLibro(carga);
        setLibros((prev) => [res.libro, ...prev]);
        setAviso({ abierto: true, mensaje: "Nuevo ejemplar publicado en el catálogo", tipo: "success" });
      }
      setDialogoAbierto(false);
    } catch (err) {
      setErrorFormulario(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const confirmarBorrado = async () => {
    if (!confirmarEliminar) return;
    setEliminando(true);
    try {
      await eliminarLibro(confirmarEliminar.id_libro);
      setLibros((prev) => prev.filter((l) => l.id_libro !== confirmarEliminar.id_libro));
      setAviso({
        abierto: true,
        mensaje: `"${confirmarEliminar.titulo}" retirado del inventario`,
        tipo: "info",
      });
      setConfirmarEliminar(null);
    } catch (err) {
      setAviso({ abierto: true, mensaje: err.message, tipo: "error" });
    } finally {
      setEliminando(false);
    }
  };

  const unidadesDisponibles = libros.reduce((acc, l) => acc + (Number(l.stock) || 0), 0);
  const librosFiltrados = libros.filter((l) => {
    const q = filtroInventario.trim().toLowerCase();
    if (!q) return true;
    return (
      l.titulo.toLowerCase().includes(q) ||
      l.autor.toLowerCase().includes(q) ||
      l.isbn.toLowerCase().includes(q) ||
      l.estado_conservacion.toLowerCase().includes(q)
    );
  });

  return (
    <Box>
      <EncabezadoPanel
        titulo="Panel de Gestión del Librero"
        subtitulo={`Bienvenido, ${usuarioActual.usuario}. Publica ejemplares usados, actualiza su estado físico y supervisa las reservas.`}
        icono={<LocalLibraryOutlinedIcon sx={{ fontSize: 56 }} />}
        etiqueta="LIBRERO ADMINISTRADOR"
        color="primary"
      />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
          gap: 2.5,
          mb: 4,
        }}
      >
        <TarjetaResumen
          icono={<AutoStoriesOutlinedIcon sx={{ fontSize: 30 }} />}
          titulo="Títulos en catálogo"
          valor={cargando ? "–" : libros.length}
        />
        <TarjetaResumen
          icono={<Inventory2OutlinedIcon sx={{ fontSize: 30 }} />}
          titulo="Ejemplares en stock"
          valor={cargando ? "–" : unidadesDisponibles}
          color="secondary"
        />
        <TarjetaResumen
          icono={<ReceiptLongOutlinedIcon sx={{ fontSize: 30 }} />}
          titulo="Pedidos confirmados"
          valor={cargando ? "–" : pedidos.length}
        />
        <TarjetaResumen
          icono={<PeopleOutlineIcon sx={{ fontSize: 30 }} />}
          titulo="Usuarios registrados"
          valor={cargando ? "–" : usuarios.length}
          color="secondary"
        />
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Paper sx={{ overflow: "hidden" }}>
        <Box sx={{ borderBottom: "1px solid #E4DDD1", px: 2, bgcolor: "#FAF8F4" }}>
          <Tabs value={pestana} onChange={(_, v) => setPestana(v)} textColor="primary" indicatorColor="primary">
            <Tab label={`Inventario de Libros (${libros.length})`} />
            <Tab label={`Pedidos y Reservas (${pedidos.length})`} />
            <Tab label={`Usuarios (${usuarios.length})`} />
          </Tabs>
        </Box>

        {cargando ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
            <CircularProgress color="primary" />
          </Box>
        ) : (
          <Box sx={{ p: 3 }}>
            {/* Pestaña 0: Inventario CRUD */}
            {pestana === 0 && (
              <Box>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={2}
                  sx={{ justifyContent: "space-between", alignItems: { sm: "center" }, mb: 3 }}
                >
                  <TextField
                    size="small"
                    placeholder="Filtrar inventario por título, autor, ISBN o estado..."
                    value={filtroInventario}
                    onChange={(e) => setFiltroInventario(e.target.value)}
                    sx={{ minWidth: { sm: 340 } }}
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <SearchIcon fontSize="small" color="action" />
                          </InputAdornment>
                        ),
                      },
                    }}
                  />
                  <ButtonUsage
                    texto="Publicar nuevo ejemplar"
                    tamano="medium"
                    icono={<AddIcon />}
                    onClick={abrirNuevo}
                  />
                </Stack>

                <Box sx={{ overflowX: "auto" }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: "#F7F5F0" }}>
                        <TableCell>Título y Autor</TableCell>
                        <TableCell>Género</TableCell>
                        <TableCell>Estado físico</TableCell>
                        <TableCell align="right">Precio usado</TableCell>
                        <TableCell align="center">Stock</TableCell>
                        <TableCell align="right">Acciones</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {librosFiltrados.map((libro) => (
                        <TableRow key={libro.id_libro} hover>
                          <TableCell>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                              {libro.titulo}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {libro.autor} · {libro.editorial} ({libro.anio_edicion})
                            </Typography>
                          </TableCell>
                          <TableCell>{libro.genero}</TableCell>
                          <TableCell>
                            <InsigniaEstado estado={libro.estado_conservacion} />
                          </TableCell>
                          <TableCell align="right" className="precio-tabular">
                            <Typography variant="body2" sx={{ fontWeight: 700, color: "primary.main" }}>
                              {formatearPrecio(libro.precio_usado)}
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{ textDecoration: "line-through", color: "text.secondary" }}
                            >
                              {formatearPrecio(libro.precio_original)}
                            </Typography>
                          </TableCell>
                          <TableCell align="center">
                            <Chip
                              size="small"
                              label={libro.stock <= 0 ? "Agotado" : `${libro.stock} ud.`}
                              color={libro.stock <= 0 ? "default" : libro.stock === 1 ? "secondary" : "primary"}
                              variant={libro.stock <= 0 ? "outlined" : "filled"}
                            />
                          </TableCell>
                          <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                            <Tooltip title="Editar ficha o estado">
                              <IconButton size="small" color="primary" onClick={() => abrirEditar(libro)}>
                                <EditOutlinedIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Eliminar ejemplar">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => setConfirmarEliminar(libro)}
                              >
                                <DeleteOutlineIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))}
                      {librosFiltrados.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} align="center" sx={{ py: 4, color: "text.secondary" }}>
                            No hay ejemplares que coincidan con la búsqueda.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </Box>
              </Box>
            )}

            {/* Pestaña 1: Pedidos */}
            {pestana === 1 && (
              <Box sx={{ overflowX: "auto" }}>
                {pedidos.length === 0 ? (
                  <Alert severity="info">Todavía no se han registrado reservas ni pedidos.</Alert>
                ) : (
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: "#F7F5F0" }}>
                        <TableCell>Código</TableCell>
                        <TableCell>Cliente</TableCell>
                        <TableCell>Ejemplares reservados</TableCell>
                        <TableCell>Entrega</TableCell>
                        <TableCell align="right">Total</TableCell>
                        <TableCell>Fecha</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {pedidos.map((p) => (
                        <TableRow key={p.id_pedido} hover>
                          <TableCell sx={{ fontWeight: 700, color: "primary.main" }}>
                            {p.codigo_pedido}
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {p.nombre_cliente}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {p.correo_cliente}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            {p.items?.map((it) => (
                              <Typography key={it.id_detalle} variant="caption" sx={{ display: "block" }}>
                                {it.cantidad} × {it.titulo_libro} ({it.estado_conservacion})
                              </Typography>
                            ))}
                          </TableCell>
                          <TableCell>
                            <Typography variant="caption" sx={{ display: "block", fontWeight: 600 }}>
                              {p.metodo_entrega}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {p.direccion_envio}
                            </Typography>
                          </TableCell>
                          <TableCell align="right" className="precio-tabular" sx={{ fontWeight: 700 }}>
                            {formatearPrecio(p.total)}
                          </TableCell>
                          <TableCell>{formatearFecha(p.creado_en)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </Box>
            )}

            {/* Pestaña 2: Usuarios */}
            {pestana === 2 && (
              <Box sx={{ overflowX: "auto" }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#F7F5F0" }}>
                      <TableCell>ID</TableCell>
                      <TableCell>Usuario</TableCell>
                      <TableCell>Correo</TableCell>
                      <TableCell>Rol</TableCell>
                      <TableCell>Registro</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {usuarios.map((u) => (
                      <TableRow key={u.id} hover>
                        <TableCell>{u.id}</TableCell>
                        <TableCell>
                          {u.usuario}
                          {u.id === usuarioActual.id && (
                            <Chip size="small" label="Tú" variant="outlined" sx={{ ml: 1 }} />
                          )}
                        </TableCell>
                        <TableCell>{u.correo}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={u.rol === "admin" ? "Librero (admin)" : "Lector"}
                            color={u.rol === "admin" ? "primary" : "secondary"}
                          />
                        </TableCell>
                        <TableCell>{formatearFecha(u.creado_en)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            )}
          </Box>
        )}
      </Paper>

      {/* Modal Crear / Editar Ejemplar */}
      <Dialog open={dialogoAbierto} onClose={() => setDialogoAbierto(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 700 }}>
          {libroEditando ? `Editar ejemplar: ${libroEditando.titulo}` : "Publicar nuevo ejemplar usado"}
        </DialogTitle>
        <Box component="form" onSubmit={guardarEjemplar}>
          <DialogContent dividers>
            <Stack spacing={2.25}>
              {errorFormulario && <Alert severity="error">{errorFormulario}</Alert>}

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1.4fr 1fr" }, gap: 2 }}>
                <TextField
                  label="Título del libro"
                  name="titulo"
                  value={formulario.titulo}
                  onChange={manejarCambioForm}
                  required
                  fullWidth
                />
                <TextField
                  label="Autor"
                  name="autor"
                  value={formulario.autor}
                  onChange={manejarCambioForm}
                  required
                  fullWidth
                />
              </Box>

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 2 }}>
                <FormControl fullWidth>
                  <InputLabel id="genero-form-label">Género literario</InputLabel>
                  <Select
                    labelId="genero-form-label"
                    label="Género literario"
                    name="genero"
                    value={formulario.genero}
                    onChange={manejarCambioForm}
                  >
                    {GENEROS_SUGERIDOS.map((g) => (
                      <MenuItem key={g} value={g}>
                        {g}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <TextField
                  label="Editorial"
                  name="editorial"
                  value={formulario.editorial}
                  onChange={manejarCambioForm}
                  required
                  fullWidth
                />
                <TextField
                  label="Año de edición"
                  name="anio_edicion"
                  type="number"
                  value={formulario.anio_edicion}
                  onChange={manejarCambioForm}
                  required
                  fullWidth
                />
              </Box>

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1.3fr 0.7fr 0.8fr" }, gap: 2 }}>
                <TextField
                  label="ISBN"
                  name="isbn"
                  value={formulario.isbn}
                  onChange={manejarCambioForm}
                  required
                  fullWidth
                  placeholder="978-84-..."
                />
                <TextField
                  label="Páginas"
                  name="paginas"
                  type="number"
                  value={formulario.paginas}
                  onChange={manejarCambioForm}
                  fullWidth
                />
                <TextField
                  label="Idioma"
                  name="idioma"
                  value={formulario.idioma}
                  onChange={manejarCambioForm}
                  fullWidth
                />
              </Box>

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1.2fr 1fr" }, gap: 2 }}>
                <FormControl fullWidth>
                  <InputLabel id="estado-form-label">Estado de conservación</InputLabel>
                  <Select
                    labelId="estado-form-label"
                    label="Estado de conservación"
                    name="estado_conservacion"
                    value={formulario.estado_conservacion}
                    onChange={manejarCambioForm}
                  >
                    {ESTADOS_CONSERVACION.map((est) => (
                      <MenuItem key={est} value={est}>
                        {est}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl fullWidth>
                  <InputLabel id="color-portada-label">Tono de encuadernación</InputLabel>
                  <Select
                    labelId="color-portada-label"
                    label="Tono de encuadernación"
                    name="color_portada"
                    value={formulario.color_portada}
                    onChange={manejarCambioForm}
                  >
                    {COLORES_PORTADA.map((c) => (
                      <MenuItem key={c.hex} value={c.hex}>
                        <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                          <Box
                            sx={{
                              width: 14,
                              height: 14,
                              borderRadius: "50%",
                              bgcolor: c.hex,
                              border: "1px solid rgba(0,0,0,0.2)",
                            }}
                          />
                          <span>{c.nombre}</span>
                        </Stack>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>

              <TextField
                label="Estado físico detallado (inspección del ejemplar)"
                name="detalle_fisico"
                value={formulario.detalle_fisico}
                onChange={manejarCambioForm}
                required
                fullWidth
                multiline
                rows={2}
                placeholder="Ej. Páginas ligeramente amarillentas, sin subrayados, sobrecubierta original en muy buen estado."
              />

              <TextField
                label="Reseña / Sinopsis editorial"
                name="sinopsis"
                value={formulario.sinopsis}
                onChange={manejarCambioForm}
                fullWidth
                multiline
                rows={2}
              />

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 2 }}>
                <TextField
                  label="Precio original (COP)"
                  name="precio_original"
                  type="number"
                  value={formulario.precio_original}
                  onChange={manejarCambioForm}
                  required
                  fullWidth
                />
                <TextField
                  label="Precio segunda mano (COP)"
                  name="precio_usado"
                  type="number"
                  value={formulario.precio_usado}
                  onChange={manejarCambioForm}
                  required
                  fullWidth
                />
                <TextField
                  label="Stock disponible"
                  name="stock"
                  type="number"
                  value={formulario.stock}
                  onChange={manejarCambioForm}
                  required
                  fullWidth
                />
              </Box>

              <FormControlLabel
                control={
                  <Checkbox
                    name="es_ejemplar_unico"
                    checked={formulario.es_ejemplar_unico}
                    onChange={manejarCambioForm}
                    color="primary"
                  />
                }
                label="Destacar como ejemplar único de colección"
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <ButtonUsage
              texto="Cancelar"
              variante="text"
              tamano="medium"
              onClick={() => setDialogoAbierto(false)}
            />
            <ButtonUsage
              texto={guardando ? "Guardando..." : libroEditando ? "Guardar cambios" : "Publicar ejemplar"}
              tipo="submit"
              tamano="medium"
              disabled={guardando}
            />
          </DialogActions>
        </Box>
      </Dialog>

      {/* Confirmación de eliminación */}
      <Dialog open={Boolean(confirmarEliminar)} onClose={() => setConfirmarEliminar(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Retirar ejemplar del catálogo</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            ¿Deseas eliminar definitivamente <strong>“{confirmarEliminar?.titulo}”</strong> del
            inventario de El Anaquel? Esta acción no se puede deshacer.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <ButtonUsage
            texto="Cancelar"
            variante="text"
            tamano="small"
            onClick={() => setConfirmarEliminar(null)}
          />
          <ButtonUsage
            texto={eliminando ? "Eliminando..." : "Eliminar"}
            color="error"
            tamano="small"
            disabled={eliminando}
            onClick={confirmarBorrado}
          />
        </DialogActions>
      </Dialog>

      <Snackbar
        open={aviso.abierto}
        autoHideDuration={3200}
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
