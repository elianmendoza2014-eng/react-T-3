import { Box, Container } from "@mui/material";
import BarraNavegacion from "../../shared/components/BarraNavegacion";
import PieDePagina from "../../shared/components/PieDePagina";
import { useAuth } from "../../shared/hooks/useAuth";
import PanelLibrero from "./PanelLibrero";
import PanelLector from "./PanelLector";

export default function Principal() {
  const { usuarioActual } = useAuth();
  const esAdmin = usuarioActual?.rol === "admin";

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.default",
      }}
    >
      <BarraNavegacion />
      <Container maxWidth="lg" sx={{ py: 5, flexGrow: 1 }}>
        {esAdmin ? <PanelLibrero /> : <PanelLector />}
      </Container>
      <PieDePagina />
    </Box>
  );
}
