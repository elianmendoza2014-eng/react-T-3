import { Box, Paper, Typography } from "@mui/material";
import BarraNavegacion from "./BarraNavegacion";
import PieDePagina from "./PieDePagina";

export default function ContenedorAuth({ titulo, subtitulo, children }) {
  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column", bgcolor: "background.default" }}>
      <BarraNavegacion />
      <Box
        sx={{
          flexGrow: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          px: 2,
          py: 6,
          background:
            "radial-gradient(circle at top left, rgba(45, 74, 62, 0.06), transparent 45%), radial-gradient(circle at bottom right, rgba(140, 74, 50, 0.06), transparent 45%)",
        }}
      >
        <Paper
          sx={{
            p: { xs: 3, sm: 4.5 },
            width: "100%",
            maxWidth: 460,
            borderTop: "4px solid",
            borderTopColor: "primary.main",
            boxShadow: "0 12px 32px rgba(44, 42, 41, 0.06)",
          }}
        >
          <Typography
            variant="overline"
            sx={{ color: "secondary.main", letterSpacing: "0.12em", fontWeight: 700 }}
          >
            El Anaquel
          </Typography>
          <Typography variant="h4" sx={{ color: "text.primary", mt: 0.5, mb: 0.75 }}>
            {titulo}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {subtitulo}
          </Typography>
          {children}
        </Paper>
      </Box>
      <PieDePagina />
    </Box>
  );
}
