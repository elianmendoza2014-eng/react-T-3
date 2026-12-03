import { Box, Container, Divider, Stack, Typography, Link as EnlaceMui } from "@mui/material";
import { Link } from "react-router-dom";

export default function PieDePagina() {
  return (
    <Box
      component="footer"
      sx={{
        mt: "auto",
        py: 5,
        bgcolor: "#FFFFFF",
        borderTop: "1px solid #E4DDD1",
      }}
    >
      <Container maxWidth="lg">
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={3}
          sx={{ justifyContent: "space-between", alignItems: { xs: "flex-start", md: "center" } }}
        >
          <Box>
            <Typography variant="h6" sx={{ color: "primary.main", mb: 0.5 }}>
              El Anaquel · Librería de Segunda Mano
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Ejemplares seleccionados a mano, revisados página a página y listos para una nueva biblioteca.
            </Typography>
          </Box>
          <Stack direction="row" spacing={3}>
            <EnlaceMui component={Link} to="/" underline="hover" color="text.secondary" variant="body2">
              Inicio
            </EnlaceMui>
            <EnlaceMui component={Link} to="/catalogo" underline="hover" color="text.secondary" variant="body2">
              Catálogo
            </EnlaceMui>
            <EnlaceMui component={Link} to="/carrito" underline="hover" color="text.secondary" variant="body2">
              Cesta
            </EnlaceMui>
            <EnlaceMui component={Link} to="/login" underline="hover" color="text.secondary" variant="body2">
              Acceso Librero
            </EnlaceMui>
          </Stack>
        </Stack>
        <Divider sx={{ my: 2.5 }} />
        <Typography variant="caption" color="text.secondary">
          © {new Date().getFullYear()} El Anaquel — Proyecto Full-Stack React & Express · Economía circular del libro.
        </Typography>
      </Container>
    </Box>
  );
}
