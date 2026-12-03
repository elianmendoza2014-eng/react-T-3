import { useState } from "react";
import { Box, Typography } from "@mui/material";

export default function PortadaLibro({
  titulo,
  autor,
  editorial,
  anioEdicion,
  colorPortada = "#2D4A3E",
  imagenUrl = null,
  tamano = "mediano",
}) {
  const [errorImagen, setErrorImagen] = useState(false);

  const dimensiones = {
    mini: { width: 68, height: 96, padding: 1, tituloSize: "0.62rem", autorSize: "0.52rem" },
    mediano: { width: "100%", height: 250, padding: 2.25, tituloSize: "1.12rem", autorSize: "0.82rem" },
    grande: { width: "100%", height: 420, padding: 3.5, tituloSize: "1.65rem", autorSize: "1rem" },
  }[tamano] ?? { width: "100%", height: 250, padding: 2.25, tituloSize: "1.12rem", autorSize: "0.82rem" };

  if (imagenUrl && !errorImagen) {
    return (
      <Box
        sx={{
          width: dimensiones.width,
          height: dimensiones.height,
          borderRadius: 1.5,
          overflow: "hidden",
          bgcolor: "#EFECE4",
          border: "1px solid #DDD5C7",
          position: "relative",
          boxShadow: "0 8px 20px rgba(44, 42, 41, 0.14)",
          flexShrink: 0,
        }}
      >
        <Box
          component="img"
          src={imagenUrl}
          alt={`Portada de ${titulo}`}
          onError={() => setErrorImagen(true)}
          sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        width: dimensiones.width,
        height: dimensiones.height,
        borderRadius: "4px 8px 8px 4px",
        position: "relative",
        overflow: "hidden",
        bgcolor: colorPortada || "#2D4A3E",
        backgroundImage:
          "linear-gradient(155deg, rgba(255,255,255,0.09) 0%, rgba(0,0,0,0.02) 48%, rgba(0,0,0,0.22) 100%)",
        boxShadow:
          tamano === "mini"
            ? "2px 4px 10px rgba(44, 42, 41, 0.18)"
            : "6px 10px 24px rgba(44, 42, 41, 0.22)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        p: dimensiones.padding,
        pl: tamano === "mini" ? 1.5 : tamano === "grande" ? 4.5 : 3.25,
        color: "#F7F5F0",
        flexShrink: 0,
        userSelect: "none",
      }}
    >
      {/* Pliegue del lomo */}
      <Box
        sx={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 0,
          width: tamano === "mini" ? 7 : 14,
          background:
            "linear-gradient(90deg, rgba(0,0,0,0.28) 0%, rgba(255,255,255,0.12) 55%, rgba(0,0,0,0.22) 100%)",
        }}
      />

      {/* Marco editorial interior */}
      {tamano !== "mini" && (
        <Box
          sx={{
            position: "absolute",
            inset: tamano === "grande" ? 14 : 10,
            left: tamano === "grande" ? 24 : 18,
            border: "1px solid rgba(247, 245, 240, 0.3)",
            borderRadius: "2px",
            pointerEvents: "none",
          }}
        />
      )}

      <Box sx={{ position: "relative", zIndex: 1 }}>
        {tamano !== "mini" && (
          <Typography
            variant="caption"
            sx={{
              display: "block",
              color: "rgba(247, 245, 240, 0.72)",
              textTransform: "uppercase",
              letterSpacing: "0.14em",
              fontSize: tamano === "grande" ? "0.7rem" : "0.62rem",
              mb: 1,
            }}
          >
            {anioEdicion ? `Edición ${anioEdicion}` : "Segunda mano"}
          </Typography>
        )}
        <Typography
          sx={{
            fontFamily: '"Playfair Display", Georgia, serif',
            fontWeight: 700,
            fontSize: dimensiones.tituloSize,
            lineHeight: 1.2,
            color: "#F7F5F0",
            display: "-webkit-box",
            WebkitLineClamp: tamano === "mini" ? 3 : 4,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {titulo}
        </Typography>
      </Box>

      <Box sx={{ position: "relative", zIndex: 1 }}>
        {tamano !== "mini" && (
          <Box sx={{ width: 28, height: "1px", bgcolor: "rgba(247, 245, 240, 0.45)", mb: 1 }} />
        )}
        <Typography
          sx={{
            fontStyle: "italic",
            fontSize: dimensiones.autorSize,
            color: "rgba(247, 245, 240, 0.9)",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {autor}
        </Typography>
        {tamano !== "mini" && editorial && (
          <Typography
            variant="caption"
            sx={{
              display: "block",
              mt: 0.4,
              color: "rgba(247, 245, 240, 0.65)",
              fontSize: "0.68rem",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {editorial}
          </Typography>
        )}
      </Box>
    </Box>
  );
}
