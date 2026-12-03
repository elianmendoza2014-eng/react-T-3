import { useState } from "react";
import {
  Alert,
  Box,
  Container,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Link } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import BarraNavegacion from "../../shared/components/BarraNavegacion";
import PieDePagina from "../../shared/components/PieDePagina";
import PortadaLibro from "../../shared/components/PortadaLibro";
import InsigniaEstado from "../../shared/components/InsigniaEstado";
import ButtonUsage from "../../shared/components/ButtonUsage";
import { useCarrito } from "../../shared/hooks/useCarrito";
import { useAuth } from "../../shared/hooks/useAuth";
import { crearPedido } from "../../shared/services/servicioPedidos";
import { formatearPrecio } from "../../shared/services/validaciones";

export default function Carrito() {
  const { usuarioActual } = useAuth();
  const {
    items,
    totalArticulos,
    totalPagar,
    totalOriginal,
    ahorroTotal,
    cambiarCantidad,
    quitarDelCarrito,
    vaciarCarrito,
  } = useCarrito();

  const [formulario, setFormulario] = useState({
    nombre_cliente: usuarioActual?.usuario ?? "",
    correo_cliente: usuarioActual?.correo ?? "",
    metodo_entrega: "Envío a domicilio",
    direccion_envio: "",
  });
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [pedidoConfirmado, setPedidoConfirmado] = useState(null);

  const manejarCambio = (e) => {
    setFormulario({ ...formulario, [e.target.name]: e.target.value });
  };

  const confirmarReserva = async (e) => {
    e.preventDefault();
    setError("");
    setEnviando(true);

    try {
      const respuesta = await crearPedido({
        ...formulario,
        items: items.map((i) => ({ id_libro: i.id_libro, cantidad: i.cantidad })),
      });
      setPedidoConfirmado(respuesta.pedido);
      vaciarCarrito();
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <BarraNavegacion />

      <Box sx={{ py: 4, bgcolor: "#EFECE4", borderBottom: "1px solid #E4DDD1" }}>
        <Container maxWidth="lg">
          <Typography
            variant="overline"
            sx={{ color: "secondary.main", letterSpacing: "0.12em", fontWeight: 700 }}
          >
            Reserva de Ejemplares
          </Typography>
          <Typography variant="h3">Tu Cesta de Lectura</Typography>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 5, flexGrow: 1 }}>
        {pedidoConfirmado ? (
          <Paper
            sx={{
              p: { xs: 3.5, md: 5 },
              maxWidth: 720,
              mx: "auto",
              borderTop: "4px solid",
              borderTopColor: "primary.main",
            }}
          >
            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 2 }}>
              <CheckCircleOutlineIcon sx={{ fontSize: 40, color: "primary.main" }} />
              <Box>
                <Typography variant="overline" sx={{ color: "secondary.main", fontWeight: 700 }}>
                  Pedido confirmado · Stock actualizado
                </Typography>
                <Typography variant="h4">¡Gracias por rescatar estos libros!</Typography>
              </Box>
            </Stack>

            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Hemos reservado tus ejemplares y descontado las unidades de nuestro inventario. Guarda
              tu código de pedido para seguimiento.
            </Typography>

            <Paper sx={{ p: 2.5, bgcolor: "#F7F5F0", mb: 3 }}>
              <Stack spacing={1}>
                <Typography variant="body2">
                  <strong>Código de reserva:</strong> {pedidoConfirmado.codigo_pedido}
                </Typography>
                <Typography variant="body2">
                  <strong>Lector:</strong> {pedidoConfirmado.nombre_cliente} ({pedidoConfirmado.correo_cliente})
                </Typography>
                <Typography variant="body2">
                  <strong>Entrega:</strong> {pedidoConfirmado.metodo_entrega} — {pedidoConfirmado.direccion_envio}
                </Typography>
              </Stack>

              <Divider sx={{ my: 2 }} />

              <Stack spacing={1}>
                {pedidoConfirmado.items?.map((det, idx) => (
                  <Stack
                    key={`${det.id_libro}-${idx}`}
                    direction="row"
                    sx={{ justifyContent: "space-between", alignItems: "center" }}
                  >
                    <Typography variant="body2">
                      {det.cantidad} × {det.titulo_libro}{" "}
                      <Typography component="span" variant="caption" color="text.secondary">
                        ({det.estado_conservacion})
                      </Typography>
                    </Typography>
                    <Typography variant="body2" className="precio-tabular" sx={{ fontWeight: 600 }}>
                      {formatearPrecio(det.precio_unitario * det.cantidad)}
                    </Typography>
                  </Stack>
                ))}
              </Stack>

              <Divider sx={{ my: 2 }} />

              <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                <Typography variant="subtitle1">Total confirmado</Typography>
                <Typography variant="h6" className="precio-tabular" sx={{ color: "primary.main" }}>
                  {formatearPrecio(pedidoConfirmado.total)}
                </Typography>
              </Stack>
              {pedidoConfirmado.ahorro_total > 0 && (
                <Typography variant="caption" sx={{ color: "secondary.main", fontWeight: 700 }}>
                  Ahorraste {formatearPrecio(pedidoConfirmado.ahorro_total)} frente a libros nuevos.
                </Typography>
              )}
            </Paper>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
              <ButtonUsage texto="Seguir explorando el catálogo" component={Link} to="/catalogo" />
              {usuarioActual && (
                <ButtonUsage
                  texto="Ver historial en mi panel"
                  variante="outlined"
                  component={Link}
                  to="/principal"
                />
              )}
            </Stack>
          </Paper>
        ) : items.length === 0 ? (
          <Paper sx={{ p: 6, textAlign: "center", maxWidth: 560, mx: "auto" }}>
            <ShoppingBagOutlinedIcon sx={{ fontSize: 56, color: "text.secondary", mb: 1.5 }} />
            <Typography variant="h5" gutterBottom>
              Tu cesta está vacía
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Recorre el catálogo para descubrir ediciones de segunda mano revisadas y listas para
              reservar.
            </Typography>
            <ButtonUsage texto="Explorar catálogo" component={Link} to="/catalogo" />
          </Paper>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", lg: "1.35fr 0.9fr" },
              gap: 4,
              alignItems: "start",
            }}
          >
            {/* Lista de ejemplares en cesta */}
            <Stack spacing={2}>
              {items.map((item) => (
                <Paper key={item.id_libro} sx={{ p: 2.5 }}>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={2.25} sx={{ alignItems: { sm: "center" } }}>
                    <PortadaLibro
                      titulo={item.titulo}
                      autor={item.autor}
                      colorPortada={item.color_portada}
                      imagenUrl={item.imagen_url}
                      tamano="mini"
                    />

                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                      <Typography
                        variant="h6"
                        component={Link}
                        to={`/libro/${item.id_libro}`}
                        sx={{ textDecoration: "none", color: "text.primary", "&:hover": { color: "primary.main" } }}
                      >
                        {item.titulo}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        {item.autor} · {item.editorial} ({item.anio_edicion})
                      </Typography>
                      <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap", gap: 0.75 }}>
                        <InsigniaEstado estado={item.estado_conservacion} />
                        <Typography variant="caption" color="text.secondary">
                          Máx. disponible: {item.stock}
                        </Typography>
                      </Stack>
                    </Box>

                    <Stack
                      direction={{ xs: "row", sm: "column" }}
                      spacing={1}
                      sx={{ alignItems: { xs: "center", sm: "flex-end" }, justifyContent: "space-between" }}
                    >
                      <Box sx={{ textAlign: { xs: "left", sm: "right" } }}>
                        <Typography variant="subtitle1" className="precio-tabular" sx={{ color: "primary.main", fontWeight: 700 }}>
                          {formatearPrecio(item.precio_usado * item.cantidad)}
                        </Typography>
                        <Typography variant="caption" className="precio-tabular" sx={{ color: "text.secondary", textDecoration: "line-through" }}>
                          {formatearPrecio(item.precio_original * item.cantidad)}
                        </Typography>
                      </Box>

                      <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                        <IconButton
                          size="small"
                          aria-label="Disminuir cantidad"
                          onClick={() => cambiarCantidad(item.id_libro, item.cantidad - 1)}
                          sx={{ border: "1px solid #D6CEC0" }}
                        >
                          <RemoveIcon fontSize="small" />
                        </IconButton>
                        <Typography sx={{ px: 1.25, fontWeight: 700 }} className="precio-tabular">
                          {item.cantidad}
                        </Typography>
                        <IconButton
                          size="small"
                          aria-label="Aumentar cantidad"
                          disabled={item.cantidad >= item.stock}
                          onClick={() => cambiarCantidad(item.id_libro, item.cantidad + 1)}
                          sx={{ border: "1px solid #D6CEC0" }}
                        >
                          <AddIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          aria-label="Quitar ejemplar"
                          onClick={() => quitarDelCarrito(item.id_libro)}
                          sx={{ ml: 0.5 }}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Stack>
                    </Stack>
                  </Stack>
                </Paper>
              ))}
            </Stack>

            {/* Resumen y formulario de confirmación */}
            <Paper sx={{ p: 3.5, borderTop: "4px solid", borderTopColor: "primary.main" }}>
              <Typography variant="h5" gutterBottom>
                Resumen y confirmación
              </Typography>

              <Stack spacing={1.25} sx={{ my: 2 }}>
                <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                  <Typography variant="body2" color="text.secondary">
                    Ejemplares ({totalArticulos}) — valor nuevo
                  </Typography>
                  <Typography variant="body2" className="precio-tabular" sx={{ textDecoration: "line-through", color: "text.secondary" }}>
                    {formatearPrecio(totalOriginal)}
                  </Typography>
                </Stack>
                <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                  <Typography variant="body2" sx={{ color: "secondary.main", fontWeight: 600 }}>
                    Ahorro segunda mano
                  </Typography>
                  <Typography variant="body2" className="precio-tabular" sx={{ color: "secondary.main", fontWeight: 700 }}>
                    - {formatearPrecio(ahorroTotal)}
                  </Typography>
                </Stack>
                <Divider />
                <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "baseline" }}>
                  <Typography variant="subtitle1">Total a pagar</Typography>
                  <Typography variant="h5" className="precio-tabular" sx={{ color: "primary.main", fontFamily: '"Source Sans 3", sans-serif', fontWeight: 700 }}>
                    {formatearPrecio(totalPagar)}
                  </Typography>
                </Stack>
              </Stack>

              <Divider sx={{ my: 2.5 }} />

              <Box component="form" onSubmit={confirmarReserva}>
                <Stack spacing={2}>
                  {error && <Alert severity="error">{error}</Alert>}

                  <TextField
                    label="Nombre completo"
                    name="nombre_cliente"
                    value={formulario.nombre_cliente}
                    onChange={manejarCambio}
                    required
                    fullWidth
                    size="small"
                  />
                  <TextField
                    label="Correo electrónico"
                    name="correo_cliente"
                    type="email"
                    value={formulario.correo_cliente}
                    onChange={manejarCambio}
                    required
                    fullWidth
                    size="small"
                  />
                  <FormControl fullWidth size="small">
                    <InputLabel id="metodo-entrega-label">Modalidad de entrega</InputLabel>
                    <Select
                      labelId="metodo-entrega-label"
                      label="Modalidad de entrega"
                      name="metodo_entrega"
                      value={formulario.metodo_entrega}
                      onChange={manejarCambio}
                    >
                      <MenuItem value="Envío a domicilio">Envío a domicilio</MenuItem>
                      <MenuItem value="Recogida en librería">Recogida en librería (Centro Histórico)</MenuItem>
                    </Select>
                  </FormControl>
                  <TextField
                    label={
                      formulario.metodo_entrega === "Recogida en librería"
                        ? "Notas u horario estimado de recogida"
                        : "Dirección de envío y ciudad"
                    }
                    name="direccion_envio"
                    value={formulario.direccion_envio}
                    onChange={manejarCambio}
                    required
                    fullWidth
                    size="small"
                    placeholder={
                      formulario.metodo_entrega === "Recogida en librería"
                        ? "Ej. Pasaré el jueves en la tarde"
                        : "Ej. Calle 45 #12-30, Bogotá"
                    }
                  />

                  <ButtonUsage
                    texto={enviando ? "Confirmando reserva..." : "Confirmar pedido y descontar stock"}
                    tipo="submit"
                    completo
                    disabled={enviando}
                  />
                </Stack>
              </Box>
            </Paper>
          </Box>
        )}
      </Container>

      <PieDePagina />
    </Box>
  );
}
