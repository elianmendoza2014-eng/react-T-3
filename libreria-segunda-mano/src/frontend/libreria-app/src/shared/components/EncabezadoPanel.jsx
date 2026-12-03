import { Box, Chip, Paper, Typography } from "@mui/material";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import { Link } from "react-router-dom";
import ButtonUsage from "./ButtonUsage";

const estilos = {
  primary: {
    fondo: "linear-gradient(135deg, #2D4A3E 0%, #21382E 100%)",
    etiquetaBg: "rgba(247, 245, 240, 0.16)",
    iconoColor: "#E8E1D3",
  },
  secondary: {
    fondo: "linear-gradient(135deg, #8C4A32 0%, #6A3623 100%)",
    etiquetaBg: "rgba(247, 245, 240, 0.18)",
    iconoColor: "#F7EFE8",
  },
};

export default function EncabezadoPanel({
  titulo,
  subtitulo,
  icono,
  etiqueta,
  color = "primary",
}) {
  const estilo = estilos[color] ?? estilos.primary;

  return (
    <Paper
      sx={{
        p: { xs: 3, md: 4 },
        mb: 4,
        background: estilo.fondo,
        color: "#F7F5F0",
        border: "none",
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        alignItems: { xs: "flex-start", md: "center" },
        gap: 3,
      }}
    >
      <Box sx={{ color: estilo.iconoColor, display: "flex" }}>{icono}</Box>
      <Box sx={{ flexGrow: 1 }}>
        <Chip
          label={etiqueta}
          size="small"
          sx={{
            mb: 1,
            bgcolor: estilo.etiquetaBg,
            color: "#F7F5F0",
            letterSpacing: "0.08em",
            fontWeight: 700,
          }}
        />
        <Typography variant="h4" sx={{ color: "#FFFFFF" }}>
          {titulo}
        </Typography>
        <Typography sx={{ color: "rgba(247, 245, 240, 0.86)", mt: 0.5 }}>
          {subtitulo}
        </Typography>
      </Box>
      <ButtonUsage
        texto="Ver catálogo"
        icono={<MenuBookIcon />}
        variante="outlined"
        component={Link}
        to="/catalogo"
        sx={{
          color: "#F7F5F0",
          borderColor: "rgba(247, 245, 240, 0.55)",
          "&:hover": {
            borderColor: "#FFFFFF",
            bgcolor: "rgba(255, 255, 255, 0.08)",
          },
        }}
      />
    </Paper>
  );
}
