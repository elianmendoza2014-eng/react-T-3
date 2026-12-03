import { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { Link } from "react-router-dom";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import EncabezadoPanel from "../../shared/components/EncabezadoPanel";
import ButtonUsage from "../../shared/components/ButtonUsage";
import { useAuth } from "../../shared/hooks/useAuth";
import { obtenerPedidos } from "../../shared/services/servicioPedidos";
import { formatearPrecio } from "../../shared/services/validaciones";

const formatearFecha = (fecha) =>
  fecha ? new Date(fecha).toLocaleDateString("es-CO", { dateStyle: "medium" }) : "—";

export default function PanelLector() {
  const { usuarioActual } = useAuth();
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    obtenerPedidos()
      .then(setPedidos)
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, []);

  return (
    <Box>
      <EncabezadoPanel
        titulo={`Hola, ${usuarioActual.usuario}`}
        subtitulo="Consulta tus reservas confirmadas y descubre nuevas ediciones de segunda mano."
        icono={<MenuBookOutlinedIcon sx={{ fontSize: 56 }} />}
        etiqueta="LECTOR REGISTRADO"
        color="secondary"
      />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "310px 1fr" },
          gap: 3.5,
          alignItems: "start",
        }}
      >
        <Card sx={{ borderTop: "4px solid", borderTopColor: "secondary.main" }}>
          <CardContent
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              gap: 1.25,
              py: 4,
            }}
          >
            <Avatar
              sx={{
                width: 76,
                height: 76,
                bgcolor: "secondary.main",
                fontSize: 32,
                fontFamily: '"Playfair Display", serif',
              }}
            >
              {usuarioActual.usuario.charAt(0).toUpperCase()}
            </Avatar>
            <Typography variant="h5">{usuarioActual.usuario}</Typography>
            <Typography variant="body2" color="text.secondary">
              {usuarioActual.correo}
            </Typography>
            <Chip label="Miembro lector" color="secondary" variant="outlined" size="small" />
            <Divider flexItem sx={{ my: 1.5 }} />
            <ButtonUsage texto="Explorar catálogo" tamano="medium" completo component={Link} to="/catalogo" />
            <ButtonUsage
              texto="Ir a mi cesta"
              variante="outlined"
              tamano="medium"
              completo
              component={Link}
              to="/carrito"
            />
          </CardContent>
        </Card>

        <Paper sx={{ p: 3.5 }}>
          <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", mb: 2.5 }}>
            <ReceiptLongOutlinedIcon color="primary" />
            <Typography variant="h5">Mis reservas y pedidos</Typography>
          </Stack>

          {cargando ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
              <CircularProgress color="primary" />
            </Box>
          ) : error ? (
            <Alert severity="error">{error}</Alert>
          ) : pedidos.length === 0 ? (
            <Alert severity="info">
              Aún no has realizado reservas. Cuando confirmes un pedido en la cesta, aparecerá aquí.
            </Alert>
          ) : (
            <Stack spacing={2}>
              {pedidos.map((pedido) => (
                <Paper key={pedido.id_pedido} sx={{ p: 2.5, bgcolor: "#F7F5F0" }}>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={1}
                    sx={{ justifyContent: "space-between", alignItems: { sm: "center" }, mb: 1.5 }}
                  >
                    <Typography variant="subtitle1" sx={{ color: "primary.main", fontWeight: 700 }}>
                      {pedido.codigo_pedido}
                    </Typography>
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                      <Chip label={pedido.estado} size="small" color="primary" />
                      <Typography variant="caption" color="text.secondary">
                        {formatearFecha(pedido.creado_en)}
                      </Typography>
                    </Stack>
                  </Stack>

                  <Stack spacing={0.75} sx={{ mb: 1.5 }}>
                    {pedido.items?.map((item) => (
                      <Stack
                        key={item.id_detalle}
                        direction="row"
                        sx={{ justifyContent: "space-between", alignItems: "center" }}
                      >
                        <Typography variant="body2">
                          {item.cantidad} × {item.titulo_libro}{" "}
                          <Typography component="span" variant="caption" color="text.secondary">
                            ({item.estado_conservacion})
                          </Typography>
                        </Typography>
                        <Typography variant="body2" className="precio-tabular" sx={{ fontWeight: 600 }}>
                          {formatearPrecio(item.precio_unitario * item.cantidad)}
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>

                  <Divider sx={{ my: 1.25 }} />

                  <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
                    <Typography variant="caption" color="text.secondary">
                      {pedido.metodo_entrega} · {pedido.direccion_envio}
                    </Typography>
                    <Typography variant="subtitle1" className="precio-tabular" sx={{ color: "primary.main", fontWeight: 700 }}>
                      {formatearPrecio(pedido.total)}
                    </Typography>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          )}
        </Paper>
      </Box>
    </Box>
  );
}
