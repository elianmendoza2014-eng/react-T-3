import {
  AppBar,
  Badge,
  Box,
  Chip,
  Container,
  IconButton,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import { Link, useLocation, useNavigate } from "react-router-dom";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import ButtonUsage from "./ButtonUsage";
import { useAuth } from "../hooks/useAuth";
import { useCarrito } from "../hooks/useCarrito";

export default function BarraNavegacion() {
  const { usuarioActual, cerrarSesion } = useAuth();
  const { totalArticulos } = useCarrito();
  const navegar = useNavigate();
  const ubicacion = useLocation();

  const salir = () => {
    cerrarSesion();
    navegar("/");
  };

  const activo = (ruta) =>
    ubicacion.pathname === ruta || (ruta === "/catalogo" && ubicacion.pathname.startsWith("/libro/"));

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "#FFFFFF",
        color: "text.primary",
        borderBottom: "1px solid #E4DDD1",
      }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ gap: { xs: 0.75, sm: 1.5 }, minHeight: { xs: 64, md: 72 } }}>
          <Box
            component={Link}
            to="/"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.25,
              textDecoration: "none",
              color: "inherit",
            }}
          >
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 1.5,
                bgcolor: "primary.main",
                color: "#F7F5F0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <MenuBookIcon fontSize="small" />
            </Box>
            <Box>
              <Typography
                variant="h6"
                sx={{
                  lineHeight: 1.05,
                  color: "primary.main",
                  fontWeight: 700,
                  fontSize: { xs: "1.05rem", sm: "1.25rem" },
                }}
              >
                El Anaquel
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  display: { xs: "none", sm: "block" },
                  color: "text.secondary",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  fontSize: "0.66rem",
                }}
              >
                Librería de Segunda Mano
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, ml: { xs: 1, md: 4 } }}>
            <ButtonUsage
              texto="Inicio"
              tamano="medium"
              variante="text"
              component={Link}
              to="/"
              sx={{
                color: activo("/") ? "primary.main" : "text.secondary",
                fontWeight: activo("/") ? 700 : 500,
                display: { xs: "none", sm: "inline-flex" },
                px: 1.5,
              }}
            />
            <ButtonUsage
              texto="Catálogo"
              tamano="medium"
              variante="text"
              component={Link}
              to="/catalogo"
              sx={{
                color: activo("/catalogo") ? "primary.main" : "text.secondary",
                fontWeight: activo("/catalogo") ? 700 : 500,
                px: 1.5,
              }}
            />
          </Box>

          <Box sx={{ flexGrow: 1 }} />

          <Tooltip title="Ver cesta de reserva">
            <IconButton
              component={Link}
              to="/carrito"
              aria-label="Cesta de compra"
              sx={{
                color: activo("/carrito") ? "secondary.main" : "text.primary",
                border: "1px solid #E4DDD1",
                bgcolor: activo("/carrito") ? "#F6EBE6" : "#F7F5F0",
                "&:hover": { bgcolor: "#EFECE4" },
              }}
            >
              <Badge
                badgeContent={totalArticulos}
                color="secondary"
                sx={{ "& .MuiBadge-badge": { fontWeight: 700 } }}
              >
                <ShoppingBagOutlinedIcon fontSize="small" />
              </Badge>
            </IconButton>
          </Tooltip>

          {usuarioActual ? (
            <>
              <Chip
                label={`${usuarioActual.usuario} · ${usuarioActual.rol === "admin" ? "Librero" : "Lector"}`}
                size="small"
                variant="outlined"
                sx={{
                  display: { xs: "none", md: "inline-flex" },
                  borderColor: usuarioActual.rol === "admin" ? "primary.main" : "secondary.main",
                  color: usuarioActual.rol === "admin" ? "primary.main" : "secondary.main",
                }}
              />
              <ButtonUsage
                texto={usuarioActual.rol === "admin" ? "Panel Librero" : "Mi Cuenta"}
                tamano="medium"
                variante="outlined"
                component={Link}
                to="/principal"
                sx={{ whiteSpace: "nowrap", minWidth: 0, px: { xs: 1.25, sm: 2 } }}
              />
              <ButtonUsage
                texto="Salir"
                tamano="medium"
                variante="text"
                color="secondary"
                onClick={salir}
                sx={{ whiteSpace: "nowrap", minWidth: 0, px: { xs: 1, sm: 1.5 } }}
              />
            </>
          ) : (
            <>
              <ButtonUsage
                texto="Ingresar"
                tamano="medium"
                variante="text"
                component={Link}
                to="/login"
                sx={{ whiteSpace: "nowrap", minWidth: 0, px: { xs: 1, sm: 1.75 } }}
              />
              <ButtonUsage
                texto="Registrarse"
                tamano="medium"
                component={Link}
                to="/registro"
                sx={{
                  whiteSpace: "nowrap",
                  minWidth: 0,
                  px: { xs: 1.25, sm: 2 },
                  display: { xs: "none", sm: "inline-flex" },
                }}
              />
            </>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
}
