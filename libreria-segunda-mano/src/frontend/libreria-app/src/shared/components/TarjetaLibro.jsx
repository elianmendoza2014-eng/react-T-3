import { Box, Card, CardContent, Chip, Stack, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import PortadaLibro from "./PortadaLibro";
import InsigniaEstado from "./InsigniaEstado";
import ButtonUsage from "./ButtonUsage";
import { calcularPorcentajeAhorro, formatearPrecio } from "../services/validaciones";

export default function TarjetaLibro({ libro, alAgregar }) {
  const ahorro = calcularPorcentajeAhorro(libro.precio_original, libro.precio_usado);
  const agotado = libro.stock <= 0;

  return (
    <Card
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        "&:hover": {
          transform: "translateY(-3px)",
          boxShadow: "0 10px 24px rgba(44, 42, 41, 0.08)",
          borderColor: "#CBBFA9",
        },
      }}
    >
      <Box
        component={Link}
        to={`/libro/${libro.id_libro}`}
        sx={{
          p: 2.25,
          pb: 1.5,
          bgcolor: "#F2EFE8",
          display: "block",
          textDecoration: "none",
          position: "relative",
        }}
      >
        <Box sx={{ maxWidth: 185, mx: "auto" }}>
          <PortadaLibro
            titulo={libro.titulo}
            autor={libro.autor}
            editorial={libro.editorial}
            anioEdicion={libro.anio_edicion}
            colorPortada={libro.color_portada}
            imagenUrl={libro.imagen_url}
            tamano="mediano"
          />
        </Box>

        {ahorro > 0 && !agotado && (
          <Chip
            label={`-${ahorro}%`}
            size="small"
            sx={{
              position: "absolute",
              top: 12,
              right: 12,
              bgcolor: "secondary.main",
              color: "#FFFFFF",
              fontWeight: 700,
            }}
          />
        )}

        {agotado && (
          <Chip
            label="Reservado / Agotado"
            size="small"
            sx={{
              position: "absolute",
              top: 12,
              right: 12,
              bgcolor: "#2C2A29",
              color: "#F7F5F0",
            }}
          />
        )}
      </Box>

      <CardContent sx={{ flexGrow: 1, display: "flex", flexDirection: "column", p: 2.25 }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap", gap: 0.75, mb: 1.25 }}>
          <InsigniaEstado estado={libro.estado_conservacion} />
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            {libro.genero}
          </Typography>
        </Stack>

        <Typography
          variant="h6"
          component={Link}
          to={`/libro/${libro.id_libro}`}
          sx={{
            textDecoration: "none",
            color: "text.primary",
            lineHeight: 1.25,
            mb: 0.4,
            "&:hover": { color: "primary.main" },
          }}
        >
          {libro.titulo}
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.75 }}>
          {libro.autor} · {libro.anio_edicion}
        </Typography>

        <Typography
          variant="caption"
          sx={{
            color: agotado ? "error.main" : libro.es_ejemplar_unico || libro.stock === 1 ? "secondary.main" : "primary.main",
            fontWeight: 600,
            mb: 1.5,
          }}
        >
          {agotado
            ? "Sin ejemplares disponibles"
            : libro.es_ejemplar_unico || libro.stock === 1
            ? "Ejemplar único disponible"
            : `Stock limitado (${libro.stock} ejemplares)`}
        </Typography>

        <Box sx={{ mt: "auto" }}>
          <Stack direction="row" spacing={1.25} sx={{ alignItems: "baseline", mb: 1.75 }}>
            <Typography variant="h6" className="precio-tabular" sx={{ color: "primary.main", fontFamily: '"Source Sans 3", sans-serif', fontWeight: 700 }}>
              {formatearPrecio(libro.precio_usado)}
            </Typography>
            <Typography
              variant="body2"
              className="precio-tabular"
              sx={{ color: "text.secondary", textDecoration: "line-through" }}
            >
              {formatearPrecio(libro.precio_original)}
            </Typography>
          </Stack>

          <Stack direction="row" spacing={1}>
            <ButtonUsage
              texto="Ver ficha"
              variante="outlined"
              tamano="small"
              icono={<VisibilityOutlinedIcon fontSize="small" />}
              component={Link}
              to={`/libro/${libro.id_libro}`}
              sx={{ flex: 1 }}
            />
            <ButtonUsage
              texto={agotado ? "Agotado" : "Añadir"}
              tamano="small"
              icono={<AddShoppingCartIcon fontSize="small" />}
              disabled={agotado}
              onClick={() => alAgregar?.(libro)}
              sx={{ flex: 1 }}
            />
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
}
